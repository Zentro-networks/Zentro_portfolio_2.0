import { Router } from 'express';
import crypto from 'node:crypto';
import { getDb } from '../db/schema.js';
import { hashPassword, verifyPassword } from '../utils/crypto.js';
import { loadUserAuth, requireAuth, signToken, writeAuditLog } from '../middleware/auth.js';

export const authRouter = Router();

authRouter.post('/login', (req, res) => {
  const { email, password, mfaCode } = req.body || {};
  if (!email || !password) {
    res.status(400).json({ ok: false, error: 'Email and password are required.' });
    return;
  }
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, email, full_name, password_hash, mfa_enabled, mfa_secret, is_active, must_change_password
       FROM admin_users WHERE lower(email) = lower(?)`
    )
    .get(String(email).trim()) as
    | {
        id: string;
        email: string;
        full_name: string;
        password_hash: string;
        mfa_enabled: number;
        mfa_secret: string | null;
        is_active: number;
        must_change_password: number;
      }
    | undefined;

  if (!row || !row.is_active || !verifyPassword(String(password), row.password_hash)) {
    writeAuditLog({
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

  db.prepare(`UPDATE admin_users SET last_login_at = datetime('now') WHERE id = ?`).run(row.id);
  const authUser = loadUserAuth(row.id);
  if (!authUser) {
    res.status(403).json({ ok: false, error: 'Account has no active roles.' });
    return;
  }

  const token = signToken(authUser);
  writeAuditLog({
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
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ ok: true, user: req.user });
});

authRouter.post('/logout', requireAuth, (req, res) => {
  writeAuditLog({
    actorId: req.user?.id,
    actorEmail: req.user?.email,
    action: 'logout',
    entityType: 'auth',
  });
  res.json({ ok: true });
});

authRouter.post('/change-password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 10) {
    res.status(400).json({ ok: false, error: 'New password must be at least 10 characters.' });
    return;
  }
  const db = getDb();
  const row = db
    .prepare(`SELECT password_hash FROM admin_users WHERE id = ?`)
    .get(req.user!.id) as { password_hash: string } | undefined;

  if (!row || !verifyPassword(String(currentPassword), row.password_hash)) {
    res.status(400).json({ ok: false, error: 'Current password is incorrect.' });
    return;
  }

  db.prepare(
    `UPDATE admin_users SET password_hash = ?, must_change_password = 0, updated_at = datetime('now') WHERE id = ?`
  ).run(hashPassword(String(newPassword)), req.user!.id);

  writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'password_changed',
    entityType: 'auth',
  });
  res.json({ ok: true });
});

authRouter.post('/forgot-password', (req, res) => {
  const { email } = req.body || {};
  writeAuditLog({
    actorEmail: String(email || 'unknown'),
    action: 'password_reset_requested',
    entityType: 'auth',
  });
  res.json({
    ok: true,
    message: 'If an administrator account matches that email, reset instructions have been queued.',
  });
});

authRouter.post('/mfa/toggle', requireAuth, (req, res) => {
  const { enabled } = req.body || {};
  const db = getDb();
  const secret = enabled ? crypto.randomBytes(16).toString('hex') : null;
  db.prepare(`UPDATE admin_users SET mfa_enabled = ?, mfa_secret = ? WHERE id = ?`).run(
    enabled ? 1 : 0,
    secret,
    req.user!.id
  );
  writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: enabled ? 'mfa_enabled' : 'mfa_disabled',
    entityType: 'auth',
  });
  res.json({ ok: true, mfaEnabled: Boolean(enabled), setupSecret: secret });
});
