import { useEffect, useState } from 'preact/hooks'
import { api, hm, day, atTime, slots } from './api.js'
import { t } from './strings.js'

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
const toHHMM = (ts) => hm(ts)

export function Calendar({ me }) {
  const [from, setFrom] = useState(() => startOfDay(new Date()))
  const [shifts, setShifts] = useState([])
  const [edit, setEdit] = useState(null) // { day: Date, id?, start, end }
  const [err, setErr] = useState(null)
  const days = Array.from({ length: 7 }, (_, i) => addDays(from, i))
  const load = () => api(`/api/shifts?from=${from / 1000}&to=${addDays(from, 7) / 1000}`).then(setShifts).catch(() => setErr(t.error))
  useEffect(() => { load() }, [from, me])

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

  return (
    <section>
      <div class="row">
        <button onClick={() => setFrom(addDays(from, -7))}>{t.cal.prev}</button>
        <button onClick={() => setFrom(startOfDay(new Date()))}>{t.cal.today}</button>
        <button onClick={() => setFrom(addDays(from, 7))}>{t.cal.next}</button>
      </div>
      {err && <p class="msg error">{err}</p>}
      {days.map((d) => {
        const a = d / 1000, b = addDays(d, 1) / 1000
        const list = shifts.filter((s) => s.end > a && s.start < b)
        const editing = edit && +edit.day === +d
        return (
          <div class="day">
            <h3>{day(a)}</h3>
            {list.length ? list.map((s) => (
              <div class={`shift ${s.mine ? 'mine' : ''}`} onClick={() => s.mine && setEdit({ day: d, id: s.id, start: toHHMM(s.start), end: toHHMM(s.end) })}>
                {hm(s.start)}–{hm(s.end)} · {s.name}{s.mine && ` (${t.cal.me})`}
              </div>
            )) : <p class="hint">{t.cal.none}</p>}
            {me && !editing && <button class="small" onClick={() => setEdit({ day: d, start: '09:00', end: '13:00' })}>+ {t.cal.add}</button>}
            {editing && (
              <div class="form">
                <label>{t.cal.from} <select value={edit.start} onChange={(e) => setEdit({ ...edit, start: e.target.value })}>{slots.map((s) => <option>{s}</option>)}</select></label>
                <label>{t.cal.to} <select value={edit.end} onChange={(e) => setEdit({ ...edit, end: e.target.value })}>{slots.map((s) => <option>{s}</option>)}</select></label>
                <div class="row">
                  <button class="primary" onClick={save}>{t.cal.save}</button>
                  {edit.id && <button class="danger" onClick={del}>{t.cal.del}</button>}
                  <button onClick={() => setEdit(null)}>{t.cal.cancel}</button>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </section>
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

export function Volunteer({ me, reloadMe, status }) {
  const [name, setName] = useState('')
  const [askUntil, setAskUntil] = useState(false)
  const [until, setUntil] = useState('')
  const [room, setRoom] = useState(null)
  const [msg, setMsg] = useState(null)
  useEffect(() => {
    if (!me) return
    setName(me.display_name)
    api('/api/room').then(setRoom).catch(() => {})
  }, [me])

  if (me === undefined) return null
  if (!me) return <section><a class="button primary" href="/auth/login">{t.vol.login}</a></section>

  const nowTs = Date.now() / 1000
  const untilOptions = slots.map((s) => [s, atTime(new Date(), s)]).filter(([, ts]) => ts > nowTs)
  const checkin = async (u) => {
    try {
      await api('/api/volunteer/checkin', { method: 'POST', body: { until: u } })
      setAskUntil(false); setMsg(null)
    } catch (e) {
      if (e.code === 'need_until') { setAskUntil(true); setUntil(untilOptions[Math.min(8, untilOptions.length - 1)]?.[0] || '') }
      else setMsg(t.error)
    }
  }
  const checkout = () => api('/api/volunteer/checkout', { method: 'POST' }).catch(() => setMsg(t.error))
  const saveName = () => api('/api/me', { method: 'PUT', body: { display_name: name } }).then(reloadMe).catch(() => setMsg(t.error))
  const rotate = async () => { if (confirm(t.vol.rotateConfirm)) setRoom(await api('/api/room/rotate', { method: 'POST' })) }
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); location.href = '/' }

  return (
    <>
      <section>
        {status?.volunteer_here ? <><p>{t.vol.here}</p><button onClick={checkout}>{t.vol.checkout}</button></>
          : askUntil ? (
            <div class="form">
              <label>{t.vol.untilQ} <select value={until} onChange={(e) => setUntil(e.target.value)}>{untilOptions.map(([s]) => <option>{s}</option>)}</select></label>
              <button class="primary" onClick={() => checkin(atTime(new Date(), until))}>{t.vol.confirm}</button>
            </div>
          ) : <button class="primary" onClick={() => checkin(null)}>{t.vol.checkin}</button>}
        {msg && <p class="msg error">{msg}</p>}
      </section>
      <section>
        <label>{t.vol.name} <input value={name} maxLength={40} onInput={(e) => setName(e.target.value)} /></label>
        <button onClick={saveName}>{t.vol.saveName}</button>
      </section>
      {room && (
        <section>
          <h2>{t.vol.room}</h2>
          <img class="qr" src={`/api/room/qr.svg?u=${encodeURIComponent(room.url)}`} alt={room.url} />
          <div class="row">
            <button onClick={() => downloadQrPng().catch(() => setMsg(t.error))}>{t.vol.download}</button>
            <button class="danger" onClick={rotate}>{t.vol.rotate}</button>
          </div>
        </section>
      )}
      <section><button onClick={logout}>{t.vol.logout} ({me.username})</button></section>
    </>
  )
}
