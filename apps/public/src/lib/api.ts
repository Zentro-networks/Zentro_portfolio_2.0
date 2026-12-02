export const API_BASE = import.meta.env.VITE_API_URL || '';

export async function fetchPublicBootstrap() {
  const res = await fetch(`${API_BASE}/api/public/bootstrap`);
  if (!res.ok) throw new Error('Failed to load portfolio data');
  return res.json();
}

export async function fetchPublicPage(slug: string) {
  const res = await fetch(`${API_BASE}/api/public/pages/${encodeURIComponent(slug)}`);
  if (!res.ok) return null;
  const json = await res.json();
  return json.page;
}

export async function searchPortfolio(q: string) {
  const res = await fetch(`${API_BASE}/api/public/search?q=${encodeURIComponent(q)}`);
  if (!res.ok) return [];
  const json = await res.json();
  return json.results || [];
}

export function trackEvent(eventType: string, path: string, entitySlug?: string) {
  const deviceCategory =
    typeof window !== 'undefined'
      ? window.innerWidth < 640
        ? 'mobile'
        : window.innerWidth < 1024
        ? 'tablet'
        : 'desktop'
      : 'desktop';
  let sessionId = 'anon';
  if (typeof window !== 'undefined' && window.sessionStorage) {
    sessionId = window.sessionStorage.getItem('zentro_sid') || '';
    if (!sessionId) {
      sessionId = 'sid_' + Math.random().toString(36).slice(2, 12);
      window.sessionStorage.setItem('zentro_sid', sessionId);
    }
  }
  fetch(`${API_BASE}/api/public/analytics`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ eventType, path, entitySlug, deviceCategory, sessionId }),
  }).catch(() => {});
}
