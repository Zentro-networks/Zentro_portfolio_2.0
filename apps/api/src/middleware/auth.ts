import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { queryAll, queryOne, execute } from '../db/pg.js';
import { newId } from '../utils/crypto.js';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

const getJwtSecret = (): string => {
  const s = process.env.JWT_SECRET;
  if (!s && process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production.');
  }
  return s || 'zentro-dev-jwt-secret-change-in-prod';
};

export function signToken(user: AuthUser): string {
  return jwt.sign(
    { sub: user.id, email: user.email, roles: user.roles },
    getJwtSecret(),
    { expiresIn: '12h' }
  );
}

export async function loadUserAuth(userId: string): Promise<AuthUser | null> {
  const user = await queryOne<{ id: string; email: string; full_name: string; is_active: number }>(
    `SELECT id, email, full_name, is_active FROM admin_users WHERE id = ?`,
    [userId]
  );

  if (!user || !user.is_active) return null;

  const roleRows = await queryAll<{ slug: string }>(
    `SELECT r.slug FROM roles r
     JOIN admin_user_roles aur ON aur.role_id = r.id
     WHERE aur.user_id = ?`,
    [userId]
  );

  const permRows = await queryAll<{ permission_key: string }>(
    `SELECT DISTINCT rp.permission_key FROM role_permissions rp
     JOIN admin_user_roles aur ON aur.role_id = rp.role_id
     WHERE aur.user_id = ?`,
    [userId]
  );

  return {
    id: user.id,
    email: user.email,
    fullName: user.full_name,
    roles: roleRows.map((r) => r.slug),
    permissions: permRows.map((p) => p.permission_key),
  };
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ ok: false, error: 'Authentication required' });
    return;
  }
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as { sub: string };
    const user = await loadUserAuth(decoded.sub);
    if (!user) {
      res.status(401).json({ ok: false, error: 'Session invalid or account disabled' });
      return;
    }
    req.user = user;
    next();
  } catch {
    res.status(401).json({ ok: false, error: 'Invalid or expired session token' });
  }
}

export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ ok: false, error: 'Authentication required' });
      return;
    }
    if (req.user.roles.includes('super_admin') || req.user.permissions.includes(permission)) {
      next();
      return;
    }
    res.status(403).json({
      ok: false,
      error: `Forbidden: missing '${permission}' permission`,
    });
  };
}

export async function writeAuditLog(params: {
  actorId?: string;
  actorEmail?: string;
  action: string;
  entityType: string;
  entityId?: string;
  prevRevision?: string;
  newRevision?: string;
  details?: Record<string, unknown>;
}): Promise<void> {
  try {
    await execute(
      `INSERT INTO audit_logs (id, actor_id, actor_email, action, entity_type, entity_id, prev_revision, new_revision, details_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newId('aud'),
        params.actorId || null,
        params.actorEmail || null,
        params.action,
        params.entityType,
        params.entityId || null,
        params.prevRevision || null,
        params.newRevision || null,
        JSON.stringify(params.details || {}),
      ]
    );
  } catch {
    // Audit logging must not crash requests
  }
}
