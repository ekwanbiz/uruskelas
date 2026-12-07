import { useState } from 'react'
import { useDb, appById, agentById, buy } from '../db.js'
import { rm, sellPrice, agentActive, validEmail, validPhone } from '../logic.js'
import { AppIcon, Field, Payment, NotFound, copy } from '../ui.jsx'

export default function Beli({ appId, refId }) {
  useDb()
  const x = appById(appId)
  const [v, setV] = useState({ buyerName: '', buyerEmail: '', buyerPhone: '' })
  const [err, setErr] = useState({})
  const [paying, setPaying] = useState(false)
  const [order, setOrder] = useState(null)
  if (!x || !x.active) return <NotFound title="Aplikasi tidak dijumpai" />

  const ag = refId ? agentById(refId) : null
  const valid = agentActive(ag)
  const price = valid ? sellPrice(ag, x) : x.retailPrice
  const set = k => e => setV({ ...v, [k]: e.target.value })

  const submit = e => {
    e.preventDefault()
    const er = {}
    if (v.buyerName.trim().length < 2) er.buyerName = 'Sila isi nama.'
    if (!validEmail(v.buyerEmail)) er.buyerEmail = 'E-mel tidak sah.'
    if (!validPhone(v.buyerPhone)) er.buyerPhone = 'Nombor telefon tidak sah.'
    setErr(er)
    if (!Object.keys(er).length) setPaying(true)
  }

  if (order) return (<div className="center-page"><div className="card form-card" style={{ maxWidth: 480 }}>
    <span className="pill pill-ok">Bayaran berjaya</span>
    <h1 style={{ marginTop: 12 }}>Terima kasih, {order.buyerName}</h1>
    <p className="muted" style={{ marginTop: 6 }}>Ini kod pendaftaran {x.name} anda. Simpan kod ini.</p>
    <div className="code-box"><div className="small" style={{ color: '#aab1bd' }}>Kod pendaftaran</div><div className="code mono" id="reg-code">{order.code}</div><button className="btn btn-light btn-sm" onClick={() => copy(order.code)}>Salin kod</button></div>
    <p className="small muted">No. pesanan: <span className="mono">{order.id}</span></p>
    <a className="btn btn-secondary btn-block" style={{ marginTop: 16 }} href={order.agentId ? `#/kedai/${order.agentId}` : '#/'}>Kembali</a>
  </div></div>)

  return (<div className="buy">
    <div>
      <div className="head"><AppIcon app={x} size={64} /><div><h1>{x.name}</h1><p className="muted">{x.desc}</p></div></div>
      <ul className="feat">{x.features.map(f => <li key={f}>{f}</li>)}</ul>
      <div className="alert alert-info" style={{ marginTop: 20 }}>Selepas bayaran berjaya, kod pendaftaran akan dipaparkan di skrin. Masukkan kod itu di halaman pendaftaran {x.name}.</div>
    </div>
    <form className="card summary" onSubmit={submit} noValidate>
      <h2 style={{ fontSize: 18, fontWeight: 600 }}>Maklumat pembeli</h2>
      {valid ? <p className="seller">Dijual oleh ejen {ag.name} ({ag.id})</p> : refId && <p className="seller">Ejen {refId} tidak aktif. Anda membeli terus dari kami.</p>}
      <Field id="b-name" label="Nama" autoComplete="name" value={v.buyerName} onChange={set('buyerName')} error={err.buyerName} />
      <Field id="b-email" label="E-mel" type="email" autoComplete="email" value={v.buyerEmail} onChange={set('buyerEmail')} error={err.buyerEmail} />
      <Field id="b-phone" label="No. telefon" inputMode="tel" value={v.buyerPhone} onChange={set('buyerPhone')} error={err.buyerPhone} />
      <div className="total"><span>Jumlah</span><span>{rm(price)}</span></div>
      <button className="btn btn-primary btn-block btn-lg">Beli sekarang</button>
      <p className="small muted" style={{ marginTop: 10, textAlign: 'center' }}>Bayaran melalui FPX (simulasi dalam demo)</p>
    </form>
    {paying && <Payment title={x.name} amount={price} onCancel={() => setPaying(false)}
      onPaid={() => { setPaying(false); setOrder(buy({ appId: x.id, ref: refId, ...v })) }} />}
  </div>)
}
