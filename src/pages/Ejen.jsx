import { useState } from 'react'
import { useDb, agentById, appById, setPrice, renew } from '../db.js'
import { rm, sellPrice, agentActive, promoText } from '../logic.js'
import { AppIcon, DashShell, Payment, copy, toast, shareLink, fmtDate, NotFound } from '../ui.jsx'

const TABS = [['apps', 'Aplikasi & harga'], ['jualan', 'Jualan saya'], ['promosi', 'Promosi'], ['akaun', 'Akaun & langganan']]
const wa = t => `https://wa.me/?text=${encodeURIComponent(t)}`

export default function Ejen({ tab, id }) {
  const db = useDb()
  const a = agentById(id)
  const [renewPlan, setRenewPlan] = useState(null)
  if (!a) return <NotFound title="Akaun tidak dijumpai" text="Sila log keluar dan log masuk semula." />

  const orders = db.orders.filter(o => o.agentId === a.id).sort((x, y) => y.date.localeCompare(x.date))
  const month = new Date().toISOString().slice(0, 7)
  const mOrders = orders.filter(o => o.date.startsWith(month))
  const sum = os => os.reduce((s, o) => s + o.profit, 0)
  const active = agentActive(a)
  const apps = db.apps.filter(x => x.active)
  const warn = !active && <div className="alert alert-warn">Langganan anda telah tamat. Pembeli melalui pautan anda tidak dikira sebagai jualan anda sehingga anda memperbaharui langganan. <a href="#/ejen/akaun">Perbaharui</a></div>

  const changePrice = (x, val) => {
    const v = setPrice(a.id, x.id, val)
    toast(v > Number(val) ? 'Harga tidak boleh kurang dari harga ejen' : 'Harga disimpan')
  }

  let body
  if (tab === 'jualan') body = (<>
    <h1>Jualan saya</h1><p className="muted" style={{ marginTop: 4 }}>Setiap pembelian melalui pautan anda, berserta kod yang dijana.</p>
    <div className="table-card" style={{ marginTop: 20 }}>{orders.length ? (
      <table className="mtable"><thead><tr><th>Tarikh</th><th>Pembeli</th><th>Aplikasi</th><th>Kod</th><th className="num">Harga</th><th className="num">Untung</th></tr></thead><tbody>
        {orders.map(o => <tr key={o.id}><td data-l="Tarikh">{fmtDate(o.date)}</td><td data-l="Pembeli">{o.buyerName}<div className="small muted">{o.buyerPhone}</div></td><td data-l="Aplikasi">{appById(o.appId)?.name || o.appId}</td><td data-l="Kod" className="mono small">{o.code}</td><td className="num" data-l="Harga">{rm(o.price)}</td><td className="num profit" data-l="Untung">{rm(o.profit)}</td></tr>)}
      </tbody></table>
    ) : <div className="empty">Belum ada jualan. Kongsi pautan promosi anda untuk mula.<div style={{ marginTop: 12 }}><a className="btn btn-primary" href="#/ejen/promosi">Ke promosi</a></div></div>}</div>
  </>)
  else if (tab === 'promosi') {
    const store = shareLink(a.id)
    body = (<>
      <h1>Promosi</h1><p className="muted" style={{ marginTop: 4 }}>Kongsi kedai anda (semua app) atau pautan app tertentu.</p>{warn}
      <div className="card" style={{ marginTop: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600 }}>Pautan kedai anda</h3>
        <p className="small muted" style={{ margin: '4px 0 12px' }}>Pembeli nampak semua app dengan harga jualan anda.</p>
        <div className="linkbox"><span className="mono">{store}</span><button className="btn btn-secondary btn-sm" onClick={() => copy(store)}>Salin</button></div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <a className="btn btn-primary btn-sm" target="_blank" rel="noopener" href={wa('Aplikasi untuk guru, siap kod pendaftaran segera: ' + store)}>Kongsi di WhatsApp</a>
          <a className="btn btn-secondary btn-sm" target="_blank" rel="noopener" href={`https://t.me/share/url?url=${encodeURIComponent(store)}`}>Telegram</a>
          <a className="btn btn-secondary btn-sm" target="_blank" rel="noopener" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(store)}`}>Facebook</a>
        </div>
      </div>
      {apps.map(x => {
        const sp = sellPrice(a, x), t = promoText(x, sp, shareLink(a.id, x.id))
        return <div className="card" style={{ marginTop: 12 }} key={x.id}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><AppIcon app={x} /><div><h3 style={{ fontSize: 16, fontWeight: 600 }}>{x.name}</h3><span className="small muted">Harga jualan anda {rm(sp)}</span></div></div>
          <p className="small muted" style={{ marginTop: 12 }}>Ayat promosi siap salin:</p>
          <div className="linkbox" style={{ alignItems: 'flex-start' }}><span style={{ whiteSpace: 'pre-wrap' }}>{t}</span></div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}><button className="btn btn-secondary btn-sm" onClick={() => copy(t)}>Salin ayat</button><a className="btn btn-primary btn-sm" target="_blank" rel="noopener" href={wa(t)}>WhatsApp</a></div>
        </div>
      })}
    </>)
  }
  else if (tab === 'akaun') {
    const f = db.settings.fees
    body = (<>
      <h1>Akaun & langganan</h1>
      <div className="card" style={{ marginTop: 20, maxWidth: 560 }}>
        <table><tbody>
          <tr><td className="muted">ID ejen</td><td className="mono">{a.id}</td></tr>
          <tr><td className="muted">Nama</td><td>{a.name}</td></tr>
          <tr><td className="muted">E-mel</td><td>{a.email}</td></tr>
          <tr><td className="muted">Telefon</td><td>{a.phone}</td></tr>
          <tr><td className="muted">Pelan</td><td style={{ textTransform: 'capitalize' }}>{a.plan}</td></tr>
          <tr><td className="muted">Status</td><td>{active ? <span className="pill pill-ok">Aktif</span> : <span className="pill pill-warn">Tamat</span>}</td></tr>
          <tr><td className="muted">Tamat pada</td><td>{fmtDate(a.expires)}</td></tr>
        </tbody></table>
        <div style={{ display: 'flex', gap: 8, marginTop: 18, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => setRenewPlan('bulanan')}>Perbaharui sebulan ({rm(f.bulanan)})</button>
          <button className="btn btn-secondary" onClick={() => setRenewPlan('tahunan')}>Perbaharui setahun ({rm(f.tahunan)})</button>
        </div>
      </div>
      {renewPlan && <Payment title={`Perbaharui langganan (${renewPlan})`} amount={f[renewPlan]} onCancel={() => setRenewPlan(null)}
        onPaid={() => { renew(a.id, renewPlan); setRenewPlan(null); toast('Langganan diperbaharui') }} />}
    </>)
  }
  else body = (<>
    <h1>Aplikasi & harga</h1><p className="muted" style={{ marginTop: 4 }}>Tetapkan harga jualan anda (tidak boleh kurang dari harga ejen), kemudian kongsi pautan.</p>{warn}
    <div className="stats">
      <div className="stat"><div className="small muted">Jualan bulan ini</div><div className="v">{mOrders.length}</div></div>
      <div className="stat"><div className="small muted">Untung bulan ini</div><div className="v">{rm(sum(mOrders))}</div></div>
      <div className="stat"><div className="small muted">Jumlah jualan</div><div className="v">{orders.length}</div></div>
      <div className="stat"><div className="small muted">Jumlah untung</div><div className="v" id="total-profit">{rm(sum(orders))}</div></div>
    </div>
    <div className="table-card"><table className="mtable"><thead><tr><th>Aplikasi</th><th className="num">Harga ejen</th><th className="num">Harga cadangan</th><th className="num">Harga jualan anda</th><th className="num">Untung</th><th></th></tr></thead><tbody>
      {apps.map(x => {
        const sp = sellPrice(a, x)
        return <tr key={x.id}>
          <td data-l="Aplikasi"><div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><AppIcon app={x} size={32} /><b style={{ fontWeight: 500 }}>{x.name}</b></div></td>
          <td className="num" data-l="Harga ejen">{rm(x.agentPrice)}</td>
          <td className="num" data-l="Harga cadangan">{rm(x.retailPrice)}</td>
          <td className="num" data-l="Harga jualan anda"><input key={sp} className="inline-input" type="number" min={x.agentPrice} step="1" defaultValue={sp} data-price={x.id} aria-label={`Harga jualan ${x.name}`} onBlur={e => Number(e.target.value) !== sp && changePrice(x, e.target.value)} onKeyDown={e => e.key === 'Enter' && e.target.blur()} /></td>
          <td className="num profit" data-l="Untung">{rm(sp - x.agentPrice)}</td>
          <td className="actions"><button className="btn btn-secondary btn-sm" onClick={() => copy(shareLink(a.id, x.id))}>Salin pautan</button><a className="btn btn-primary btn-sm" target="_blank" rel="noopener" href={wa(promoText(x, sp, shareLink(a.id, x.id)))}>WhatsApp</a></td>
        </tr>
      })}
    </tbody></table></div>
  </>)

  return <DashShell base="ejen" tab={tab} items={TABS} who={a.name} sub={a.id}>{body}</DashShell>
}
