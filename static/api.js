// The only place the backend address is set. '' = same server as this page.
const API_BASE = '';

async function request(path, method = 'GET', body) {
  let res;
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error('Cannot reach the server. Check that FastAPI is running.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const d = data?.detail;
    throw new Error(Array.isArray(d)
      ? d.map(e => `${e.loc.at(-1)}: ${e.msg}`).join('; ')
      : d || `Request failed (${res.status})`);
  }
  return data;
}
const id_ = id => encodeURIComponent(id);
const Api = {
  list: async () => Object.entries(await request('/view')).map(([id, p]) => ({ id, ...p })),
  get: async id => ({ id, ...await request('/patient/' + id_(id)) }),
  create: p => request('/create', 'POST', p),
  update: (id, changes) => request('/edit/' + id_(id), 'PUT', changes),
  remove: id => request('/delete/' + id_(id), 'DELETE')
};
