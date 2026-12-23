import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import { api, deviceId, store, hm, day, startOfDay, addDays } from './api.js'
import { t } from './strings.js'
import { Calendar, Volunteer, Credit, Awning, icons } from './pages.jsx'
import { Scanner } from './scanner.jsx'
import './style.css'

if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js')

// QR landing: remember the room code, then behave like home
// login lands on /volontari (ok) or /?error=… (refused); both belong to Profilo now
if (location.pathname === '/volontari' || new URLSearchParams(location.search).has('error')) history.replaceState(null, '', '/profilo' + location.search)
if (location.pathname === '/checkin') {
  const k = new URLSearchParams(location.search).get('k')
  if (k) store.set('code', k)
  history.replaceState(null, '', '/?checkin=1')
}

const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const isAndroid = /Android/.test(navigator.userAgent)
const iosNotSafari = isIOS && /CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent)
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true

function useStatus() {
  const [s, setS] = useState(null)
  useEffect(() => {
    const es = new EventSource(`/api/events?device=${deviceId()}`)
    es.onmessage = (e) => setS(JSON.parse(e.data))
    return () => es.close()
  }, [])
  return s
}

function useMe() {
  const [me, setMe] = useState(undefined)
  const reload = () => api('/api/me').then(setMe).catch(() => setMe(null))
  useEffect(() => { reload() }, [])
  return [me, reload]
}

// In a browser tab only the install page is shown; the app itself lives in the installed PWA.
// Exception: the room QR opens the browser (iOS never hands links to the PWA), so check-in works there.
const fromQr = new URLSearchParams(location.search).has('checkin')

function Browser() {
  return fromQr ? <QrCheckin /> : location.pathname === '/calendario' ? <BrowserCalendar /> : <Landing />
}

// Read-only for guests; a browser that holds a volunteer session gets the same tools as the app.
function BrowserCalendar() {
  const [me] = useMe()
  return (
    <>
      <Awning />
      <main>
        <a class="back" href="/">{icons.prev}{t.landing}</a>
        <Calendar me={me} />
        <Credit />
      </main>
    </>
  )
}

function QrCheckin() {
  const status = useStatus()
  return (
    <>
      <Status s={status} />
      <main>
        {status && <div class="pad"><Attend s={status} /></div>}
        <Install />
        <Credit />
      </main>
    </>
  )
}

function App() {
  const [path, setPath] = useState(location.pathname)
  const status = useStatus()
  const [me, reloadMe] = useMe()
  useEffect(() => {
    const f = () => setPath(location.pathname)
    addEventListener('popstate', f)
    return () => removeEventListener('popstate', f)
  }, [])
  const go = (p) => (e) => { e.preventDefault(); history.pushState(null, '', p); setPath(p) }
  const tabs = [['/', t.nav.home, icons.home], ['/calendario', t.nav.cal, icons.cal], ['/profilo', t.nav.profile, icons.profile]]
  return (
    <>
      {path === '/calendario' ? <><Awning /><main><Calendar me={me} /></main></>
        : path === '/profilo' ? <><Awning /><main><Profile me={me} reloadMe={reloadMe} status={status} /></main></>
        : <Home status={status} />}
      <nav class="tabs">
        {tabs.map(([p, label, ic]) => <a href={p} aria-current={path === p ? 'page' : undefined} onClick={go(p)}>{ic}{label}</a>)}
      </nav>
    </>
  )
}

function Home({ status }) {
  return (
    <>
      <Status s={status} />
      <main>
        <div class="pad">
          <Today open={status?.open} />
          {status && <Attend s={status} />}
        </div>
      </main>
    </>
  )
}

// "oggi" / "domani" / "lunedì 22 dicembre"
const relDay = (ts) => {
  const d = startOfDay(new Date(ts * 1000)), now = startOfDay(new Date())
  return +d === +now ? t.today : +d === +addDays(now, 1) ? t.tomorrow : day(ts)
}

