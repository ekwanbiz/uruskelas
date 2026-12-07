import { useEffect } from 'react'
import { useDb } from '../db.js'
import { rm } from '../logic.js'
import { AppIcon } from '../ui.jsx'

export default function Home({ scrollToApps }) {
  const db = useDb()
  const apps = db.apps.filter(a => a.active)
  const best = apps.reduce((m, a) => Math.max(m, a.retailPrice - a.agentPrice), 0)
  const ex = apps[0]
  useEffect(() => { if (scrollToApps) document.getElementById('apps')?.scrollIntoView() }, [scrollToApps])
  return (<>
    <header className="hero"><div className="wrap hero-grid">
      <div>
        <span className="eyebrow">Program ejen aplikasi guru</span>
        <h1>Jual app pengurusan kelas. Kod pendaftaran dijana secara automatik.</h1>
        <p className="lead">Langgan sebagai ejen, kongsi pautan promosi anda, dan setiap pembelian terus menghasilkan kod untuk pembeli. Anda simpan beza harga ejen dan harga jualan.</p>
        <div className="hero-actions">
          <a className="btn btn-primary btn-lg" href="#/daftar">Daftar sebagai ejen</a>
          <a className="btn btn-light btn-lg" href="#/login">Saya sudah ejen</a>
        </div>
      </div>
      {ex && <div className="hero-card" aria-label="Contoh pengiraan untung">
        <div className="small" style={{ color: '#aab1bd', marginBottom: 6 }}>Contoh satu jualan</div>
        <div className="row"><span className="k">App</span><span>{ex.name}</span></div>
        <div className="row"><span className="k">Harga cadangan jualan</span><span>{rm(ex.retailPrice)}</span></div>
        <div className="row"><span className="k">Harga ejen</span><span>{rm(ex.agentPrice)}</span></div>
        <div className="row"><span className="k">Untung anda</span><span className="big">{rm(ex.retailPrice - ex.agentPrice)}</span></div>
      </div>}
    </div></header>

    <section className="block"><div className="wrap">
      <div className="section-head"><h2>Cara ia berfungsi</h2></div>
      <div className="steps">
        <div className="step"><div className="n">Langkah 1</div><h3>Langgan jadi ejen</h3><p className="muted">Pilih pelan bulanan atau tahunan. Anda terima ID ejen sendiri untuk log masuk.</p></div>
        <div className="step"><div className="n">Langkah 2</div><h3>Kongsi pautan</h3><p className="muted">Setiap app ada pautan promosi bertanda ID anda. Kongsi di WhatsApp, Telegram atau media sosial.</p></div>
        <div className="step"><div className="n">Langkah 3</div><h3>Pembeli dapat kod</h3><p className="muted">Pembeli tekan Beli dan bayar. Kod pendaftaran dijana serta-merta, dan jualan direkod untuk anda.</p></div>
      </div>
    </div></section>

    <section className="block" id="apps" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="section-head"><div><h2>Aplikasi yang dijual</h2><p className="muted" style={{ marginTop: 6 }}>{apps.length} aplikasi. Untung ejen sehingga {rm(best)} setiap jualan.</p></div></div>
      <div className="app-list">{apps.map(a => (
        <div className="app-row" key={a.id}><AppIcon app={a} />
          <div><h3>{a.name}</h3><p className="muted small">{a.desc}</p></div>
          <div className="price">{rm(a.retailPrice)}<small>sekali bayar</small></div>
          <a className="btn btn-secondary" href={`#/beli/${a.id}`}>Beli</a>
        </div>))}</div>
    </div></section>
    <footer><div className="wrap" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><span>Portal Ejen Urus Kelas</span><a href="#/admin">Log masuk admin</a></div></footer>
  </>)
}
