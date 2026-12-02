export function getSupabaseStorageConfig() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const mediaBucket = process.env.SUPABASE_MEDIA_BUCKET || 'zentro-media';
  const privateBucket = process.env.SUPABASE_PRIVATE_BUCKET || 'zentro-private';
  return {
    url,
    serviceKey,
    mediaBucket,
    privateBucket,
    enabled: Boolean(url && serviceKey),
  };
}

export async function uploadToSupabaseBucket(
  bucket: string,
  buffer: Buffer,
  objectPath: string,
  mimeType: string
): Promise<string> {
  const cfg = getSupabaseStorageConfig();
  if (!cfg.enabled) {
    throw new Error('Supabase Storage is not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing).');
  }
  const cleanPath = objectPath.replace(/^\/+/, '');
  const endpoint = `${cfg.url}/storage/v1/object/${bucket}/${cleanPath}`;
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
  return `${cfg.url}/storage/v1/object/public/${bucket}/${cleanPath}`;
}

export async function createSignedUploadUrl(
  bucket: string,
  objectPath: string
): Promise<{ signedUrl: string; publicUrl: string; path: string }> {
  const cfg = getSupabaseStorageConfig();
  if (!cfg.enabled) {
    throw new Error('Supabase Storage is not configured.');
  }
  const cleanPath = objectPath.replace(/^\/+/, '');
  const endpoint = `${cfg.url}/storage/v1/object/upload/sign/${bucket}/${cleanPath}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.serviceKey}`,
      apikey: cfg.serviceKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Signed upload URL creation failed (${res.status}): ${errText}`);
  }
  const data = (await res.json()) as { url: string };
  const signedUrl = data.url.startsWith('http') ? data.url : `${cfg.url}/storage/v1${data.url}`;
  const publicUrl = `${cfg.url}/storage/v1/object/public/${bucket}/${cleanPath}`;
  return { signedUrl, publicUrl, path: cleanPath };
}

export async function createSignedDownloadUrl(
  bucket: string,
  objectPath: string,
  expiresIn = 3600
): Promise<string> {
  const cfg = getSupabaseStorageConfig();
  if (!cfg.enabled) {
    throw new Error('Supabase Storage is not configured.');
  }
  const cleanPath = objectPath.replace(/^\/+/, '');
  const endpoint = `${cfg.url}/storage/v1/object/sign/${bucket}/${cleanPath}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.serviceKey}`,
      apikey: cfg.serviceKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ expiresIn }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Signed download URL creation failed (${res.status}): ${errText}`);
  }
  const data = (await res.json()) as { signedURL?: string; signedUrl?: string };
  const rel = data.signedURL || data.signedUrl || '';
  return rel.startsWith('http') ? rel : `${cfg.url}/storage/v1${rel}`;
}

export async function deleteFromSupabaseBucket(bucket: string, publicOrObjectPath: string): Promise<void> {
  const cfg = getSupabaseStorageConfig();
  if (!cfg.enabled) return;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = publicOrObjectPath.indexOf(marker);
  const objectPath = idx >= 0 ? publicOrObjectPath.slice(idx + marker.length) : publicOrObjectPath.replace(/^\/+/, '');
  if (!objectPath) return;

  await fetch(`${cfg.url}/storage/v1/object/${bucket}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${cfg.serviceKey}`,
      apikey: cfg.serviceKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefixes: [objectPath] }),
  }).catch(() => {});
}
