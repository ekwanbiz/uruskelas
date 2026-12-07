import { useEffect, useState } from 'react'
import { useSession, setSession } from './db.js'
import { go, NotFound } from './ui.jsx'
import Home from './pages/Home.jsx'
import Daftar from './pages/Daftar.jsx'
import Login from './pages/Login.jsx'
import Ejen from './pages/Ejen.jsx'
import Kedai from './pages/Kedai.jsx'
import Beli from './pages/Beli.jsx'
import Admin from './pages/Admin.jsx'

function useRoute() {
  const read = () => {
    const [path, qs] = (location.hash.slice(1) || '/').split('?')
    return { parts: path.split('/').filter(Boolean), q: new URLSearchParams(qs || '') }
  }
  const [r, setR] = useState(read)
  useEffect(() => {
    const f = () => { setR(read()); scrollTo(0, 0) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return r
}

function Nav({ session }) {
  const logout = e => { e.preventDefault(); setSession(null); go('#/') }
  return (
    <nav className="nav"><div className="wrap">
      <a className="brand" href="#/"><span className="brand-mark">UK</span><span>Urus Kelas <span style={{ color: '#aab1bd', fontWeight: 400 }}>Ejen</span></span></a>
      <div className="nav-links">
        {session?.role === 'agent' ? <>
          <a href="#/ejen">Dashboard</a><a className="hide-m" href={`#/kedai/${session.id}`}>Kedai saya</a><a href="#/" onClick={logout}>Log keluar</a>
        </> : session?.role === 'admin' ? <>
          <a href="#/admin">Admin</a><a href="#/" onClick={logout}>Log keluar</a>
        </> : <>
          <a className="hide-m" href="#/aplikasi">Aplikasi</a><a href="#/login">Log masuk</a>
          <a className="btn btn-primary btn-sm" href="#/daftar" style={{ color: '#fff' }}>Jadi ejen</a>
        </>}
      </div>
    </div></nav>
  )
}

export default function App() {
  const { parts, q } = useRoute()
  const session = useSession()
  const [r, sub] = parts
  let page
  if (!r || r === 'aplikasi') page = <Home scrollToApps={r === 'aplikasi'} />
  else if (r === 'daftar') page = <Daftar />
  else if (r === 'login') page = <Login />
  else if (r === 'ejen') page = session?.role === 'agent' ? <Ejen tab={sub || 'apps'} id={session.id} /> : <Login />
  else if (r === 'kedai') page = <Kedai agentId={sub} />
  else if (r === 'beli') page = <Beli key={sub + q.get('ref')} appId={sub} refId={q.get('ref')} />
  else if (r === 'admin') page = <Admin tab={sub || 'apps'} isAdmin={session?.role === 'admin'} />
  else page = <NotFound text="Pautan ini tidak wujud." />
  return (<>
    <div className="demo-bar">Mod demo: data disimpan dalam pelayar ini sahaja dan pembayaran adalah simulasi.</div>
    <Nav session={session} />
    {page}
  </>)
}
