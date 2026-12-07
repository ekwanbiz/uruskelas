// Logik tulen (tiada DOM, tiada localStorage) supaya boleh diuji dengan `node --test`.

export const DATA_VERSION = 1
export const COLORS = ['#586BEE', '#1f8a5b', '#c2410c', '#7c3aed', '#0e7490', '#b45309']
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // tiada 0/O/1/I supaya kod tidak mengelirukan

export const rm = n => 'RM' + Number(n).toFixed(2)

export function seed() {
  return {
    version: DATA_VERSION,
    settings: { adminPass: 'admin123', fees: { bulanan: 20, tahunan: 150 } },
    apps: [
      { id: 'edutrack', name: 'EduTrack', prefix: 'EDU', desc: 'Rekod kehadiran, markah dan perkembangan murid dalam satu tempat.', features: ['Kehadiran harian', 'Rekod markah & PBD', 'Laporan ringkas untuk ibu bapa'], agentPrice: 25, retailPrice: 39, color: COLORS[0], active: true },
      { id: 'banksoalan', name: 'Bank Soalan Matematik', prefix: 'BSM', desc: 'Bank soalan Matematik T1–T3 format UASA, siap dengan jawapan.', features: ['Soalan ikut topik', 'Format UASA', 'Cetak lembaran kerja'], agentPrice: 15, retailPrice: 25, color: COLORS[1], active: true },
      { id: 'terokamath', name: 'TerokaMath', prefix: 'TRM', desc: 'Pembelajaran Matematik interaktif untuk murid ikut bab KSSM.', features: ['Aktiviti interaktif', 'Ikut bab KSSM', 'Sesuai untuk kelas & rumah'], agentPrice: 20, retailPrice: 35, color: COLORS[3], active: true },
    ],
    agents: [], orders: [], codes: [],
  }
}

// Data lama (tiada nombor versi) dinaik taraf ke versi semasa.
export function migrate(data) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.apps)) return seed()
  const d = { agents: [], orders: [], codes: [], ...data }
  d.settings = { adminPass: 'admin123', fees: { bulanan: 20, tahunan: 150 }, ...(data.settings || {}) }
  d.agents = d.agents.map(a => ({ prices: {}, ...a }))
  d.version = DATA_VERSION
  return d
}

export function randStr(n, rng = Math.random) {
  let s = ''
  for (let i = 0; i < n; i++) s += CHARS[Math.floor(rng() * CHARS.length)]
  return s
}

export function genCode(app, existing = [], rng) {
  const used = new Set(existing.map(c => c.code))
  let code
  do code = `${app.prefix}-${randStr(4, rng)}-${randStr(4, rng)}-${randStr(4, rng)}`
  while (used.has(code))
  return code
}

export function genAgentId(agents = [], rng = Math.random) {
  if (agents.length >= 9000) throw new Error('ID ejen sudah penuh')
  let id
  do id = 'EJ' + (1000 + Math.floor(rng() * 9000))
  while (agents.some(a => a.id === id))
  return id
}

export const validPhone = p => /^0\d{8,10}$/.test(String(p).replace(/[\s-]/g, ''))
export const cleanPhone = p => String(p).replace(/[\s-]/g, '')
export const validEmail = e => /^\S+@\S+\.\S+$/.test(String(e).trim())

// Tambah tempoh langganan dari tarikh tamat semasa (jika masih aktif) atau dari sekarang.
export function addPeriod(fromIso, plan, now = new Date()) {
  const d = new Date(Math.max(now.getTime(), fromIso ? new Date(fromIso).getTime() : 0))
  if (plan === 'tahunan') d.setFullYear(d.getFullYear() + 1)
  else d.setMonth(d.getMonth() + 1)
  return d.toISOString()
}

export const agentActive = (a, now = new Date()) => !!a && a.status === 'aktif' && new Date(a.expires) > now

// Harga jualan ejen: harga sendiri jika sah (>= harga ejen), jika tidak harga cadangan.
export function sellPrice(agent, app) {
  const p = agent?.prices?.[app.id]
  return p && p >= app.agentPrice ? p : app.retailPrice
}

export const profitFor = (price, app, hasAgent) => (hasAgent ? price - app.agentPrice : 0)

export const promoText = (app, price, link) =>
  `${app.name}\n${app.desc}\n\nHarga: ${rm(price)} sahaja. Kod pendaftaran terus dihantar selepas bayaran.\n\nBeli di sini: ${link}`

export function toCsv(orders, apps) {
  const name = id => apps.find(a => a.id === id)?.name || id
  const rows = [['Tarikh', 'Aplikasi', 'Pembeli', 'E-mel', 'Telefon', 'Ejen', 'Kod', 'Harga', 'Untung ejen']]
    .concat(orders.map(o => [o.date, name(o.appId), o.buyerName, o.buyerEmail, o.buyerPhone, o.agentId || '', o.code, o.price, o.profit]))
  return rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
}

export function slugify(name, apps) {
  const base = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '') || 'app'
  let id = base, i = 2
  while (apps.some(a => a.id === id)) id = base + i++
  return id
}
