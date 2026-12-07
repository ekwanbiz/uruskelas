import { useState } from 'react'
import { useDb, registerAgent, emailTaken, setSession } from '../db.js'
import { rm, validEmail, validPhone } from '../logic.js'
import { Field, Payment, Modal, go } from '../ui.jsx'

export default function Daftar() {
  const db = useDb()
  const f = db.settings.fees
  const [v, setV] = useState({ name: '', phone: '', email: '', pass: '', plan: 'bulanan' })
  const [err, setErr] = useState({})
  const [step, setStep] = useState('form') // form | pay | done
  const [newId, setNewId] = useState('')
  const set = k => e => setV({ ...v, [k]: e.target.value })

  const submit = e => {
    e.preventDefault()
    const er = {}
    if (v.name.trim().length < 2) er.name = 'Sila isi nama.'
    if (!validPhone(v.phone)) er.phone = 'Nombor telefon tidak sah.'
    if (!validEmail(v.email)) er.email = 'E-mel tidak sah.'
    else if (emailTaken(v.email)) er.email = 'E-mel ini sudah didaftar.'
    if (v.pass.length < 6) er.pass = 'Kata laluan terlalu pendek.'
    setErr(er)
    if (!Object.keys(er).length) setStep('pay')
  }
  const paid = () => {
    const id = registerAgent(v)
    setSession({ role: 'agent', id }); setNewId(id); setStep('done')
  }

  return (<div className="center-page">
    <form className="card form-card" onSubmit={submit} noValidate>
      <h1>Daftar sebagai ejen</h1>
      <p className="muted" style={{ marginTop: 6 }}>Isi maklumat, pilih pelan, dan bayar yuran langganan.</p>
      <Field id="r-name" label="Nama penuh" autoComplete="name" value={v.name} onChange={set('name')} error={err.name} />
      <Field id="r-phone" label="No. telefon (WhatsApp)" inputMode="tel" placeholder="0123456789" value={v.phone} onChange={set('phone')} error={err.phone} />
      <Field id="r-email" label="E-mel" type="email" autoComplete="email" value={v.email} onChange={set('email')} error={err.email} />
      <Field id="r-pass" label="Kata laluan" type="password" autoComplete="new-password" help="Sekurang-kurangnya 6 aksara." value={v.pass} onChange={set('pass')} error={err.pass} />
      <div className="field"><label>Pelan langganan</label>
        {[['bulanan', 'Bulanan', 'Diperbaharui setiap bulan'], ['tahunan', 'Tahunan', 'Jimat berbanding bulanan']].map(([k, l, d]) => (
          <label className="plan" key={k}><input type="radio" name="plan" value={k} checked={v.plan === k} onChange={set('plan')} />
            <span>{l}<br /><span className="small muted">{d}</span></span><span className="p-price">{rm(f[k])}</span></label>))}
      </div>
      <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 20 }}>Teruskan ke pembayaran</button>
      <p className="small muted" style={{ marginTop: 14, textAlign: 'center' }}>Sudah ada akaun? <a href="#/login">Log masuk</a></p>
    </form>
    {step === 'pay' && <Payment title={`Yuran ejen (${v.plan})`} amount={f[v.plan]} onPaid={paid} onCancel={() => setStep('form')} />}
    {step === 'done' && <Modal onClose={() => go('#/ejen')}>
      <h2 style={{ fontSize: 20 }}>Selamat datang, ejen!</h2>
      <p className="muted" style={{ marginTop: 8 }}>Simpan ID ejen anda. Anda guna ID ini atau e-mel untuk log masuk.</p>
      <div className="code-box"><div className="small" style={{ color: '#aab1bd' }}>ID ejen</div><div className="code mono" id="agent-id">{newId}</div></div>
      <button className="btn btn-primary btn-block" onClick={() => go('#/ejen')}>Ke dashboard</button>
    </Modal>}
  </div>)
}
