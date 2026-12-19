import { useEffect, useRef, useState } from 'preact/hooks'
import { t } from './strings.js'

/** Room code from a scanned check-in URL of this app, else null. */
export function codeFromQr(text) {
  try {
    const u = new URL(text)
    return u.host === location.host && u.pathname === '/checkin' ? u.searchParams.get('k') : null
  } catch { return null }
}

/** Full-screen camera; calls onCode with the room code from a valid check-in QR. */
export function Scanner({ onCode, onClose }) {
  const video = useRef()
  const [err, setErr] = useState(null)
  useEffect(() => {
    let stream, raf, done = false
    ;(async () => {
      try {
        const { default: jsQR } = await import('jsqr') // loaded only when scanning
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        const v = video.current
        v.srcObject = stream
        await v.play()
        const c = document.createElement('canvas')
        const ctx = c.getContext('2d', { willReadFrequently: true })
        const tick = () => {
          if (done) return
          if (v.videoWidth) {
            // downscale: jsQR is fast enough at ~640px and the poster QR is large
            const k = Math.min(1, 640 / v.videoWidth)
            c.width = v.videoWidth * k; c.height = v.videoHeight * k
            ctx.drawImage(v, 0, 0, c.width, c.height)
            const r = jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' })
            if (r) {
              const code = codeFromQr(r.data)
              if (code) { done = true; return onCode(code) }
              setErr(t.scan.wrongQr)
            }
          }
          raf = requestAnimationFrame(tick)
        }
        tick()
      } catch {
        setErr(t.scan.noCamera)
      }
    })()
    return () => { done = true; cancelAnimationFrame(raf); stream?.getTracks().forEach((tr) => tr.stop()) }
  }, [])
  return (
    <div class="scanner">
      <video ref={video} playsInline muted />
      <p>{err || t.scan.aim}</p>
      <button onClick={onClose}>{t.cal.cancel}</button>
    </div>
  )
}
