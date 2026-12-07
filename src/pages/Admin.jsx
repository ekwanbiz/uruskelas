import { useState } from 'react'
import { useDb, appById, saveApp, toggleSuspend, setFees, resetDemo, checkAdmin, setSession } from '../db.js'
import { rm, agentActive, toCsv } from '../logic.js'
import { DashShell, Modal, Field, copy, toast, fmtDate, go } from '../ui.jsx'

const TABS = [['apps', 'Aplikasi'], ['ejen', 'Ejen'], ['jualan', 'Jualan & kod'], ['tetapan', 'Tetapan']]

function AdminLogin() {
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')
  const submit = e => {
    e.preventDefault()
    if (checkAdmin(pass)) { setSession({ role: 'admin' }); go('#/admin') } else setError('Kata laluan salah.')
  }
  return (<div className="center-page"><form className="card form-card" onSubmit={submit}>
    <h1>Log masuk admin</h1><p className="muted" style={{ marginTop: 6 }}>Kata laluan demo: <span className="mono">admin123</span></p>
    <Field id="a-pass" label="Kata laluan" type="password" required value={pass} onChange={e => setPass(e.target.value)} />
    {error && <div className="alert alert-err">{error}</div>}
    <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 20 }}>Masuk</button>
  </form></div>)
}

function AppForm({ app, onClose }) {
  const isNew = !app
  const [v, setV] = useState(app ? { ...app, features: app.features.join(', ') } : { name: '', prefix: '', desc: '', features: '', agentPrice: 10, retailPrice: 20, active: true })
  const [error, setError] = useState('')
  const set = k => e => setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const submit = e => {
    e.preventDefault()
    const prefix = v.prefix.toUpperCase().replace(/[^A-Z0-9]/g, '')
    const ap = Number(v.agentPrice), rp = Number(v.retailPrice)
    if (!v.name.trim() || prefix.length < 2) return setError('Isi nama dan awalan kod (sekurang-kurangnya 2 huruf).')
    if (!(ap >= 0) || rp < ap) return setError('Harga cadangan mesti sama atau lebih tinggi dari harga ejen.')
    saveApp({ ...v, name: v.name.trim(), prefix, desc: v.desc.trim(), features: v.features.split(',').map(s => s.trim()).filter(Boolean), agentPrice: ap, retailPrice: rp })
    toast('Aplikasi disimpan'); onClose()
  }
  return (<Modal onClose={onClose}><form onSubmit={submit} noValidate>
    <h2 style={{ fontSize: 18 }}>{isNew ? 'Tambah aplikasi' : 'Ubah ' + app.name}</h2>
    <Field id="p-name" label="Nama" value={v.name} onChange={set('name')} />
    <Field id="p-prefix" label="Awalan kod" maxLength={4} help="Contoh: EDU menghasilkan kod EDU-XXXX-XXXX-XXXX" value={v.prefix} onChange={set('prefix')} />
    <Field id="p-desc" label="Penerangan ringkas" value={v.desc} onChange={set('desc')} />
    <Field id="p-feat" label="Ciri (pisah dengan koma)" value={v.features} onChange={set('features')} />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
      <Field id="p-ap" label="Harga ejen (RM)" type="number" min="0" value={v.agentPrice} onChange={set('agentPrice')} />
      <Field id="p-rp" label="Harga cadangan (RM)" type="number" min="0" value={v.retailPrice} onChange={set('retailPrice')} />
    </div>
    <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 14, fontSize: 14 }}><input type="checkbox" checked={v.active} onChange={set('active')} /> Dijual di laman</label>
    {error && <div className="alert alert-err">{error}</div>}
    <div style={{ display: 'flex', gap: 8, marginTop: 18 }}><button className="btn btn-primary">Simpan</button><button type="button" className="btn btn-secondary" onClick={onClose}>Batal</button></div>
  </form></Modal>)
}

