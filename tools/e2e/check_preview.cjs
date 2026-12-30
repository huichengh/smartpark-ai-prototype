// 需 Playwright 和 Chromium。可从项目根目录执行 node tools/e2e/check_preview.cjs
const { chromium } = require('playwright')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
const { version } = require('../../frontend/package.json')

async function main() {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 832 } })
    page.setDefaultTimeout(8500)
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('request', r => { if (r.url().startsWith('http')) errors.push('external request') })
    const file = path.resolve(__dirname, '../../.workbuddy/ParkOS-v' + version + '.html')
    await page.goto(pathToFileURL(file).href)
    const choose = page.getByLabel('切换预览页面')
    await choose.waitFor()
    const paths = await choose.locator('option').evaluateAll(list => list.map(o => o.value))
    assert.equal(new Set(paths).size, 23)
    for (const key of paths) {
      await choose.selectOption(key)
      await page.waitForTimeout(490)
      const main = page.locator('main')
      const text = await main.innerText()
      const issues = await main.evaluate(m => [m.scrollWidth - m.clientWidth, !!document.querySelector('.demo-note')])
      if (key !== '/login') assert.equal(await page.locator('nav a:visible').count(), 21)
      if (issues[0] || issues[1] || /数据加载失败|需要本地服务|没有访问权限|出错了|NaN|undefined/.test(text) || text.length < 60) {
        errors.push({ key, issues, sample: text.slice(0, 85) })
      }
      console.log(key, text.length)
    }
    await choose.selectOption('/operating')
    const metric = page.locator('.metric-value').first()
    const all = await metric.innerText()
    await page.getByRole('button', { name: '全部园区', exact: true }).click()
    await page.locator('header button').filter({ has: page.locator('span.font-num') }).first().click()
    await page.waitForTimeout(400)
    assert.notEqual(await metric.innerText(), all)
    assert.equal(await page.locator('.demo-note').count(), 0)
    await page.setViewportSize({width: 375, height: 812})
    await page.getByRole('button', {name: '打开导航'}).click()
    assert.equal(await page.locator('nav a:visible').count(), 21)
    assert.deepEqual(errors, [])
    console.log('PASS 23 pages, 21 menus, park switching and zero external requests')
  } finally {
    await browser.close()
  }
}

main().catch(e => { console.error(e); process.exitCode = 1 })
