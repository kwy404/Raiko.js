// Renders site/og.svg to site/og.png (1200 x 630) with a local Chrome or Edge in headless mode,
// with the site fonts loaded. Run: node site/src/og-png.mjs  (after build-site.mjs)
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const svg = readFileSync(new URL('../og.svg', import.meta.url), 'utf8')
const html = `<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Azeret+Mono&family=Big+Shoulders+Display:wght@800;900&family=Josefin+Sans&display=block"><style>html,body{margin:0;width:1200px;height:630px;overflow:hidden}</style></head><body>${svg}</body></html>`
const browsers = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean)
const exe = browsers.find((b) => existsSync(b))
if (!exe) throw new Error('No Chrome or Edge found; set CHROME to its path')
const port = 9450 + Math.floor(Math.random() * 100)
const ch = spawn(exe, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'og'))}`, 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let ws
for (let i = 0; i < 80 && !ws; i++) {
  try {
    const pg = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page')
    if (pg) ws = new WebSocket(pg.webSocketDebuggerUrl)
  } catch {}
  await sleep(150)
}
if (ws.readyState !== 1) await new Promise((r) => ws.addEventListener('open', r))
let id = 0
const pend = new Map()
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id) } })
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false })
const file = join(mkdtempSync(join(tmpdir(), 'ogh')), 'og.html')
writeFileSync(file, html)
await send('Page.navigate', { url: pathToFileURL(file).href })
await sleep(4000)
const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } })
writeFileSync(new URL('../og.png', import.meta.url), Buffer.from(shot.result.data, 'base64'))
console.log('og.png ok')
ws.close()
ch.kill()
process.exit(0)
