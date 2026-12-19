import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import { api, deviceId, store, hm, day } from './api.js'
import { t } from './strings.js'
import { Calendar, Volunteer } from './pages.jsx'
import { Scanner } from './scanner.jsx'
import './style.css'

if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js')

// QR landing: remember the room code, then behave like home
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
  return <main><Landing />{fromQr && <QrCheckin />}</main>
}

function QrCheckin() {
  const status = useStatus()
  return <><Status s={status} />{status && <Attend s={status} />}</>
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
  const tabs = [['/', t.nav.home], ['/calendario', t.nav.cal], ['/volontari', t.nav.vol]]
  return (
    <>
      <header><img src="/android-chrome-192x192.png" alt="" /><h1>{t.title}</h1></header>
      <main>
        {path === '/calendario' ? <Calendar me={me} />
          : path === '/volontari' ? <Volunteer me={me} reloadMe={reloadMe} status={status} />
          : <Home status={status} me={me} />}
      </main>
      <nav>
        {tabs.map(([p, label]) => <a href={p} class={path === p ? 'active' : ''} onClick={go(p)}>{label}</a>)}
      </nav>
    </>
  )
}

function Home({ status, me }) {
  const err = new URLSearchParams(location.search).get('error')
  return (
    <>
      {err === 'not_volunteer' && <p class="msg error">{t.vol.notVolunteer}</p>}
      <Status s={status} />
      {status && <Attend s={status} />}
      <Notifications me={me} />
    </>
  )
}

function Status({ s }) {
  if (!s) return <section class="status">…</section>
  return (
    <section class={`status ${s.open ? 'is-open' : 'is-closed'}`}>
      <div class="badge">{s.open ? t.open : t.closed}</div>
      {s.open ? (
        <>
          <p>{t.since} {hm(s.since)}{s.until && <> · {t.until} {hm(s.until)}</>}</p>
          <p class="big">{s.present} {t.present}</p>
          <p>{t.volunteers}: {s.volunteers.join(', ')}</p>
        </>
      ) : (
        <p>{s.next ? <>{t.next}: {day(s.next.start)}, {hm(s.next.start)}–{hm(s.next.end)}</> : t.noNext}</p>
      )}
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
  return (
    <section>
      {s.me_here ? <button onClick={() => send(false)}>{t.leave}</button>
        : <>
            {code && <button class="primary" disabled={!s.open} onClick={() => send(true)}>{t.arrive}</button>}
            {standalone ? <button class={code ? '' : 'primary'} disabled={!s.open} onClick={() => setScanning(true)}>{t.scan.button}</button>
              : !code && <p class="hint">{t.scanQr}</p>}
            {!s.open && <p class="hint">{t.closedNoCheckin}</p>}
          </>}
      {msg && <p class="msg">{msg}</p>}
      {scanning && <Scanner onClose={() => setScanning(false)} onCode={(k) => { setScanning(false); store.set('code', k); send(true, k) }} />}
    </section>
  )
}

function Landing() {
  return (
    <div class="hero">
      <img src="/ugo-logo.png" alt="UGO – Unione Giovani Organizzati" />
      <h1>{t.landing}</h1>
      <OpenInApp />
      <Install />
    </div>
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
  return <section><a class="button primary" href={href}>{t.install.openApp}</a></section>
}

function Install() {
  const [prompt, setPrompt] = useState(null)
  useEffect(() => {
    const f = (e) => { e.preventDefault(); setPrompt(e) }
    addEventListener('beforeinstallprompt', f)
    return () => removeEventListener('beforeinstallprompt', f)
  }, [])
  const list = (steps) => <ol>{steps.map((s) => <li>{s}</li>)}</ol>
  return (
    <section class="install">
      <h2>{t.install.title}</h2>
      <p class="hint">{t.install.why}</p>
      {prompt && <button class="primary" onClick={() => prompt.prompt()}>{t.install.button}</button>}
      {isIOS ? <>{iosNotSafari && <p class="msg">{t.install.iosOtherBrowser}</p>}{list(t.install.ios)}<p class="msg">{t.install.iosAfter}</p></>
        : isAndroid ? list(t.install.android)
        : <>
            <p>{t.install.desktop} <strong>{location.host}</strong></p>
            <h3>{t.install.iosLabel}</h3>{list(t.install.ios)}
            <h3>{t.install.androidLabel}</h3>{list(t.install.android)}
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
  useEffect(() => {
    if (supported) navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then(setSub)
  }, [])
  if (isIOS && !standalone) return <section><h2>{t.notif.title}</h2><p class="hint">{t.notif.iosInstallFirst}</p></section>
  if (!supported) return <section><h2>{t.notif.title}</h2><p class="hint">{isIOS && !standalone ? t.notif.iosInstallFirst : t.notif.unsupported}</p></section>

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
  return (
    <section>
      <h2>{t.notif.title}</h2>
      {kinds.map((k) => <label class="check"><input type="checkbox" checked={prefs[k]} onChange={toggle(k)} /> {t.notif[k]}</label>)}
      {sub ? <button onClick={disable}>{t.notif.disable}</button> : <button class="primary" onClick={enable}>{t.notif.enable}</button>}
      {msg && <p class="msg">{msg}</p>}
    </section>
  )
}

render(standalone ? <App /> : <Browser />, document.getElementById('app'))
