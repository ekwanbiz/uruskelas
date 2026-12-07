// Semua bacaan dan tulisan data di sini. Fasa demo: localStorage.
// shortcut: data hanya dalam satu pelayar, tiada keselamatan sebenar. Tukar ke Supabase sebelum dilancarkan.
import { useSyncExternalStore } from 'react'
import * as L from './logic.js'

const KEY = 'uk_portal_v1'
const SKEY = 'uk_sess'
let db = load()
let session = readSession()
const listeners = new Set()

function load() {
  try { return L.migrate(JSON.parse(localStorage.getItem(KEY))) } catch { return L.seed() }
}
function readSession() {
  try { return JSON.parse(sessionStorage.getItem(SKEY)) } catch { return null }
}
function commit() {
  db = { ...db }
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* storan penuh/tiada: kekal dalam memori */ }
  listeners.forEach(f => f())
}
const subscribe = f => (listeners.add(f), () => listeners.delete(f))
export const useDb = () => useSyncExternalStore(subscribe, () => db)
export const useSession = () => useSyncExternalStore(subscribe, () => session)

export function setSession(s) {
  session = s
  try { s ? sessionStorage.setItem(SKEY, JSON.stringify(s)) : sessionStorage.removeItem(SKEY) } catch {}
  listeners.forEach(f => f())
}

export const appById = id => db.apps.find(a => a.id === id)
export const agentById = id => db.agents.find(a => a.id === id)

export function registerAgent({ name, phone, email, pass, plan }) {
  const id = L.genAgentId(db.agents)
  db.agents = [...db.agents, {
    id, name: name.trim(), phone: L.cleanPhone(phone), email: email.trim().toLowerCase(), pass, plan,
    status: 'aktif', joined: new Date().toISOString(), expires: L.addPeriod(null, plan), prices: {},
  }]
  commit()
  return id
}
export const emailTaken = email => db.agents.some(a => a.email === email.trim().toLowerCase())

// Pulangkan {agent} atau {error}
export function login(idOrEmail, pass) {
  const v = idOrEmail.trim()
  const a = db.agents.find(x => x.id.toUpperCase() === v.toUpperCase() || x.email === v.toLowerCase())
  if (!a || a.pass !== pass) return { error: 'ID/e-mel atau kata laluan salah.' }
  if (a.status === 'digantung') return { error: 'Akaun ini digantung. Hubungi admin.' }
  return { agent: a }
}

function updateAgent(id, patch) {
  db.agents = db.agents.map(a => (a.id === id ? { ...a, ...patch } : a))
  commit()
}
export function setPrice(agentId, appId, price) {
  const a = agentById(agentId), app = appById(appId)
  const v = Math.max(app.agentPrice, Math.round(Number(price)) || 0)
  updateAgent(agentId, { prices: { ...a.prices, [appId]: v } })
  return v
}
export function renew(agentId, plan) {
  const a = agentById(agentId)
  updateAgent(agentId, { plan, status: 'aktif', expires: L.addPeriod(a.expires, plan) })
}
export const toggleSuspend = id =>
  updateAgent(id, { status: agentById(id).status === 'digantung' ? 'aktif' : 'digantung' })

// Dipanggil selepas bayaran berjaya. Dalam versi sebenar, ini berlaku di pelayan (webhook payment gateway).
export function buy({ appId, ref, buyerName, buyerEmail, buyerPhone }) {
  const app = appById(appId)
  const ag = ref ? agentById(ref) : null
  const valid = L.agentActive(ag)
  const price = valid ? L.sellPrice(ag, app) : app.retailPrice
  const code = L.genCode(app, db.codes)
  const order = {
    id: 'ORD' + Date.now(), date: new Date().toISOString(), appId, agentId: valid ? ag.id : null,
    buyerName: buyerName.trim(), buyerEmail: buyerEmail.trim(), buyerPhone: L.cleanPhone(buyerPhone),
    price, profit: L.profitFor(price, app, valid), code,
  }
  db.orders = [...db.orders, order]
  db.codes = [...db.codes, { code, appId, orderId: order.id, used: false }]
  commit()
  return order
}

export function saveApp(app) {
  const exists = db.apps.some(a => a.id === app.id)
  if (exists) db.apps = db.apps.map(a => (a.id === app.id ? app : a))
  else db.apps = [...db.apps, { ...app, id: L.slugify(app.name, db.apps), color: L.COLORS[db.apps.length % L.COLORS.length] }]
  commit()
}
export function setFees(fees) { db.settings = { ...db.settings, fees }; commit() }
export const checkAdmin = pass => pass === db.settings.adminPass
export function resetDemo() { db = L.seed(); commit() }
