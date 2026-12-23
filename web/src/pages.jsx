import { useEffect, useRef, useState } from 'preact/hooks'
import { api, hm, day, atTime, slots, startOfDay, addDays } from './api.js'
import { t } from './strings.js'

export const Credit = () => (
  <footer class="credit">
    <p><img src="/comune-forlimpopoli.webp" alt={t.comuneAlt} width="40" height="40" />{t.comune}</p>
    <p><a href="https://github.com/ugoforlimpopoli/app">{t.maintained}</a> {t.maintainer} · {__APP_VERSION__}</p>
  </footer>
)

// Beach-club awning: down (stripes + valance, children on the board) while open, rolled to a bar when closed.
export const Awning = ({ rolled, children }) => rolled ? <div class="awning rolled" aria-hidden="true" /> : (
  <div class="awning">
    <div class="stripes">{children}</div>
    <svg class="valance" aria-hidden="true">
      <defs><pattern id="valance" width="52" height="20" patternUnits="userSpaceOnUse">
        <path class="r" d="M0 0H26V6A13 13 0 0 1 0 6Z" /><path class="w" d="M26 0H52V6A13 13 0 0 1 26 6Z" /><path class="e" d="M52 6A13 13 0 0 1 26 6" />
      </pattern></defs>
      <rect width="100%" height="20" fill="url(#valance)" />
    </svg>
  </div>
)

