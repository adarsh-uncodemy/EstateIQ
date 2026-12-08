import { useCallback, useEffect, useState } from 'react';

export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch('/api' + path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body) });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(d.message || 'Something went wrong');
  return d;
}
export const inr = (n) => (n == null ? '-' : '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 }));
export const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

export function useAreas() {
  const [areas, setAreas] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const reload = useCallback(() => api('/areas').then((d) => { setAreas(d); setError(''); }).catch((e) => setError(e.message)).finally(() => setLoading(false)), []);
  useEffect(() => { reload(); }, [reload]);
  return { areas, reload, error, loading };
}
