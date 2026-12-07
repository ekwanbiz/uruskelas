// Ujian unit logik portal (node --test). Tiada data sebenar digunakan.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as L from '../src/logic.js'

// Penjana rawak berbenih tetap supaya ujian stabil
const seeded = (s = 1) => () => (s = (s * 16807) % 2147483647) / 2147483647
const app = { id: 'edutrack', prefix: 'EDU', agentPrice: 25, retailPrice: 39, name: 'EduTrack', desc: 'x' }

test('kod pendaftaran ikut format PREFIX-XXXX-XXXX-XXXX', () => {
  assert.match(L.genCode(app, [], seeded()), /^EDU-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/)
})
test('kod pendaftaran tidak berulang walaupun rawak sama', () => {
  const first = L.genCode(app, [], seeded(7))
  const second = L.genCode(app, [{ code: first }], seeded(7))
  assert.notEqual(first, second)
})
test('1000 kod semuanya unik', () => {
  const codes = []
  for (let i = 0; i < 1000; i++) codes.push({ code: L.genCode(app, codes) })
  assert.equal(new Set(codes.map(c => c.code)).size, 1000)
})
test('ID ejen unik dan format EJxxxx', () => {
  const agents = [{ id: 'EJ1000' }]
  const id = L.genAgentId(agents, seeded(3))
  assert.match(id, /^EJ\d{4}$/)
  assert.notEqual(id, 'EJ1000')
})
test('harga jualan: guna harga ejen sendiri jika sah, jika tidak harga cadangan', () => {
  assert.equal(L.sellPrice({ prices: { edutrack: 45 } }, app), 45)
  assert.equal(L.sellPrice({ prices: { edutrack: 10 } }, app), 39) // bawah harga ejen
  assert.equal(L.sellPrice({ prices: {} }, app), 39)
  assert.equal(L.sellPrice(null, app), 39)
})
test('untung = harga jual - harga ejen; tiada ejen = 0', () => {
  assert.equal(L.profitFor(45, app, true), 20)
  assert.equal(L.profitFor(39, app, false), 0)
})
test('status ejen aktif ikut tarikh tamat dan status', () => {
  const now = new Date('2026-06-01T00:00:00Z')
  assert.equal(L.agentActive({ status: 'aktif', expires: '2026-07-01T00:00:00Z' }, now), true)
  assert.equal(L.agentActive({ status: 'aktif', expires: '2026-05-01T00:00:00Z' }, now), false)
  assert.equal(L.agentActive({ status: 'digantung', expires: '2026-07-01T00:00:00Z' }, now), false)
  assert.equal(L.agentActive(null, now), false)
})
test('perbaharui langganan: sambung dari tarikh tamat jika masih aktif', () => {
  const now = new Date('2026-06-01T00:00:00Z')
  assert.equal(L.addPeriod('2026-06-20T00:00:00.000Z', 'bulanan', now), '2026-07-20T00:00:00.000Z')
  assert.equal(L.addPeriod('2026-01-01T00:00:00.000Z', 'bulanan', now), '2026-07-01T00:00:00.000Z') // sudah tamat: dari sekarang
  assert.equal(L.addPeriod(null, 'tahunan', now), '2027-06-01T00:00:00.000Z')
})
test('semakan telefon dan e-mel', () => {
  assert.ok(L.validPhone('012-345 6789'))
  assert.ok(!L.validPhone('12345'))
  assert.ok(L.validEmail('cikgu@sekolah.my'))
  assert.ok(!L.validEmail('cikgu@'))
})
test('migrate: data rosak/kosong jadi data asal, data lama dapat medan baharu', () => {
  assert.equal(L.migrate(null).version, L.DATA_VERSION)
  const old = { apps: [app], agents: [{ id: 'EJ1111' }] }
  const m = L.migrate(old)
  assert.deepEqual(m.agents[0].prices, {})
  assert.deepEqual(m.orders, [])
  assert.equal(m.settings.fees.bulanan, 20)
})
test('CSV: koma dan petikan dalam nama tidak merosakkan lajur', () => {
  const csv = L.toCsv([{ date: 'd', appId: 'edutrack', buyerName: 'Ali, "Bin"', buyerEmail: 'e', buyerPhone: 'p', agentId: null, code: 'C', price: 39, profit: 0 }], [app])
  assert.ok(csv.split('\n')[1].includes('"Ali, ""Bin"""'))
})
test('slugify: id app baharu tidak bertindih', () => {
  assert.equal(L.slugify('EduTrack', [app]), 'edutrack2')
})
