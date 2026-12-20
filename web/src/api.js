export async function api(path, opts = {}) {
  const r = await fetch(path, {
    method: opts.method || 'GET',
    headers: opts.body ? { 'content-type': 'application/json' } : {},
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    credentials: 'same-origin',
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(data.error || r.status), { code: data.error, status: r.status })
  return data
}

// crypto.randomUUID needs a secure context and iOS 15.4+; getRandomValues works everywhere
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')

export function deviceId() {
  try {
    let id = localStorage.getItem('device')
    if (!id) localStorage.setItem('device', (id = newId()))
    return id
  } catch { return (window.__device ||= newId()) }
}

export const store = {
  get: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch {} },
}

export const SLOT = 900
export const hm = (t) => new Date(t * 1000).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
export const day = (t) => new Date(t * 1000).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
/** "HH:MM" on the date of `base` (Date) → unix seconds */
export function atTime(base, hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const d = new Date(base); d.setHours(h, m, 0, 0)
  return Math.floor(d.getTime() / 1000)
}
export const slots = Array.from({ length: 96 }, (_, i) => `${String(i >> 2).padStart(2, '0')}:${String((i % 4) * 15).padStart(2, '0')}`)
export const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
