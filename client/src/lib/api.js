export async function api(path, { method = 'GET', body, headers } = {}) {
  const res = await fetch('/api' + path, {
    method,
    headers: { ...(method !== 'GET' && { 'Content-Type': 'application/json' }), ...headers },
    body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || 'We could not reach the store. Please try again.');
    error.status = res.status;
    throw error;
  }
  return data;
}

export const local = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem('au_' + key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('au_' + key, JSON.stringify(value)); } catch { /* private window */ }
  },
};