// The awning is down while a volunteer is in and rolled up otherwise (also while loading: never claim "open" early).
function Status({ s }) {
  const date = new Date().toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })
  const board = (
    <div class="board">
      {!s ? <div class="big text" aria-hidden="true">…</div>
        : s.open ? <>
            <div class="state open">{t.open}</div>
            <div class="big"><small>{s.until ? t.closesAt : t.openSince}</small>{hm(s.until || s.since)}</div>
            <div class="meta"><span><b>{s.present}</b> {t.present}</span>{s.volunteers.length > 0 && <span>{t.volunteers}: <b>{s.volunteers.join(', ')}</b></span>}</div>
          </>
        : <>
            <div class="state closed">{t.closed}</div>
            {s.next ? <div class="big"><small>{t.opensAt(relDay(s.next.start))}</small>{hm(s.next.start)}</div>
              : <div class="big text">{t.noNext}</div>}
          </>}
    </div>
  )
  return (
    <header aria-live="polite">
      <div class="topbar"><h1 class="brand"><img src="/android-chrome-192x192.png" alt="UGO" width="36" height="36" />{t.place}</h1><span class="date">{date}</span></div>
      {s?.open ? <Awning>{board}</Awning> : <><Awning rolled /><div class="board-wrap">{board}</div></>}
    </header>
  )
}

// Today's shifts on an 8:00–22:00 axis, widened to fit any shift outside it.
function Today({ open }) {
  const [shifts, setShifts] = useState(null)
  useEffect(() => {
    const a = startOfDay(new Date())
    api(`/api/shifts?from=${a / 1000}&to=${addDays(a, 1) / 1000}`).then(setShifts).catch(() => setShifts([]))
  }, [open])
  if (!shifts) return null
  const base = startOfDay(new Date()) / 1000
  const h = (ts) => Math.min(24, Math.max(0, (ts - base) / 3600))
  const lo = Math.floor(Math.min(8, ...shifts.map((s) => h(s.start))))
  const hi = Math.ceil(Math.max(22, ...shifts.map((s) => h(s.end))))
  const pos = (x) => `${((x - lo) / (hi - lo)) * 100}%`
  const nowH = h(Date.now() / 1000)
  const ticks = []
  for (let x = lo + (lo % 2); x <= hi; x += 2) ticks.push(x)
  const short = (ts) => hm(ts).replace(/^0/, '').replace(':00', '') // 09:00 → 9, 14:30 stays
  // overlapping shifts go on separate rows: each takes the first row whose last shift has ended
  const ends = []
  const placed = [...shifts].sort((a, b) => a.start - b.start).map((s) => {
    let row = ends.findIndex((e) => e <= s.start)
    if (row < 0) row = ends.push(0) - 1
    ends[row] = s.end
    return { ...s, row }
  })
  const rowH = ends.length > 1 ? 1.25 : 2.5 // rem
  return (
    <section class="stack" aria-label={t.todayShifts}>
      <span class="label">{t.todayShifts}</span>
      {shifts.length === 0 ? <p class="hint">{t.noShiftsToday}</p> : <>
        <ul class="strip" style={{ height: `${.25 + ends.length * (rowH + .25)}rem` }}>
          {placed.map((s) => <li class={s.end <= Date.now() / 1000 ? 'past' : undefined} style={{ left: pos(h(s.start)), width: `calc(${pos(h(s.end))} - ${pos(h(s.start))})`, top: `${.25 + s.row * (rowH + .25)}rem`, height: `${rowH}rem` }}><span class="sr">{hm(s.start)}–{hm(s.end)} {s.name}</span><span aria-hidden="true">{short(s.start)}–{short(s.end)} {s.name}</span></li>)}
          {nowH >= lo && nowH <= hi && <span class="now" style={{ left: pos(nowH) }} aria-label={t.now} />}
        </ul>
        <div class="scale" aria-hidden="true">{ticks.map((x) => <span style={{ left: pos(x) }}>{x}</span>)}</div>
      </>}
    </section>
  )
}