export default function Admin({ tab, isAdmin }) {
  const db = useDb()
  const [editing, setEditing] = useState(null) // null | 'new' | app
  const [confirmReset, setConfirmReset] = useState(false)
  const [fees, setF] = useState(db.settings.fees)
  if (!isAdmin) return <AdminLogin />

  const rev = db.orders.reduce((s, o) => s + o.price, 0)
  const owed = db.orders.reduce((s, o) => s + o.profit, 0)
  let body
  if (tab === 'ejen') body = (<>
    <h1>Ejen</h1><p className="muted" style={{ marginTop: 4 }}>{db.agents.length} ejen berdaftar.</p>
    <div className="table-card" style={{ marginTop: 20 }}>{db.agents.length ? (
      <table className="mtable"><thead><tr><th>ID</th><th>Nama</th><th>Telefon</th><th>Pelan</th><th>Tamat</th><th className="num">Jualan</th><th className="num">Untung</th><th>Status</th><th></th></tr></thead><tbody>
        {db.agents.map(a => {
          const os = db.orders.filter(o => o.agentId === a.id)
          return <tr key={a.id}><td className="mono" data-l="ID">{a.id}</td><td data-l="Nama">{a.name}</td><td data-l="Telefon">{a.phone}</td><td data-l="Pelan" style={{ textTransform: 'capitalize' }}>{a.plan}</td><td data-l="Tamat">{fmtDate(a.expires)}</td><td className="num" data-l="Jualan">{os.length}</td><td className="num" data-l="Untung">{rm(os.reduce((s, o) => s + o.profit, 0))}</td>
            <td data-l="Status">{a.status === 'digantung' ? <span className="pill">Digantung</span> : agentActive(a) ? <span className="pill pill-ok">Aktif</span> : <span className="pill pill-warn">Tamat</span>}</td>
            <td className="actions"><button className="btn btn-secondary btn-sm" onClick={() => toggleSuspend(a.id)}>{a.status === 'digantung' ? 'Aktifkan' : 'Gantung'}</button></td></tr>
        })}
      </tbody></table>) : <div className="empty">Belum ada ejen mendaftar.</div>}</div>
  </>)
  else if (tab === 'jualan') {
    const os = [...db.orders].sort((x, y) => y.date.localeCompare(x.date))
    body = (<>
      <h1>Jualan & kod</h1><p className="muted" style={{ marginTop: 4 }}>Semua pesanan dan kod pendaftaran yang dijana.</p>
      <div style={{ marginTop: 16 }}><button className="btn btn-secondary btn-sm" disabled={!os.length} onClick={() => copy(toCsv(os, db.apps))}>Salin CSV (tampal dalam Excel/Sheets)</button></div>
      <div className="table-card" style={{ marginTop: 12 }}>{os.length ? (
        <table className="mtable"><thead><tr><th>Tarikh</th><th>Aplikasi</th><th>Pembeli</th><th>Ejen</th><th>Kod</th><th className="num">Harga</th></tr></thead><tbody>
          {os.map(o => <tr key={o.id}><td data-l="Tarikh">{fmtDate(o.date)}</td><td data-l="Aplikasi">{appById(o.appId)?.name || o.appId}</td><td data-l="Pembeli">{o.buyerName}<div className="small muted">{o.buyerEmail}</div></td><td data-l="Ejen" className="mono">{o.agentId || 'Terus'}</td><td data-l="Kod" className="mono small">{o.code}</td><td className="num" data-l="Harga">{rm(o.price)}</td></tr>)}
        </tbody></table>) : <div className="empty">Belum ada jualan.</div>}</div>
    </>)
  }
  else if (tab === 'tetapan') body = (<>
    <h1>Tetapan</h1>
    <form className="card" style={{ marginTop: 20, maxWidth: 480 }} onSubmit={e => { e.preventDefault(); setFees({ bulanan: Math.max(0, +fees.bulanan), tahunan: Math.max(0, +fees.tahunan) }); toast('Tetapan disimpan') }}>
      <Field id="s-b" label="Yuran ejen bulanan (RM)" type="number" min="0" value={fees.bulanan} onChange={e => setF({ ...fees, bulanan: e.target.value })} />
      <Field id="s-t" label="Yuran ejen tahunan (RM)" type="number" min="0" value={fees.tahunan} onChange={e => setF({ ...fees, tahunan: e.target.value })} />
      <button className="btn btn-primary" style={{ marginTop: 18 }}>Simpan</button>
      <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '24px 0' }} />
      <p className="small muted">Set semula padam semua ejen dan jualan demo.</p>
      <button type="button" className="btn btn-secondary" style={{ marginTop: 10 }} onClick={() => setConfirmReset(true)}>Set semula data demo</button>
    </form>
    {confirmReset && <Modal onClose={() => setConfirmReset(false)}>
      <h2 style={{ fontSize: 18 }}>Set semula data demo?</h2><p className="muted" style={{ marginTop: 8 }}>Semua ejen, jualan dan kod akan dipadam.</p>
      <div style={{ display: 'flex', gap: 8, marginTop: 18 }}><button className="btn btn-primary" onClick={() => { resetDemo(); setConfirmReset(false); toast('Data diset semula') }}>Ya, set semula</button><button className="btn btn-secondary" onClick={() => setConfirmReset(false)}>Batal</button></div>
    </Modal>}
  </>)
  else body = (<>
    <div className="section-head" style={{ marginBottom: 0 }}><div><h1>Aplikasi</h1><p className="muted" style={{ marginTop: 4 }}>Tetapkan harga ejen dan harga cadangan jualan.</p></div><button className="btn btn-primary" onClick={() => setEditing('new')}>Tambah aplikasi</button></div>
    <div className="stats">
      <div className="stat"><div className="small muted">Ejen aktif</div><div className="v">{db.agents.filter(a => agentActive(a)).length}</div></div>
      <div className="stat"><div className="small muted">Jumlah jualan</div><div className="v">{db.orders.length}</div></div>
      <div className="stat"><div className="small muted">Hasil jualan</div><div className="v">{rm(rev)}</div></div>
      <div className="stat"><div className="small muted">Untung ejen</div><div className="v">{rm(owed)}</div></div>
    </div>
    <div className="table-card"><table className="mtable"><thead><tr><th>Aplikasi</th><th>Awalan kod</th><th className="num">Harga ejen</th><th className="num">Harga cadangan</th><th className="num">Terjual</th><th>Status</th><th></th></tr></thead><tbody>
      {db.apps.map(x => <tr key={x.id}><td data-l="Aplikasi"><b style={{ fontWeight: 500 }}>{x.name}</b></td><td data-l="Awalan kod" className="mono">{x.prefix}</td><td className="num" data-l="Harga ejen">{rm(x.agentPrice)}</td><td className="num" data-l="Harga cadangan">{rm(x.retailPrice)}</td><td className="num" data-l="Terjual">{db.orders.filter(o => o.appId === x.id).length}</td>
        <td data-l="Status">{x.active ? <span className="pill pill-ok">Dijual</span> : <span className="pill">Disembunyi</span>}</td>
        <td className="actions"><button className="btn btn-secondary btn-sm" onClick={() => setEditing(x)}>Ubah</button></td></tr>)}
    </tbody></table></div>
    {editing && <AppForm app={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
  </>)

  return <DashShell base="admin" tab={tab} items={TABS} who="Admin" sub="Pemilik portal">{body}</DashShell>
}
