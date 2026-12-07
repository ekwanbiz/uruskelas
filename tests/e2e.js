// Ujian hujung-ke-hujung: `npm install` sekali, kemudian `npm test`.
// Aliran: daftar ejen -> tetap harga -> pembeli beli melalui pautan -> kod keluar -> jualan masuk rekod ejen & admin.
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import assert from 'node:assert/strict'

const ROOT = new URL('..', import.meta.url).pathname
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' }
const server = createServer(async (req, res) => {
  const path = join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'))
  try { res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'text/plain' }); res.end(await readFile(path)) }
  catch { res.writeHead(404); res.end() }
}).listen(4179)
const URL_ = 'http://localhost:4179/'

const browser = await chromium.launch()
const errors = []
let passed = 0
const step = async (name, fn) => { await fn(); passed++; console.log('  ✓', name) }

try {
  for (const viewport of [{ width: 1280, height: 850 }, { width: 375, height: 812 }]) {
    console.log(`Saiz ${viewport.width}x${viewport.height}`)
    const ctx = await browser.newContext({ viewport, serviceWorkers: 'block' })
    await ctx.route('https://fonts.**', r => r.abort()) // ujian tidak bergantung pada internet
    const p = await ctx.newPage()
    p.on('pageerror', e => errors.push(e.message))
    await p.clock.setFixedTime(new Date('2026-12-07T09:00:00+08:00'))
    let agentId

    await step('laman utama dibuka dengan senarai app', async () => {
      await p.goto(URL_ + '#/')
      assert.equal(await p.locator('#apps .app-row').count(), 3)
    })
    await step('borang daftar tolak input salah', async () => {
      await p.goto(URL_ + '#/daftar')
      await p.click('#regf button.btn-primary')
      assert.equal(await p.locator('.field.invalid').count(), 4)
    })
    await step('daftar ejen dan dapat ID', async () => {
      await p.fill('#r-name', 'Ejen Ujian'); await p.fill('#r-phone', '0123456789')
      await p.fill('#r-email', 'ejen@contoh.test'); await p.fill('#r-pass', 'rahsia1')
      await p.click('#regf button.btn-primary'); await p.click('#paybtn')
      agentId = (await p.textContent('.code-box .code', { timeout: 3000 })).trim()
      assert.match(agentId, /^EJ\d{4}$/)
      await p.click('[data-close]')
    })
    await step('ejen tetapkan harga jualan RM45', async () => {
      await p.fill('[data-price="edutrack"]', '45'); await p.dispatchEvent('[data-price="edutrack"]', 'change')
      assert.equal(await p.locator('[data-price="edutrack"]').inputValue(), '45')
    })
    await step('harga bawah harga ejen ditolak', async () => {
      await p.fill('[data-price="banksoalan"]', '5'); await p.dispatchEvent('[data-price="banksoalan"]', 'change')
      assert.equal(await p.locator('[data-price="banksoalan"]').inputValue(), '15')
    })
    await step('pembeli beli melalui pautan ejen dan dapat kod', async () => {
      await p.goto(`${URL_}#/beli/edutrack?ref=${agentId}`)
      assert.ok((await p.textContent('.total')).includes('RM45.00'))
      await p.fill('#b-name', 'Pembeli Ujian'); await p.fill('#b-email', 'beli@contoh.test'); await p.fill('#b-phone', '0198887777')
      await p.click('#bf button.btn-primary'); await p.click('#paybtn')
      assert.match(await p.textContent('.code-box .code', { timeout: 3000 }), /^EDU-\w{4}-\w{4}-\w{4}$/)
    })
    await step('jualan & untung RM20 masuk rekod ejen selepas muat semula', async () => {
      await p.goto(URL_ + '#/ejen/jualan'); await p.reload()
      assert.equal(await p.locator('tbody tr').count(), 1)
      assert.ok((await p.textContent('tbody tr .profit')).includes('RM20.00'))
    })
    await step('admin nampak ejen dan jualan', async () => {
      await p.getByText('Log keluar').click()
      await p.goto(URL_ + '#/admin'); await p.fill('#a-pass', 'admin123'); await p.click('#af button')
      await p.goto(URL_ + '#/admin/jualan')
      assert.equal(await p.locator('tbody tr').count(), 1)
    })
    await step('admin gantung ejen, ejen tidak boleh log masuk', async () => {
      await p.goto(URL_ + '#/admin/ejen'); await p.getByRole('button', { name: 'Gantung' }).click()
      await p.getByText('Log keluar').click()
      await p.goto(URL_ + '#/login'); await p.fill('#l-id', agentId); await p.fill('#l-pass', 'rahsia1'); await p.click('#lf button')
      assert.ok((await p.textContent('.alert-err')).includes('digantung'))
    })
    await ctx.close()
  }
  assert.deepEqual(errors, [], 'Ralat JavaScript: ' + errors.join('; '))
  console.log(`\nUjian: ${passed} lulus, 0 gagal`)
} catch (e) {
  console.error('\nUJIAN GAGAL:', e.message); process.exitCode = 1
} finally {
  await browser.close(); server.close()
}