function Attend({ s }) {
  const [msg, setMsg] = useState(null)
  const [scanning, setScanning] = useState(false)
  const code = store.get('code')
  const send = async (here, code = store.get('code')) => {
    try {
      await api('/api/presence', { method: 'POST', body: { device: deviceId(), code, here } })
      setMsg(here ? t.checkinOk : null)
    } catch (e) {
      setMsg(e.code === 'closed' ? t.closedNoCheckin : e.code === 'bad_code' ? t.badCode : t.error)
    }
  }
  // arriving through the QR code checks you in straight away
  useEffect(() => {
    if (new URLSearchParams(location.search).has('checkin') && !s.me_here && s.open) send(true)
    history.replaceState(null, '', location.pathname)
  }, [])
  if (s.volunteer_here) return null
  // SPA hop to Profilo's notification switches (App listens to popstate)
  const toNotif = (e) => { e.preventDefault(); history.pushState(null, '', '/profilo#notifiche'); dispatchEvent(new PopStateEvent('popstate')) }
  return (
    <section class="stack">
      {s.me_here ? <button onClick={() => send(false)}>{t.leave}</button>
        : !s.open ? <>
            <p class="hint">{t.closedNoCheckin}</p>
            {standalone && <a class="button" href="/profilo#notifiche" onClick={toNotif}>{icons.bell}{t.notifyMe}</a>}
          </>
        : <>
            {code && <button class="primary" onClick={() => send(true)}>{t.arrive}</button>}
            {standalone ? <button class={code ? '' : 'primary'} onClick={() => setScanning(true)}>{icons.qr}{t.scan.button}</button>
              : !code && <p class="hint">{t.scanQr}</p>}
          </>}
      {msg && <p class={msg === t.checkinOk ? 'ok' : 'msg error'}>{msg}</p>}
      {scanning && <Scanner onClose={() => setScanning(false)} onCode={(k) => { setScanning(false); store.set('code', k); send(true, k) }} />}
    </section>
  )
}

function Landing() {
  return (
    <>
      <header class="landing">
        <Awning>
          <div class="board">
            <img src="/android-chrome-192x192.png" alt="UGO – Unione Giovani Organizzati" />
            <h1>{t.landing}</h1>
            <p>{t.pitch}</p>
          </div>
        </Awning>
      </header>
      <main>
        <div class="pad">
          <ul class="feat">{t.features.map((f) => <li>{f}</li>)}</ul>
          <OpenInApp />
          <a class="button" href="/calendario">{t.seeShifts}</a>
        </div>
        <Install />
        <Credit />
      </main>
    </>
  )
}

// Chrome on Android reports the installed PWA (manifest related_applications); an intent link opens it.
// shortcut: untested which Android launchers prefer the WebAPK over Chrome for this intent; fall back to the icon hint.
function OpenInApp() {
  const [installed, setInstalled] = useState(false)
  useEffect(() => {
    navigator.getInstalledRelatedApps?.().then((apps) => setInstalled(apps.length > 0)).catch(() => {})
  }, [])
  if (!installed) return null
  const href = `intent://${location.host}/${location.search}#Intent;scheme=https;end`
  return <a class="button primary" href={href}>{t.install.openApp}</a>
}

function Install() {
  const [prompt, setPrompt] = useState(null)
  useEffect(() => {
    const f = (e) => { e.preventDefault(); setPrompt(e) }
    addEventListener('beforeinstallprompt', f)
    return () => removeEventListener('beforeinstallprompt', f)
  }, [])
  const list = (steps) => <ol class="steps">{steps.map((s) => <li>{s}</li>)}</ol>
  const ios = <>{list(t.install.ios)}<details><summary>{t.install.iosShareHelp}</summary><p>{t.install.iosShare}</p></details></>
  return (
    <section class="pad">
      {prompt ? <><button class="primary" onClick={() => prompt.prompt()}>{t.install.button}</button><p class="note">{t.free}</p></>
        : isIOS ? <>
            <span class="label">{t.install.iosTitle}</span>
            {iosNotSafari && <p class="msg">{t.install.iosOtherBrowser}</p>}
            {ios}<p class="note">{t.install.iosAfter}</p>
          </>
        : isAndroid ? <><span class="label">{t.install.title}</span>{list(t.install.android)}</>
        : <>
            <p>{t.install.desktop} <strong>{location.host}</strong></p>
            <span class="label">{t.install.iosLabel}</span>{ios}
            <span class="label">{t.install.androidLabel}</span>{list(t.install.android)}
          </>}
    </section>
  )
}

function urlB64ToBytes(b64) {
  const s = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(s, (c) => c.charCodeAt(0))
}