// Stroke icons, 24-unit grid, drawn with .icon
const icon = (d) => <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">{d}</svg>
export const icons = {
  home: icon(<><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" /></>),
  cal: icon(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  profile: icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>),
  qr: icon(<><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3M21 14v7h-7" /></>),
  bell: icon(<><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>),
  prev: icon(<path d="m15 5-7 7 7 7" />),
  next: icon(<path d="m9 5 7 7-7 7" />),
  plus: icon(<path d="M12 5v14M5 12h14" />),
}

const toHHMM = (ts) => hm(ts)

export function Calendar({ me }) {
  const [from, setFrom] = useState(() => startOfDay(new Date()))
  const [sel, setSel] = useState(() => startOfDay(new Date()))
  const [shifts, setShifts] = useState([])
  const [edit, setEdit] = useState(null) // { day: Date, id?, start, end }
  const [err, setErr] = useState(null)
  const days = Array.from({ length: 7 }, (_, i) => addDays(from, i))
  const load = () => api(`/api/shifts?from=${from / 1000}&to=${addDays(from, 7) / 1000}`).then(setShifts).catch(() => setErr(t.error))
  useEffect(() => { load() }, [from, me])
  const onDay = (d) => shifts.filter((s) => s.end > d / 1000 && s.start < addDays(d, 1) / 1000).sort((a, b) => a.start - b.start)
  const week = (n) => { const f = addDays(from, n); setFrom(f); setSel(f); setEdit(null) }

  const save = async () => {
    let start = atTime(edit.day, edit.start), end = atTime(edit.day, edit.end)
    if (end <= start) end = atTime(addDays(edit.day, 1), edit.end) // overnight shift
    try {
      if (edit.id) await api(`/api/shifts/${edit.id}`, { method: 'PUT', body: { start, end } })
      else await api('/api/shifts', { method: 'POST', body: { start, end } })
      setEdit(null); setErr(null); load()
    } catch { setErr(t.error) }
  }
  const del = async () => { await api(`/api/shifts/${edit.id}`, { method: 'DELETE' }).catch(() => setErr(t.error)); setEdit(null); load() }

  const list = onDay(sel)
  const nowTs = Date.now() / 1000
  const rows = []
  list.forEach((s, i) => {
    if (i > 0 && s.start > list[i - 1].end) rows.push(<div class="slot gap"><div class="t">{hm(list[i - 1].end)}<small>– {hm(s.start)}</small></div><div class="who">{t.cal.closed}</div></div>)
    const body = <><div class="t">{hm(s.start)}<small>– {hm(s.end)}</small></div>
      <div class="who">{s.name}{s.mine && ` (${t.cal.me})`}<small>{t.cal.volunteer}{s.start <= nowTs && nowTs < s.end ? ` · ${t.cal.here}` : ''}</small></div></>
    rows.push(s.mine ? <button class="slot" onClick={() => setEdit({ day: sel, id: s.id, start: toHHMM(s.start), end: toHHMM(s.end) })}>{body}</button> : <div class="slot">{body}</div>)
  })

  return (
    <>
      <h1 class="page-h">{from.toLocaleDateString('it-IT', { month: 'long' })}</h1>
      <div class="pad">
        <div class="weeknav">
          <button class="small" onClick={() => week(-7)} aria-label={t.cal.prev}>{icons.prev}</button>
          <span class="month" />
          <button class="small" onClick={() => { const d = startOfDay(new Date()); setFrom(d); setSel(d); setEdit(null) }}>{t.cal.today}</button>
          <button class="small" onClick={() => week(7)} aria-label={t.cal.next}>{icons.next}</button>
        </div>
        <div class="week">
          {days.map((d) => (
            <button aria-pressed={+d === +sel ? 'true' : 'false'} onClick={() => { setSel(d); setEdit(null) }}>
              {d.toLocaleDateString('it-IT', { weekday: 'short' })}<b>{d.getDate()}</b><i class={onDay(d).length ? '' : 'none'} />
            </button>
          ))}
        </div>
        {err && <p class="msg error">{err}</p>}
        <span class="label">{day(sel / 1000)}</span>
        <div>{rows.length ? rows : <p class="hint">{t.cal.none}</p>}</div>
        {me && !edit && <button onClick={() => setEdit({ day: sel, start: '09:00', end: '13:00' })}>{icons.plus}{t.cal.add}</button>}
        {edit && (
          <div class="stack">
            <label class="field">{t.cal.from} <select value={edit.start} onChange={(e) => setEdit({ ...edit, start: e.target.value })}>{slots.map((s) => <option>{s}</option>)}</select></label>
            <label class="field">{t.cal.to} <select value={edit.end} onChange={(e) => setEdit({ ...edit, end: e.target.value })}>{slots.map((s) => <option>{s}</option>)}</select></label>
            <div class="row">
              <button class="primary" onClick={save}>{t.cal.save}</button>
              {edit.id && <button class="danger" onClick={del}>{t.cal.del}</button>}
              <button onClick={() => setEdit(null)}>{t.cal.cancel}</button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

// Rasterize the server's SVG at print size; share sheet where available (iOS PWA can't save <a download> files)
async function downloadQrPng() {
  const svg = await (await fetch('/api/room/qr.svg')).blob()
  const img = new Image()
  img.src = URL.createObjectURL(svg)
  await img.decode()
  const size = 2000, c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size)
  ctx.drawImage(img, 0, 0, size, size)
  URL.revokeObjectURL(img.src)
  const png = await new Promise((r) => c.toBlob(r, 'image/png'))
  const file = new File([png], 'aula-ugo-qr.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] })
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export function Volunteer({ me, reloadMe, status, children }) {
  const [name, setName] = useState('')
  const [askUntil, setAskUntil] = useState(false)
  const [until, setUntil] = useState('')
  const [room, setRoom] = useState(null)
  const [msg, setMsg] = useState(null)
  useEffect(() => {
    if (!me) return
    setName(me.display_name)
    if (me.admin) api('/api/room').then(setRoom).catch(() => {})
  }, [me])
  const end = status?.volunteer_until
  useEffect(() => { if (end) setUntil(hm(end)) }, [end])
  // leaving, by hand or at the shift end, gets a line instead of a silent switch back to check-in
  const here = status?.volunteer_here
  const [busy, setBusy] = useState(false)
  const [bye, setBye] = useState(false)
  const wasHere = useRef(false)
  useEffect(() => { if (here !== undefined) { setBye(wasHere.current && !here); wasHere.current = here } }, [here])
  // re-render every minute so "tra 2 h 40'" stays true
  const [, tick] = useState(0)
  useEffect(() => { if (!end || !here) return; const i = setInterval(() => tick((n) => n + 1), 60000); return () => clearInterval(i) }, [end, here])

  const nowTs = Date.now() / 1000
  const untilOptions = slots.map((s) => [s, atTime(new Date(), s)]).filter(([, ts]) => ts > nowTs)
  const quick = end ? [1800, 3600].map((d) => end + d).filter((ts) => untilOptions.some(([, o]) => o === ts)) : []
  const others = (status?.volunteers || []).filter((n) => n !== (me.display_name || me.username))
  const checkin = async (u) => {
    setBusy(true)
    try {
      await api('/api/volunteer/checkin', { method: 'POST', body: { until: u } })
      setAskUntil(false); setMsg(null)
    } catch (e) {
      if (e.code === 'need_until') { setAskUntil(true); setUntil(untilOptions[Math.min(8, untilOptions.length - 1)]?.[0] || '') }
      else setMsg(e.code === 'bad_until' ? t.vol.badUntil : t.error)
    } finally { setBusy(false) }
  }
  const checkout = () => { setBusy(true); api('/api/volunteer/checkout', { method: 'POST' }).catch(() => setMsg(t.error)).finally(() => setBusy(false)) }
  const saveName = () => api('/api/me', { method: 'PUT', body: { display_name: name } }).then(reloadMe).catch(() => setMsg(t.error))
  const rotate = async () => { if (confirm(t.vol.rotateConfirm)) setRoom(await api('/api/room/rotate', { method: 'POST' })) }
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); location.href = '/' }

  return (
    <>
      <div class="who-row"><div class="avatar" aria-hidden="true">{(me.display_name || me.username).charAt(0).toUpperCase()}</div><div><b>{me.display_name || me.username}</b><span class="chip">{t.vol.badge}</span></div></div>
      <section class="stack">
        {!status ? null // until the first status arrives, don't offer check-in to someone already in
          : status.volunteer_here ? <>
              {end ? <div class="until" role="status">
                  <span class="hint">{t.vol.hereUntil}</span>
                  <div class="row"><span class="num">{hm(end)}</span><span class="left">{t.vol.left(Math.max(0, Math.ceil((end - nowTs) / 60)))}</span></div>
                  <p class="hint">{t.vol.autoOut(hm(end))}</p>
                </div>
                : <p class="ok" role="status">{t.vol.here}</p>}
              {end && <div class="stack stay" role="group" aria-labelledby="stay-l">
                <span class="label" id="stay-l">{t.vol.stayUntil}</span>
                <div class="quick">
                  {quick.map((ts) => <button class="primary" disabled={busy} onClick={() => checkin(ts)}>{hm(ts)}</button>)}
                  {/* picking a time is the commit: no separate "update" tap */}
                  <select aria-label={t.vol.otherTime} value="" disabled={busy} onChange={(e) => checkin(atTime(new Date(), e.target.value))}>
                    <option value="" disabled>{t.vol.otherTime}</option>{untilOptions.map(([s]) => <option>{s}</option>)}
                  </select>
                </div>
              </div>}
              <div class="stack apart">
                <button disabled={busy} onClick={checkout}>{status.volunteers.length <= 1 ? t.vol.closeRoom : t.vol.leave}</button>
                {others.length > 0 && <p class="hint center">{t.vol.staysOpen(others.join(', '))}</p>}
              </div>
            </>
          : askUntil ? <>
              <label class="field">{t.vol.untilQ} <select value={until} onChange={(e) => setUntil(e.target.value)}>{untilOptions.map(([s]) => <option>{s}</option>)}</select></label>
              <button class="primary" disabled={busy} onClick={() => checkin(atTime(new Date(), until))}>{t.vol.confirm}</button>
            </>
          : <>
              {bye && <p class="ok" role="status">{t.vol.bye}</p>}
              <button class="primary" disabled={busy} onClick={() => checkin(null)}>{t.vol.checkin}</button>
            </>}
        {msg && <p class="msg error" role="alert">{msg}</p>}
      </section>
      <span class="label">{t.vol.tools}</span>
      <section class="stack">
        <label class="field">{t.vol.name} <input value={name} maxLength={40} onInput={(e) => setName(e.target.value)} /></label>
        <button onClick={saveName}>{t.vol.saveName}</button>
      </section>
      {room && (
        <details class="room">
          <summary class="label">{t.vol.room}{icons.next}</summary>
          <section class="stack">
            <img class="qr" loading="lazy" src={`/api/room/qr.svg?u=${encodeURIComponent(room.url)}`} alt={room.url} />
            <button onClick={() => downloadQrPng().catch(() => setMsg(t.error))}>{t.vol.download}</button>
            <button class="danger" onClick={rotate}>{t.vol.rotate}</button>
          </section>
        </details>
      )}
      {children}
      <button onClick={logout}>{t.vol.logout} ({me.username})</button>
    </>
  )
}
