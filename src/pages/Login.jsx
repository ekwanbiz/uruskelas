import { useState } from 'react'
import { login, setSession } from '../db.js'
import { Field, go } from '../ui.jsx'

export default function Login() {
  const [id, setId] = useState('')
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')
  const submit = e => {
    e.preventDefault()
    const r = login(id, pass)
    if (r.error) return setError(r.error)
    setSession({ role: 'agent', id: r.agent.id }); go('#/ejen')
  }
  return (<div className="center-page"><form className="card form-card" onSubmit={submit}>
    <h1>Log masuk ejen</h1>
    <p className="muted" style={{ marginTop: 6 }}>Guna ID ejen (contoh EJ1234) atau e-mel.</p>
    <Field id="l-id" label="ID ejen atau e-mel" autoComplete="username" required value={id} onChange={e => setId(e.target.value)} />
    <Field id="l-pass" label="Kata laluan" type="password" autoComplete="current-password" required value={pass} onChange={e => setPass(e.target.value)} />
    {error && <div className="alert alert-err">{error}</div>}
    <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 20 }}>Log masuk</button>
    <p className="small muted" style={{ marginTop: 14, textAlign: 'center' }}>Belum ejen? <a href="#/daftar">Daftar sekarang</a></p>
  </form></div>)
}
