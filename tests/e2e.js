// Ujian hujung-ke-hujung: bina dulu (npm run build), kemudian `npm run test:e2e`.
// Aliran: daftar ejen -> tetap harga -> pembeli beli melalui pautan -> kod keluar -> jualan masuk rekod ejen & admin.
import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const server = await preview({ preview: { port: 4179 } })
const URL = 'http://localhost:4179/'
const browser = await chromium.launch()
const errors = []
let passed = 0
const step = async (name, fn) => { await fn(); passed++; console.log('  ✓', name) }

try {
  for (const viewport of [{ width: 1280, height: 850 }, { width: 375, height: 812 }]) {
    console.log(`Saiz ${viewport.width}x${viewport.height}`)
    const ctx = await browser.newContext({ viewport, serviceWorkers: 'block' })
    const p = await ctx.newPage()
    p.on('pageerror', e => errors.push(e.message))
    await p.clock.setFixedTime(new Date('2026-12-07T09:00:00+08:00'))
    let agentId

    await step('laman utama dibuka dengan senarai app', async () => {
      await p.goto(URL + '#/')
      assert.equal(await p.locator('#apps .app-row').count(), 3)
    })
    await step('borang daftar tolak input salah', async () => {
      await p.goto(URL + '#/daftar')
      await p.click('form button.btn-primary')
      assert.equal(await p.locator('.field.invalid').count(), 4)
    })
    await step('daftar ejen dan dapat ID', async () => {
      await p.fill('#r-name', 'Ejen Ujian'); await p.fill('#r-phone', '0123456789')
      await p.fill('#r-email', 'ejen@contoh.test'); await p.fill('#r-pass', 'rahsia1')
      await p.click('form button.btn-primary'); await p.click('#paybtn')
      agentId = (await p.textContent('#agent-id', { timeout: 3000 })).trim()
      assert.match(agentId, /^EJ\d{4}$/)
      await p.click('.modal .btn-primary')
    })
    await step('ejen tetapkan harga jualan RM45', async () => {
      const inp = p.locator('[data-price="edutrack"]')
      await inp.fill('45'); await inp.press('Enter')
      await p.waitForTimeout(100)
      assert.equal(await p.locator('[data-price="edutrack"]').inputValue(), '45')
    })
    await step('harga bawah harga ejen ditolak', async () => {
      const inp = p.locator('[data-price="banksoalan"]')
      await inp.fill('5'); await inp.press('Enter')
      await p.waitForTimeout(100)
      assert.equal(await p.locator('[data-price="banksoalan"]').inputValue(), '15')
    })
    await step('pembeli beli melalui pautan ejen dan dapat kod', async () => {
      await p.goto(`${URL}#/beli/edutrack?ref=${agentId}`)
      assert.ok((await p.textContent('.total')).includes('RM45.00'))
      await p.fill('#b-name', 'Pembeli Ujian'); await p.fill('#b-email', 'beli@contoh.test'); await p.fill('#b-phone', '0198887777')
      await p.click('form button.btn-primary'); await p.click('#paybtn')
      assert.match(await p.textContent('#reg-code', { timeout: 3000 }), /^EDU-\w{4}-\w{4}-\w{4}$/)
    })
    await step('jualan & untung RM20 masuk rekod ejen selepas muat semula', async () => {
      await p.goto(URL + '#/ejen/jualan'); await p.reload()
      assert.equal(await p.locator('tbody tr').count(), 1)
      assert.ok((await p.textContent('tbody tr .profit')).includes('RM20.00'))
    })
    await step('admin nampak ejen dan jualan', async () => {
      await p.goto(URL + '#/'); await p.getByText('Log keluar').click()
      await p.goto(URL + '#/admin'); await p.fill('#a-pass', 'admin123'); await p.click('form button.btn-primary')
      await p.goto(URL + '#/admin/jualan')
      assert.equal(await p.locator('tbody tr').count(), 1)
    })
    await step('admin gantung ejen, ejen tidak boleh log masuk', async () => {
      await p.goto(URL + '#/admin/ejen'); await p.getByRole('button', { name: 'Gantung' }).click()
      await p.getByText('Log keluar').click()
      await p.goto(URL + '#/login'); await p.fill('#l-id', agentId); await p.fill('#l-pass', 'rahsia1'); await p.click('form button.btn-primary')
      assert.ok((await p.textContent('.alert-err')).includes('digantung'))
    })
    await ctx.close()
  }
  assert.deepEqual(errors, [], 'Ralat JavaScript: ' + errors.join('; '))
  console.log(`\nE2E: ${passed} lulus, 0 gagal`)
} catch (e) {
  console.error('\nE2E GAGAL:', e.message); process.exitCode = 1
} finally {
  await browser.close(); server.httpServer.close()
}
