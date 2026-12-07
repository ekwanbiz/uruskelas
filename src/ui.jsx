// Komponen dan helper kecil yang dikongsi semua halaman.
import { useEffect, useState } from 'react'

export const go = h => { location.hash = h }
export const baseUrl = () => location.href.split('#')[0]
export const shareLink = (agentId, appId) =>
  appId ? `${baseUrl()}#/beli/${appId}?ref=${agentId}` : `${baseUrl()}#/kedai/${agentId}`
export const fmtDate = d => new Date(d).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })

export function toast(msg) {
  const t = document.createElement('div')
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg
  document.body.appendChild(t)
  setTimeout(() => t.remove(), 2200)
}
export async function copy(txt) {
  try { await navigator.clipboard.writeText(txt); toast('Disalin') } catch { toast('Tidak dapat menyalin. Salin secara manual.') }
}

export const AppIcon = ({ app, size }) => (
  <div className="app-ico" style={{ background: app.color, ...(size ? { width: size, height: size, borderRadius: size / 4, fontSize: size * 0.38 } : {}) }}>
    {app.name.slice(0, 2).toUpperCase()}
  </div>
)

export function Modal({ children, onClose }) {
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose?.()
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [onClose])
  return <div className="modal-bg" role="dialog" aria-modal="true"><div className="modal">{children}</div></div>
}

const BANKS = ['Maybank2u', 'CIMB Clicks', 'Bank Islam', 'RHB Now', 'Public Bank', 'BSN']
// shortcut: bayaran simulasi. Ganti dengan ToyyibPay/Billplz (redirect + webhook pelayan) sebelum dilancarkan.
export function Payment({ title, amount, onPaid, onCancel }) {
  const [bank, setBank] = useState(BANKS[0])
  const [busy, setBusy] = useState(false)
  const pay = () => { setBusy(true); setTimeout(onPaid, 900) }
  return (
    <Modal onClose={busy ? null : onCancel}>
      <div className="gw-head"><b>Bayaran FPX</b><span className="pill">Simulasi</span></div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="muted">{title}</span><b>RM{Number(amount).toFixed(2)}</b></div>
      <p className="small muted" style={{ marginTop: 14 }}>Pilih bank</p>
      <div className="bank">{BANKS.map(b => <button type="button" key={b} className={b === bank ? 'on' : ''} onClick={() => setBank(b)}>{b}</button>)}</div>
      <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 18 }} id="paybtn" disabled={busy} onClick={pay}>{busy ? 'Memproses...' : `Bayar RM${Number(amount).toFixed(2)}`}</button>
      <button className="btn btn-ghost btn-block" style={{ marginTop: 6 }} disabled={busy} onClick={onCancel}>Batal</button>
    </Modal>
  )
}

export const Field = ({ id, label, error, help, ...p }) => (
  <div className={'field' + (error ? ' invalid' : '')}>
    <label htmlFor={id}>{label}</label>
    <input id={id} {...p} />
    {help && <div className="help">{help}</div>}
    {error && <div className="errmsg">{error}</div>}
  </div>
)

export const NotFound = ({ title = 'Halaman tidak dijumpai', text }) => (
  <div className="center-page"><div className="card form-card">
    <h1>{title}</h1>{text && <p className="muted" style={{ marginTop: 8 }}>{text}</p>}
    <a className="btn btn-primary" style={{ marginTop: 16 }} href="#/">Ke laman utama</a>
  </div></div>
)

// Sidebar (komputer) + tab bawah (telefon) untuk dashboard ejen dan admin
export function DashShell({ base, tab, items, who, sub, children }) {
  return (<>
    <div className="dash">
      <aside className="side">
        <div className="who"><b>{who}</b><span className="small muted mono">{sub}</span></div>
        {items.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => go(`#/${base}/${k}`)}>{l}</button>)}
      </aside>
      <main className="main">{children}</main>
    </div>
    <nav className="tabbar">{items.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => go(`#/${base}/${k}`)}>{l.split(' ')[0]}</button>)}</nav>
  </>)
}
