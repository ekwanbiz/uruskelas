import { useDb, agentById } from '../db.js'
import { rm, sellPrice, agentActive } from '../logic.js'
import { AppIcon, NotFound } from '../ui.jsx'

export default function Kedai({ agentId }) {
  const db = useDb()
  const a = agentById(agentId)
  if (!a) return <NotFound title="Kedai tidak dijumpai" text="ID ejen ini tidak wujud." />
  return (<section className="block" style={{ paddingTop: 40 }}><div className="wrap">
    <p className="small muted">Kedai ejen</p>
    <h1 style={{ fontSize: 30, fontWeight: 600, marginTop: 4 }}>{a.name}</h1>
    <p className="muted" style={{ marginTop: 6 }}>Pilih aplikasi. Kod pendaftaran dijana sebaik bayaran berjaya.</p>
    {!agentActive(a) && <div className="alert alert-warn">Kedai ejen ini tidak aktif buat masa ini. Anda masih boleh membeli pada harga biasa.</div>}
    <div className="app-list" style={{ marginTop: 24 }}>{db.apps.filter(x => x.active).map(x => (
      <div className="app-row" key={x.id}><AppIcon app={x} />
        <div><h3>{x.name}</h3><p className="muted small">{x.desc}</p></div>
        <div className="price">{rm(agentActive(a) ? sellPrice(a, x) : x.retailPrice)}<small>sekali bayar</small></div>
        <a className="btn btn-primary" href={`#/beli/${x.id}?ref=${a.id}`}>Beli</a>
      </div>))}</div>
  </div></section>)
}
