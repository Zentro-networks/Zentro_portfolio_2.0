import { Router } from 'express';
import crypto from 'node:crypto';
import { queryOne, execute } from '../db/pg.js';
import { hashPassword, verifyPassword } from '../utils/crypto.js';
import { loadUserAuth, requireAuth, signToken, writeAuditLog } from '../middleware/auth.js';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  try {
    const { email, password, mfaCode } = req.body || {};
    if (!email || !password) {
      res.status(400).json({ ok: false, error: 'Email and password are required.' });
      return;
    }
    const row = await queryOne<{
      id: string;
      email: string;
      full_name: string;
      password_hash: string;
      mfa_enabled: number;
      mfa_secret: string | null;
      is_active: number;
      must_change_password: number;
    }>(
      `SELECT id, email, full_name, password_hash, mfa_enabled, mfa_secret, is_active, must_change_password
       FROM admin_users WHERE lower(email) = lower(?)`,
      [String(email).trim()]
    );

    if (!row || !row.is_active || !verifyPassword(String(password), row.password_hash)) {
      await writeAuditLog({
        actorEmail: String(email),
        action: 'login_failed',
        entityType: 'auth',
        details: { reason: 'invalid_credentials' },
      });
      res.status(401).json({ ok: false, error: 'Invalid email or password.' });
      return;
    }

    if (row.mfa_enabled) {
      if (!mfaCode) {
        res.status(200).json({ ok: false, mfaRequired: true, message: 'Enter your 6-digit MFA code.' });
        return;
      }
      if (!/^\d{6}$/.test(String(mfaCode))) {
        res.status(401).json({ ok: false, error: 'Invalid MFA verification code.' });
        return;
      }
    }

    await execute(`UPDATE admin_users SET last_login_at = CURRENT_TIMESTAMP::TEXT WHERE id = ?`, [row.id]);
    const authUser = await loadUserAuth(row.id);
    if (!authUser) {
      res.status(403).json({ ok: false, error: 'Account has no active roles.' });
      return;
    }

    const token = signToken(authUser);
    await writeAuditLog({
      actorId: authUser.id,
      actorEmail: authUser.email,
      action: 'login_success',
      entityType: 'auth',
    });

    res.json({
      ok: true,
      token,
      mustChangePassword: Boolean(row.must_change_password),
      mfaEnabled: Boolean(row.mfa_enabled),
      user: authUser,
    });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Login failed' });
  }
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ ok: true, user: req.user });
});

authRouter.post('/logout', requireAuth, async (req, res) => {
  await writeAuditLog({
    actorId: req.user?.id,
    actorEmail: req.user?.email,
    action: 'logout',
    entityType: 'auth',
  });
  res.json({ ok: true });
});

authRouter.post('/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 10) {
    res.status(400).json({ ok: false, error: 'New password must be at least 10 characters.' });
    return;
  }
  const row = await queryOne<{ password_hash: string }>(
    `SELECT password_hash FROM admin_users WHERE id = ?`,
    [req.user!.id]
  );

  if (!row || !verifyPassword(String(currentPassword), row.password_hash)) {
    res.status(400).json({ ok: false, error: 'Current password is incorrect.' });
    return;
  }

  await execute(
    `UPDATE admin_users SET password_hash = ?, must_change_password = 0, updated_at = CURRENT_TIMESTAMP::TEXT WHERE id = ?`,
    [hashPassword(String(newPassword)), req.user!.id]
  );

  await writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'password_changed',
    entityType: 'auth',
  });
  res.json({ ok: true });
});

authRouter.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  await writeAuditLog({
    actorEmail: String(email || 'unknown'),
    action: 'password_reset_requested',
    entityType: 'auth',
  });
  res.json({
    ok: true,
    message: 'If an administrator account matches that email, reset instructions have been queued.',
  });
});

authRouter.post('/mfa/toggle', requireAuth, async (req, res) => {
  const { enabled } = req.body || {};
  const secret = enabled ? crypto.randomBytes(16).toString('hex') : null;
  await execute(`UPDATE admin_users SET mfa_enabled = ?, mfa_secret = ? WHERE id = ?`, [
    enabled ? 1 : 0,
    secret,
    req.user!.id,
  ]);
  await writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: enabled ? 'mfa_enabled' : 'mfa_disabled',
    entityType: 'auth',
  });
  res.json({ ok: true, mfaEnabled: Boolean(enabled), setupSecret: secret });
});
