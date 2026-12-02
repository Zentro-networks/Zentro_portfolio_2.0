import fs from 'node:fs';
import path from 'node:path';

export function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const mediaBucket = process.env.SUPABASE_MEDIA_BUCKET || 'zentro-media';
  const dbBucket = process.env.SUPABASE_DB_BUCKET || 'zentro-db';
  return {
    url,
    serviceKey,
    mediaBucket,
    dbBucket,
    enabled: Boolean(url && serviceKey),
  };
}

export async function uploadToSupabaseStorage(
  buffer: Buffer,
  objectPath: string,
  mimeType: string
): Promise<string | null> {
  const cfg = getSupabaseConfig();
  if (!cfg.enabled) return null;

  const endpoint = `${cfg.url}/storage/v1/object/${cfg.mediaBucket}/${objectPath}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.serviceKey}`,
      apikey: cfg.serviceKey,
      'Content-Type': mimeType,
      'x-upsert': 'true',
    },
    body: new Uint8Array(buffer),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase Storage upload failed (${res.status}): ${errText}`);
  }

  return `${cfg.url}/storage/v1/object/public/${cfg.mediaBucket}/${objectPath}`;
}

export async function restoreDbFromCloud(dbPath: string): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg.enabled) return false;

  try {
    const endpoint = `${cfg.url}/storage/v1/object/${cfg.dbBucket}/zentro.db`;
    const res = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${cfg.serviceKey}`,
        apikey: cfg.serviceKey,
      },
    });
    if (!res.ok) return false;
    const arr = await res.arrayBuffer();
    if (arr.byteLength < 1024) return false;
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    fs.writeFileSync(dbPath, Buffer.from(arr));
    return true;
  } catch {
    return false;
  }
}

export async function persistDbToCloud(dbPath: string): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg.enabled || !fs.existsSync(dbPath)) return;

  try {
    const data = fs.readFileSync(dbPath);
    const endpoint = `${cfg.url}/storage/v1/object/${cfg.dbBucket}/zentro.db`;
    await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.serviceKey}`,
        apikey: cfg.serviceKey,
        'Content-Type': 'application/octet-stream',
        'x-upsert': 'true',
      },
      body: new Uint8Array(data),
    });
  } catch (err) {
    console.warn('[ZENTRO API] Cloud DB snapshot sync warning:', err);
  }
}