function Notifications({ me }) {
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
  const [sub, setSub] = useState(null)
  const [prefs, setPrefs] = useState(() => JSON.parse(store.get('prefs') || '{"opened":true,"closed":true,"reminder":true}'))
  const [msg, setMsg] = useState(null)
  // "Avvisami quando apre" on Stato lands here
  useEffect(() => { if (location.hash === '#notifiche') document.getElementById('notifiche')?.scrollIntoView({ block: 'start' }) }, [])
  useEffect(() => {
    if (supported) navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => {
      setSub(s)
      // ties a device subscribed as a guest to the volunteer, so shift-end prompts reach it
      if (s && me) api('/api/push', { method: 'POST', body: { ...s.toJSON(), ...prefs } }).catch(() => {})
      // arriving from "Avvisami quando apre": focus the one control that does it, once the button state is known
      if (location.hash === '#notifiche') setTimeout(() => (document.querySelector('#notifiche button.primary') || document.querySelector('#notifiche .switch'))?.focus())
    })
  }, [])
  const head = <span class="label">{t.notif.title}</span>
  if (isIOS && !standalone) return <section class="stack" id="notifiche">{head}<p class="hint">{t.notif.iosInstallFirst}</p></section>
  if (!supported) return <section class="stack" id="notifiche">{head}<p class="hint">{t.notif.unsupported}</p></section>

  const save = async (s, p = prefs) => {
    await api('/api/push', { method: 'POST', body: { ...s.toJSON(), ...p } })
    store.set('prefs', JSON.stringify(p))
  }
  const enable = async () => {
    try {
      if ((await Notification.requestPermission()) !== 'granted') return setMsg(t.notif.denied)
      const { key } = await api('/api/push/key')
      const reg = await navigator.serviceWorker.ready
      const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToBytes(key) })
      await save(s)
      if (location.hash) history.replaceState(null, '', location.pathname) // done what "Avvisami" came for: drop the ring
      setSub(s); setMsg(t.notif.on)
    } catch { setMsg(t.error) }
  }
  const disable = async () => {
    await api('/api/push', { method: 'DELETE', body: { endpoint: sub.endpoint } }).catch(() => {})
    await sub.unsubscribe(); setSub(null); setMsg(null)
  }
  const toggle = (k) => (e) => {
    const p = { ...prefs, [k]: e.target.checked }
    setPrefs(p)
    if (sub) save(sub, p).catch(() => setMsg(t.error))
  }
  const kinds = me ? ['opened', 'closed', 'reminder'] : ['opened', 'closed']
  // arrived from "Avvisami quando apre": ring the control that turns it on
  const call = (on) => (location.hash === '#notifiche' && on ? ' call' : '')
  return (
    <section class="stack" id="notifiche">
      {head}
      <div class="list">
        {kinds.map((k) => <label><span>{t.notif[k]}</span><input class={'switch' + call(sub && k === 'opened')} type="checkbox" role="switch" checked={prefs[k]} onChange={toggle(k)} /></label>)}
      </div>
      {sub ? <button onClick={disable}>{t.notif.disable}</button> : <button class={'primary' + call(true)} onClick={enable}>{t.notif.enable}</button>}
      {msg && <p class="msg">{msg}</p>}
    </section>
  )
}

function Theme() {
  const [theme, setTheme] = useState(() => store.get('theme') || 'system')
  const pick = (v) => {
    setTheme(v)
    store.set('theme', v === 'system' ? '' : v)
    if (v === 'system') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = v
  }
  return (
    <section class="stack">
      <span class="label" id="theme-l">{t.theme.title}</span>
      <div class="seg" role="group" aria-labelledby="theme-l">
        {['system', 'light', 'dark'].map((v) => <button aria-pressed={theme === v ? 'true' : 'false'} onClick={() => pick(v)}>{t.theme[v]}</button>)}
      </div>
    </section>
  )
}

function Profile({ me, reloadMe, status }) {
  const err = new URLSearchParams(location.search).get('error')
  if (me === undefined) return null
  return (
    <>
      <h1 class="page-h">{t.nav.profile}</h1>
      <div class="pad">
        {err === 'not_volunteer' && <p class="msg error">{t.vol.notVolunteer}</p>}
        {me ? <Volunteer me={me} reloadMe={reloadMe} status={status}><Notifications me={me} /><Theme /></Volunteer>
          : <>
              <Notifications me={me} />
              <Theme />
              <section class="stack">
                <span class="label">{t.vol.account}</span>
                <a class="button" href="/auth/login">{t.vol.login}</a>
                <p class="note">{t.vol.loginNote}</p>
              </section>
            </>}
      </div>
      <Credit />
    </>
  )
}

render(standalone ? <App /> : <Browser />, document.getElementById('app'))
