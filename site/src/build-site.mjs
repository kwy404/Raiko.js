// Builds the Raiko.js website from one template plus a strings file per language.
// Run: node site/src/build-site.mjs   (writes site/index.html, site/pt|es|ja/index.html, 404.html,
// sitemap.xml, robots.txt, logo.svg and og.svg; og.png comes from site/src/og-png.mjs)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { ASSET_VERSION } from './asset-version.mjs'
import { tower, gauge, seal, elevator, deck, dial, logo, logoFile } from './art.mjs'

const SITE = new URL('../', import.meta.url)
const ORIGIN = 'https://kwy404.github.io/Raiko.js/'
const VERSION = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')).version
const LASTMOD = new Date().toISOString().slice(0, 10)
const GLYPHS = JSON.parse(readFileSync(new URL('../../node_modules/glyphfox/dist/icons.json', import.meta.url), 'utf8'))

export { ORIGIN, LASTMOD, VERSION }
export const LANGS = [
  { code: 'en', html: 'en', dir: '', label: 'English', docs: 'docs/' },
  { code: 'pt', html: 'pt-BR', dir: 'pt/', label: 'Português', docs: 'docs/pt.html' },
  { code: 'es', html: 'es', dir: 'es/', label: 'Español', docs: 'docs/es.html' },
  { code: 'ja', html: 'ja', dir: 'ja/', label: '日本語', docs: 'docs/ja.html' },
]

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// glyphfox icons, inlined at build time so the page makes no icon request
export function icon(name, size = 20, cls = '') {
  const g = GLYPHS[name]
  if (!g) throw new Error(`glyphfox has no icon "${name}"`)
  return `<svg class="rk-i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${g.body}</svg>`
}

// build time highlighter for the code samples (no runtime work, no library)
const KW = /\b(import|from|export|default|const|let|await|async|return|new|function|if|else|true|false)\b/g
function hl(code) {
  let s = esc(code)
  const parts = []
  s = s.replace(/(\/\/[^\n]*)|('[^'\n]*'|`[^`]*`)/g, (m, c) => (parts.push(c ? `<span class="c">${m}</span>` : `<span class="s">${m}</span>`), String.fromCharCode(0xe000 + parts.length - 1)))
  s = s.replace(KW, '<span class="k">$1</span>').replace(/\b(\d+)\b/g, '<span class="n">$1</span>').replace(/\bt\.(\w+)/g, '<span class="t">t.$1</span>').replace(/\.(\w+)\(/g, '.<span class="f">$1</span>(')
  s = s.replace(/[\ue000-\ue0ff]/g, (ch) => parts[ch.charCodeAt(0) - 0xe000])
  return s.split('\n').map((l) => `<span class="ln">${l || ' '}</span>`).join('')
}

const CODE = [
  ['app/page.tsx', `import { db } from '../db'

export const metadata = { title: 'Shop' }
export const revalidate = 60

export default async function Page() {
  const products = await db.products.findMany()
  return (
    <main>
      <h1>Products</h1>
      <ul>{products.map((p) =>
        <li>{p.name} <b>\${p.price}</b></li>
      )}</ul>
    </main>
  )
}`],
  ['app/api/users/route.ts', `import { t } from 'raiko.js'

export const schema = {
  POST: { body: t.Object({ email: t.String({ format: 'email' }) }) },
}

export const GET = ({ query }) =>
  db.users.findMany({ take: 20 })

export const POST = ({ body, status }) =>
  status(201, db.users.create({ data: body }))`],
  ['app/chat/socket.ts', `import { t } from 'raiko.js'

export default {
  body: t.Object({ text: t.String({ maxLength: 500 }) }),
  encrypt: true,
  open: (ws) => ws.subscribe('lobby'),
  message(ws, msg) {
    ws.publish('lobby', { from: ws.id, text: msg.text })
  },
}`],
]

const PREVIEW = [
  ['localhost:3000', '<div class="rk-pv-page"><h4>Products</h4><ul><li>Raiko hoodie <b>$59</b></li><li>Bolt mug <b>$19</b></li><li>Fox stickers <b>$5</b></li></ul></div>'],
  ['POST /api/users', '<div class="rk-pv-json"><span class="ok">201 Created</span><br>{<br>&nbsp; <span class="key">"id"</span>: 7,<br>&nbsp; <span class="key">"email"</span>: "ana@raiko.dev"<br>}<br><br><span class="bad">422 Unprocessable Content</span><br>body.email: Expected a valid email</div>'],
  ['wss://localhost:3000/chat', '<div class="rk-pv-chat"><span>hi, everyone</span><span class="me">hey Ana</span><span>is this encrypted?</span><span class="me">AES-GCM, per direction</span></div>'],
]

// mini illustrations for each feature room (static, braces live inside v-pre)
const ILL = [
  `<div class="rk-ill rk-mono"><div class="on">app/</div><div>&nbsp; layout.tsx</div><div>&nbsp; page.tsx <span class="c">/</span></div><div>&nbsp; <span class="acc">blog/[slug]/</span>page.tsx <span class="c">/blog/:slug</span></div><div>&nbsp; dashboard/page.tsx <span class="c">auth = true</span></div><div>&nbsp; api/users/route.ts <span class="c">GET POST</span></div></div>`,
  `<div class="rk-ill rk-mono"><span class="k">export default async function</span> <span class="f">Page</span>() {<br>&nbsp; <span class="k">const</span> posts = <span class="k">await</span> db.posts.<span class="f">findMany</span>()<br>&nbsp; <span class="k">return</span> &lt;ul&gt;{posts.<span class="f">map</span>(p =&gt; &lt;li&gt;{p.title}&lt;/li&gt;)}&lt;/ul&gt;<br>}<span class="rk-zero">0 KB JS</span></div>`,
  `<div class="rk-ill rk-mono">api.<span class="f">get</span>('/users/<span class="rk-caret">|</span><div class="rk-ac"><div class="sel">/users/:id <em>GET</em></div><div>/users <em>GET POST</em></div><div>/users/:id/posts <em>GET</em></div></div></div>`,
  `<div class="rk-ill"><div class="rk-wire"><span class="rk-node">${icon('globe', 18)}</span><span class="rk-pipe"></span><span class="rk-node">${icon('server', 18)}</span></div><div class="rk-cipher rk-mono">0000000004 9f3ac1e27b55 d0a4c18e6f02 b9d7e3a144f0</div></div>`,
  `<div class="rk-ill"><div class="rk-otp-l">Google Authenticator</div><div class="rk-otp"><span>4</span><span>2</span><span>0</span><span class="cur">7</span><span></span><span></span></div></div>`,
  `<div class="rk-ill"><table class="rk-matrix"><thead><tr><th></th><th>list</th><th>read</th><th>edit</th><th>del</th></tr></thead><tbody><tr><td>admin</td><td class="y">yes</td><td class="y">yes</td><td class="y">yes</td><td class="y">yes</td></tr><tr><td>support</td><td class="no">no</td><td class="y">yes</td><td class="y">yes</td><td class="no">no</td></tr><tr><td>viewer</td><td class="y">yes</td><td class="y">yes</td><td class="no">no</td><td class="no">no</td></tr></tbody></table></div>`,
  `<div class="rk-ill"><div class="rk-mail"><small>To: ana@raiko.dev</small><b>Welcome, Ana</b>Your account is ready.<br><span class="rk-mail-b">Open the app</span></div></div>`,
  `<div class="rk-ill rk-mono rk-err"><span class="r">error[RK0104]</span>: param names differ<br>&nbsp; --&gt; app/blog/[slug]/page.tsx<br>&nbsp;&nbsp; |&nbsp; app/blog/<span class="r">[id]</span>/page.tsx<br>&nbsp;&nbsp; = <span class="h">help</span>: rename it to [slug]</div>`,
]
const FEAT_ICONS = ['folder', 'server', 'braces', 'lock', 'shield-check', 'users', 'mail', 'triangle-alert']
const RUNTIMES = [['Bun', 'app.listen()'], ['Node.js', '20+'], ['Deno', 'Deno.serve'], ['Workers', 'export default { fetch }'], ['Vercel', 'api/index.ts'], ['Docker', 'non root']]
const MADE = ['https://kwy404.github.io/Voodoo.js/', 'https://kwy404.github.io/monsoon/', 'https://kwy404.github.io/glyphfox/', 'https://kwy404.github.io/kastor/', 'https://kwy404.github.io/a11ymedic/', 'https://kwy404.github.io/cookieowl/', 'https://kwy404.github.io/installkite/', 'https://kwy404.github.io/edgegoat/']

// Forced dark opt out (Opera GX, Chromium auto dark): color-scheme follows data-theme with "only".
const CS_FORCE = readFileSync(new URL('./cs-force.js', import.meta.url), 'utf8').trim()
// Theme first, before paint: a stored choice wins, otherwise the OS preference. data-theme is what Monsoon reads.
const THEME_INIT = `(function(){var r=document.documentElement,s=null;try{s=localStorage.getItem('rk-theme')}catch(e){}var q=matchMedia('(prefers-color-scheme: dark)');function a(t){r.setAttribute('data-theme',t);r.style.colorScheme='only '+t}a(s==='light'||s==='dark'?s:q.matches?'dark':'light');if(!(s==='light'||s==='dark')&&q.addEventListener)q.addEventListener('change',function(e){var k=null;try{k=localStorage.getItem('rk-theme')}catch(x){}if(!k)a(e.matches?'dark':'light')})})();`
const LANG_REDIRECT = `(function(){try{var l=localStorage.getItem('rk-lang');if(!l){var n=(navigator.language||'').slice(0,2).toLowerCase();if(n==='pt'||n==='es'||n==='ja')l=n}if(l==='pt'||l==='es'||l==='ja')location.replace(l+'/'+location.hash)}catch(e){}})();`

const FONTS = 'https://fonts.googleapis.com/css2?family=Azeret+Mono:wght@400;600&family=Big+Shoulders+Display:wght@700;800;900&family=Josefin+Sans:wght@400;600;700&display=swap'
const MONSOON_CSS = 'https://cdn.jsdelivr.net/npm/monsooncss@0.2.0/dist/monsoon.min.css'
const MONSOON_JS = 'https://cdn.jsdelivr.net/npm/monsooncss@0.2.0/dist/monsoon.js'
const VOODOO = 'https://cdn.jsdelivr.net/npm/voodoojs@1.1.1/dist/voodoo.core.min.js'

export function head(L, t, { base, title, desc, canonical, alternates = true, altHref = (l) => ORIGIN + l.dir, extra = '' }) {
  const alt = alternates
    ? LANGS.map((l) => `<link rel="alternate" hreflang="${l.html}" href="${altHref(l)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${altHref(LANGS[0])}">`
    : ''
  return `<!doctype html>
<html lang="${L.html}" data-theme="dark">
<head>
<script>${CS_FORCE}</script>
<script>${THEME_INIT}</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${canonical ? `<link rel="canonical" href="${canonical}">` : '<meta name="robots" content="noindex">'}
${alt}
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f3ead6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f1424" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website"><meta property="og:site_name" content="Raiko.js"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical || ORIGIN}"><meta property="og:image" content="${ORIGIN}og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(t.meta.ogAlt)}"><meta property="og:locale" content="${L.html.replace('-', '_')}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${ORIGIN}og.png">
<link rel="icon" href="${base}logo.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="${MONSOON_CSS}" media="print" onload="this.media='all'">
<link rel="stylesheet" href="${base}site.css?v=${ASSET_VERSION}">
${extra}
</head>`
}

export function header(L, t, base, here, langHref = (l) => base + l.dir) {
  const nav = [['#start', t.nav[0]], ['#features', t.nav[1]], ['#performance', t.nav[2]], ['#compare', t.nav[3]], [base + L.docs, t.nav[4]], [base + 'video/', t.nav[5]]]
  const home = here === 'home'
  const link = ([h, label]) => `<a href="${h.startsWith('#') && !home ? base + L.dir + h : h}"${h.startsWith('#') ? ` data-floor="${h.slice(1)}"` : ''}>${esc(label)}</a>`
  const langItems = LANGS.map((l) => `<li role="none"><a role="menuitem" tabindex="-1" href="${langHref(l)}" hreflang="${l.html}" lang="${l.html}" data-lang="${l.code}"${l.code === L.code ? ' aria-current="page"' : ''}>${icon('check', 16, 'rk-tick')}<span>${l.label}</span></a></li>`).join('')
  return `<a class="rk-skip" href="#main">${esc(t.ui.skip)}</a>
<header class="rk-head">
  <div class="rk-head-in">
    <a class="rk-brand" href="${base}${L.dir}" aria-label="${esc(t.ui.home)}">${logo(30)}<span>Raiko<small>.js</small></span></a>
    <span class="rk-floor" title="${esc(t.ui.floor)}">${dial()}<span class="rk-floor-n" aria-hidden="true">L</span></span>
    <nav class="rk-nav" aria-label="Main">${nav.map(link).join('')}</nav>
    <span class="rk-sp"></span>
    <div class="rk-lang" @keydown="langKeys($event)">
      <button type="button" class="rk-ctl" id="rk-lang-btn" aria-haspopup="menu" aria-controls="rk-lang-menu" :aria-expanded="langOpen ? 'true' : 'false'" aria-expanded="false" @click="toggleLang()" aria-label="${esc(t.ui.lang)}: ${L.label}">${icon('globe', 18)}<span class="rk-ctl-t">${L.code.toUpperCase()}</span>${icon('chevron-down', 14, 'rk-chev')}</button>
      <ul class="rk-menu" id="rk-lang-menu" role="menu" aria-labelledby="rk-lang-btn" :hidden="!langOpen" hidden>${langItems}</ul>
    </div>
    <button type="button" class="rk-switch" role="switch" :aria-checked="dark ? 'true' : 'false'" aria-checked="true" @click="toggleTheme()" aria-label="${esc(t.ui.theme)}"><span class="rk-switch-track">${icon('sun', 14, 'rk-sun')}${icon('moon', 14, 'rk-moon')}<span class="rk-switch-thumb"></span></span></button>
    <a class="rk-ctl rk-gh" href="https://github.com/kwy404/Raiko.js" aria-label="${esc(t.ui.github)}">${icon('brand-github', 18)}</a>
    <a class="rk-btn rk-btn-cu rk-hide-sm" href="${base}${L.docs}">${esc(t.start)}</a>
    <button type="button" class="rk-ctl rk-burger" @click="menu = !menu" :aria-expanded="menu ? 'true' : 'false'" aria-expanded="false" aria-controls="rk-drawer" aria-label="${esc(t.ui.menu)}">${icon('menu', 20)}</button>
  </div>
  <nav class="rk-drawer" id="rk-drawer" :hidden="!menu" hidden aria-label="${esc(t.ui.menu)}" @click="menu = false">${nav.map(link).join('')}<a href="https://github.com/kwy404/Raiko.js">GitHub</a></nav>
</header>`
}

export function footer(L, t, base) {
  return `<footer class="rk-foot" v-pre>
  <div class="rk-frieze" aria-hidden="true"></div>
  <div class="rk-foot-in">
    <div class="rk-foot-brand">
      <a class="rk-brand" href="${base}${L.dir}">${logo(30)}<span>Raiko<small>.js</small></span></a>
      <p>${esc(t.foot.lic)}</p>
      <p class="rk-built">${esc(t.foot.built).replace('Monsoon', '<a href="https://github.com/kwy404/monsoon">Monsoon</a>').replace('Voodoo.js', '<a href="https://github.com/kwy404/Voodoo.js">Voodoo.js</a>').replace('glyphfox', '<a href="https://github.com/kwy404/glyphfox">glyphfox</a>')}</p>
      <p><a href="https://github.com/kwy404">Alexandre Kohler</a></p>
    </div>
    <div><h2>${esc(t.foot.res)}</h2><a href="${base}${L.docs}">${esc(t.foot.docs)}</a><a href="${base}docs/errors.html">${esc(t.foot.errors)}</a><a href="${base}${L.dir}#performance">${esc(t.foot.bench)}</a><a href="${base}video/">${esc(t.foot.video)}</a></div>
    <div><h2>${esc(t.foot.proj)}</h2><a href="https://github.com/kwy404/Raiko.js">GitHub</a><a href="https://www.npmjs.com/package/raiko.js">npm</a><a href="https://github.com/kwy404/Raiko.js/releases">${esc(t.foot.releases)}</a><a href="https://github.com/kwy404/Raiko.js/blob/main/SECURITY.md">${esc(t.foot.security)}</a></div>
    <div><h2>${esc(t.foot.more)}</h2><a href="https://kwy404.github.io/Voodoo.js/">Voodoo.js</a><a href="https://kwy404.github.io/monsoon/">Monsoon</a><a href="https://kwy404.github.io/glyphfox/">glyphfox</a><a href="https://kwy404.github.io/kastor/">Kastor</a></div>
  </div>
</footer>`
}

export const scripts = (base) => `<script src="${MONSOON_JS}" defer></script>
<script src="${VOODOO}" defer></script>
<script src="${base}site.js?v=${ASSET_VERSION}" defer></script>`

function eyebrow(n, text) {
  return `<p class="rk-eyebrow"><span class="rk-eb-n">${n}</span>${esc(text)}</p>`
}

function home(L, t) {
  const base = L.dir ? '../' : ''
  const url = ORIGIN + L.dir
  const ld = [
    { '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: 'Raiko.js', description: t.meta.desc, codeRepository: 'https://github.com/kwy404/Raiko.js', programmingLanguage: 'TypeScript', runtimePlatform: ['Bun', 'Node.js', 'Deno', 'Cloudflare Workers', 'Vercel'], license: 'https://opensource.org/licenses/MIT', version: VERSION, url, inLanguage: L.html, author: { '@type': 'Person', name: 'Alexandre Kohler', url: 'https://github.com/kwy404' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: L.html, mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ]
  const install = 'npx create-raiko@latest'
  const h = head(L, t, { base, title: t.meta.title, desc: t.meta.desc, canonical: url, extra: (L.code === 'en' ? `<script>${LANG_REDIRECT}</script>` : '') + `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` })

  const floors = []
  for (let r = 0; r < 4; r++) {
    const no = 4 - r
    const room = (i, side) => `<article class="rk-room rk-room-${side} rk-rise">
        <div class="rk-room-h"><span class="rk-tile">${icon(FEAT_ICONS[i], 22)}</span><span class="rk-room-no">${no}${side === 'l' ? 'A' : 'B'}</span></div>
        <h3>${esc(t.f[i][0])}</h3><p>${esc(t.f[i][1])}</p>
        ${ILL[i]}
      </article>`
    floors.push(`<div class="rk-storey">${room(r * 2, 'l')}<div class="rk-shaft-no" aria-hidden="true"><span>${no}</span></div>${room(r * 2 + 1, 'r')}</div>`)
  }

  const flowNodes = [['globe', 'Browser', 'GET /users/7', 'end'], ...t.flow.steps.map((s, i) => [['git-branch', 'shield-check', 'check', 'code', 'arrow-right'][i], s[0], s[1], i === 3 ? 'hl' : '']), ['server', '200 OK', '{ id: 7, name: "Ana" }', 'end']]

  return `${h}
<body>
${header(L, t, base, 'home')}
<main id="main">

<section class="rk-hero" id="lobby-top">
  <div class="rk-hero-sky" aria-hidden="true"></div>
  <div class="rk-wrap rk-hero-in">
    <div class="rk-hero-copy" v-pre>
      <a class="rk-pill" href="https://github.com/kwy404/Raiko.js/blob/main/CHANGELOG.md"><b>${esc(t.pill)}</b><span>${esc(t.pillLink)}</span>${icon('arrow-right', 14)}</a>
      <p class="rk-hero-eb">${esc(t.eyebrow)}</p>
      <h1><span>${esc(t.h1a)}</span> <em>${esc(t.h1b)}</em></h1>
      <p class="rk-lede">${esc(t.sub)}</p>
      <div class="rk-ctas"><a class="rk-btn rk-btn-cu rk-btn-lg rk-strike-cta" href="${base}${L.docs}">${icon('zap', 18)}${esc(t.start)}</a><a class="rk-btn rk-btn-ghost rk-btn-lg" href="https://github.com/kwy404/Raiko.js">${icon('brand-github', 18)}GitHub</a></div>
    </div>
    <div class="rk-install">
      <span class="rk-install-p" aria-hidden="true">$</span><code>${install}</code>
      <button type="button" class="rk-copy" @click="copy('${install}')" aria-label="${esc(t.ui.copy)}"><span :hidden="copied">${icon('copy', 16)}</span><span hidden :hidden="!copied">${icon('check', 16)}</span><span class="rk-copy-t" aria-live="polite" v-text="copied ? '${esc(t.ui.copied)}' : ''"></span></button>
    </div>
    <figure class="rk-hero-art" v-pre>
      ${tower()}
      <figcaption class="rk-sr">${esc(t.towerAlt)}</figcaption>
    </figure>
  </div>
  <div class="rk-wrap rk-lines" v-pre>
    <p>${esc(t.runs)}</p>
    <ul>${RUNTIMES.map(([n, d]) => `<li><b>${n}</b><span>${esc(d)}</span></li>`).join('')}</ul>
  </div>
</section>

<section class="rk-sec rk-lobby" id="start" v-pre>
  <div class="rk-wrap">
    <div class="rk-sec-h rk-rise">${eyebrow('L', t.qs.eyebrow)}<h2>${esc(t.qs.title)}</h2><p class="rk-lede">${esc(t.qs.sub)}</p></div>
    <div class="rk-lobby-grid">
      <ol class="rk-steps">${t.qs.steps.map((s, i) => `<li class="rk-rise"><span class="rk-step-n">${i + 1}</span><div><b>${esc(s[0])}</b><span>${esc(s[1])}</span><code>${['npx create-raiko@latest my-app', 'cd my-app &amp;&amp; npm run dev', 'http://localhost:3000'][i]}</code></div></li>`).join('')}</ol>
      <div class="rk-lobby-art rk-rise" aria-hidden="true">
        <div class="rk-term"><div class="rk-term-bar"><i></i><i></i><i></i><span>zsh</span></div><pre><span class="d">$</span> npm run dev

  <span class="a">raiko.js</span> ${VERSION} <span class="d">dev</span>

  - Local:    <span class="u">http://localhost:3000</span>
  - Network:  <span class="u">http://192.168.0.10:3000</span>

  <span class="ok">ready</span> in 240 ms</pre></div>
        <div class="rk-browser"><div class="rk-browser-bar"><i></i><i></i><i></i><span>localhost:3000</span></div><div class="rk-starter"><div class="rk-starter-logo">${logo(26)}raiko<em>.js</em></div><span>1. Get started by editing <code>app/page.tsx</code></span><span>2. Save and see your changes instantly.</span><div class="rk-starter-b"><span class="s">Deploy now</span><span>Read the docs</span></div></div></div>
      </div>
    </div>
    <dl class="rk-ports">${t.qs.ports.map((p) => `<div><dt>${esc(p[0])}</dt><dd><code>${esc(p[1])}</code></dd></div>`).join('')}</dl>
  </div>
</section>

<section class="rk-sec rk-floors" id="features" v-pre>
  <div class="rk-wrap">
    <div class="rk-sec-h rk-rise">${eyebrow('1-4', t.featEyebrow)}<h2>${esc(t.featTitle)}</h2><p class="rk-lede">${esc(t.featSub)}</p></div>
    <div class="rk-building">${floors.join('')}</div>
  </div>
</section>

<section class="rk-sec rk-riser-sec" id="how" v-pre>
  <div class="rk-wrap">
    <div class="rk-sec-h rk-rise">${eyebrow('R', t.flow.eyebrow)}<h2>${esc(t.flow.title)}</h2><p class="rk-lede">${esc(t.flow.sub)}</p></div>
    <ol class="rk-riser rk-rise">${flowNodes.map(([ic, b, s, c]) => `<li class="${c}"><span class="rk-tile">${icon(ic, 20)}</span><b>${esc(b)}</b><small>${esc(s)}</small></li>`).join('')}</ol>
    <p class="rk-ws rk-rise"><span class="rk-tile rk-tile-sm">${icon('lock', 16)}</span><span>${esc(t.flow.ws)}</span></p>
  </div>
</section>

<section class="rk-sec rk-panel-sec" id="code">
  <div class="rk-wrap">
    <div class="rk-sec-h rk-rise" v-pre>${eyebrow('E', t.codeEyebrow)}<h2>${esc(t.codeTitle)}</h2><p class="rk-lede">${esc(t.codeSub)}</p></div>
    <div class="rk-car rk-rise">
      <div class="rk-callpanel" role="tablist" aria-label="${esc(t.codeTabs)}" aria-orientation="vertical" @keydown="tabKeys($event)">
        ${CODE.map(([f], i) => `<button type="button" role="tab" id="rk-tab-${i}" aria-controls="rk-pane-${i}" :aria-selected="tab === ${i} ? 'true' : 'false'" aria-selected="${i === 0}" :tabindex="tab === ${i} ? 0 : -1" tabindex="${i === 0 ? 0 : -1}" @click="setTab(${i})" class="rk-call"><span class="rk-call-btn" aria-hidden="true">${3 - i}</span><span class="rk-call-f">${f}</span></button>`).join('')}
      </div>
      ${CODE.map(([f, code], i) => `<div class="rk-codewin" role="tabpanel" id="rk-pane-${i}" aria-labelledby="rk-tab-${i}" tabindex="0" :hidden="tab !== ${i}"${i ? ' hidden' : ''}>
        <div class="rk-codewin-bar" v-pre><span class="rk-dots"><i></i><i></i><i></i></span><span>${f}</span><span class="rk-lang-tag">${f.endsWith('x') ? 'TSX' : 'TS'}</span></div>
        <pre v-pre><code>${hl(code)}</code></pre>
      </div>`).join('')}
      <div class="rk-carwin">
        <span class="rk-carwin-l" v-pre>${esc(t.preview)}</span>
        ${PREVIEW.map(([bar, body], i) => `<div class="rk-browser" :hidden="tab !== ${i}"${i ? ' hidden' : ''}><div class="rk-browser-bar" v-pre><i></i><i></i><i></i><span>${bar}</span></div><div v-pre>${body}</div></div>`).join('')}
      </div>
    </div>
  </div>
</section>

<section class="rk-sec rk-dir-sec" id="project" v-pre>
  <div class="rk-wrap">
    <div class="rk-sec-h rk-rise">${eyebrow('D', t.tree.eyebrow)}<h2>${esc(t.tree.title)}</h2><p class="rk-lede">${esc(t.tree.sub)}</p></div>
    <div class="rk-board rk-rise">
      <div class="rk-board-h" aria-hidden="true">RAIKO TOWER<span>DIRECTORY</span></div>
      <dl>${t.tree.items.map(([f, d]) => `<div class="rk-board-row" tabindex="0"><dt><span class="rk-lamp"></span>${esc(f)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>
    </div>
  </div>
</section>

<section class="rk-sec rk-power-sec" id="performance" v-pre>
  <div class="rk-wrap">
    <div class="rk-sec-h rk-rise">${eyebrow('P', t.perfEyebrow)}<h2>${esc(t.perfTitle)}</h2><p class="rk-lede">${esc(t.perfSub)}</p></div>
    <div class="rk-power">
      <figure class="rk-meter rk-rise">
        ${gauge()}
        <figcaption><b class="rk-huge">24x</b><span>${esc(t.perfGauge)}</span></figcaption>
        <div class="rk-bars">
          <div class="rk-bar rk-me"><b>Raiko.js</b><div class="rk-tr"><div class="rk-fl" style="--w:100%"></div></div><span>3,737/s</span></div>
          <div class="rk-bar"><b>Next.js 15</b><div class="rk-tr"><div class="rk-fl" style="--w:4.2%"></div></div><span>155/s</span></div>
        </div>
        <p class="rk-note">${esc(t.perfFoot)}</p>
      </figure>
      <div class="rk-ledger rk-rise">
        <h3>${esc(t.perfApi)}</h3>
        <div class="rk-scroll" tabindex="0"><table class="rk-tbl">
          <thead><tr><th scope="col">${esc(t.perfRoute)}</th><th scope="col">Raiko.js</th><th scope="col">Elysia 1.4</th><th scope="col">Hono 4.13</th></tr></thead>
          <tbody>
            <tr><th scope="row">text</th><td class="win">99,040</td><td>83,192</td><td>63,920</td></tr>
            <tr><th scope="row">params + json</th><td>66,943</td><td class="win">75,723</td><td>60,477</td></tr>
            <tr><th scope="row">json body</th><td>51,136</td><td class="win">53,168</td><td>47,029</td></tr>
          </tbody>
        </table></div>
        <p class="rk-note">${esc(t.perfNote)}</p>
      </div>
    </div>
  </div>
</section>

<section class="rk-sec rk-control-sec" id="install" v-pre>
  <div class="rk-wrap">
    <div class="rk-sec-h rk-rise">${eyebrow('C', t.instEyebrow)}<h2>${esc(t.instTitle)}</h2><p class="rk-lede">${esc(t.instSub)}</p></div>
    <div class="rk-control">
      <div class="rk-term rk-rise"><div class="rk-term-bar"><i></i><i></i><i></i><span>create-raiko</span></div><pre><span class="d">$</span> npx create-raiko@latest my-app
<span class="q">?</span> Frontend <span class="a">Raiko Pages + Voodoo.js</span>
<span class="q">?</span> CSS <span class="a">Monsoon</span>
<span class="q">?</span> Database ORM <span class="a">Kastor on SQLite</span>
<span class="q">?</span> Sign in <span class="a">Email, GitHub</span>
<span class="q">?</span> Two factor auth <span class="a">Yes</span>
<span class="q">?</span> Admin roles <span class="a">editor, support</span>
<span class="q">?</span> Deploy <span class="a">Vercel</span>
  <span class="ok">ok</span> writing 41 files
  <span class="ok">ok</span> installing with npm

  <span class="ok">done.</span> cd my-app &amp;&amp; npm run dev</pre></div>
      <ul class="rk-switchboard rk-rise">${t.opts.map((o) => `<li><span class="rk-lamp on"></span><b>${esc(o[0])}</b><span>${esc(o[1])}</span></li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="rk-sec rk-cmp-sec" id="compare" v-pre>
  <div class="rk-wrap">
    <div class="rk-sec-h rk-rise">${eyebrow('V', t.cmpEyebrow)}<h2>${esc(t.cmpTitle)}</h2><p class="rk-lede">${esc(t.cmpSub)}</p></div>
    <div class="rk-scroll rk-rise" tabindex="0"><table class="rk-cmp">
      <thead><tr><th scope="col"><span class="rk-sr">${esc(t.cmpTitle)}</span></th><th scope="col" class="me">Raiko.js</th><th scope="col">Elysia</th><th scope="col">Next.js</th><th scope="col">Hono</th></tr></thead>
      <tbody>${t.cmpRows.map((r, ri) => {
        // yes, limited or no for each cell, same in every language
        const kinds = [['yes', 'lim', 'lim', 'yes'], ['yes', 'nope', 'yes', 'nope'], ['yes', 'nope', 'yes', 'lim'], ['yes', 'yes', 'lim', 'yes'], ['yes', 'lim', 'nope', 'lim'], ['yes', 'nope', 'nope', 'nope'], ['yes', 'lim', 'lim', 'lim'], ['yes', 'nope', 'nope', 'nope'], ['nope', 'lim', 'yes', 'yes']][ri]
        return `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c, i) => `<td class="${i === 0 ? 'me ' : ''}${kinds[i]}"><span class="rk-mark" aria-hidden="true"></span>${esc(c)}</td>`).join('')}</tr>`
      }).join('')}</tbody>
    </table></div>
  </div>
</section>

<section class="rk-sec rk-sec-cert" v-pre>
  <div class="rk-wrap rk-cert">
    <div class="rk-cert-seal rk-rise">${seal()}</div>
    <div class="rk-cert-copy">
      <div class="rk-sec-h rk-rise">${eyebrow('S', t.secEyebrow)}<h2>${esc(t.secTitle)}</h2><p class="rk-lede">${esc(t.secSub)}</p></div>
      <dl class="rk-stats">${t.stat.map((s) => `<div class="rk-rise"><dt>${esc(s[1])}</dt><dd>${esc(s[0])}</dd></div>`).join('')}</dl>
    </div>
  </div>
</section>

<section class="rk-sec rk-faq-sec" id="faq">
  <div class="rk-wrap rk-faq-wrap">
    <div class="rk-sec-h rk-rise" v-pre>${eyebrow('?', t.faqEyebrow)}<h2>${esc(t.faqTitle)}</h2></div>
    <div class="rk-faq">${t.faq.map(([q, a], i) => `<div class="rk-q">
      <h3><button type="button" id="rk-q-${i}" aria-controls="rk-a-${i}" :aria-expanded="faq === ${i} ? 'true' : 'false'" aria-expanded="false" @click="faq = faq === ${i} ? -1 : ${i}"><span v-pre>${esc(q)}</span>${icon('plus', 18, 'rk-q-i')}</button></h3>
      <div class="rk-a" id="rk-a-${i}" role="region" aria-labelledby="rk-q-${i}" :hidden="faq !== ${i}" hidden><p v-pre>${esc(a)}</p></div>
    </div>`).join('')}</div>
  </div>
</section>

<section class="rk-sec rk-hood-sec" v-pre>
  <div class="rk-wrap">
    <h2 class="rk-hood-t rk-rise">${esc(t.madeTitle)}</h2>
    <ul class="rk-hood">${t.made.map(([n, d], i) => `<li class="rk-rise" style="--h:${[70, 54, 82, 62, 48, 74, 58, 66][i]}px"><a href="${MADE[i]}"><span class="rk-hood-b" aria-hidden="true"></span><b>${n}</b><span>${esc(d)}</span></a></li>`).join('')}</ul>
  </div>
</section>

<section class="rk-sec rk-deck-sec" id="deck">
  <div class="rk-wrap rk-deck-in">
    <div class="rk-deck-art" v-pre>${deck()}</div>
    <div v-pre>
      ${eyebrow('R', t.ctaEyebrow)}
      <h2>${esc(t.ctaTitle)}</h2>
      <p class="rk-lede">${esc(t.ctaSub)}</p>
      <div class="rk-ctas"><a class="rk-btn rk-btn-cu rk-btn-lg" href="${base}${L.docs}">${icon('zap', 18)}${esc(t.start)}</a><a class="rk-btn rk-btn-ghost rk-btn-lg" href="${base}${L.docs}">${icon('book-open', 18)}${esc(t.learn)}</a></div>
    </div>
  </div>
</section>
</main>
${footer(L, t, base)}
${scripts(base)}
</body>
</html>
`
}

function notFound() {
  const L = LANGS[0]
  const t = JSON.parse(readFileSync(new URL('../i18n/en.json', import.meta.url), 'utf8'))
  // absolute base: GitHub Pages serves 404.html for any missing path
  const base = '/Raiko.js/'
  return `${head(L, t, { base, title: t.meta.notFoundTitle, desc: t.nf.sub, canonical: '', alternates: false })}
<body>
${header(L, t, base, '404')}
<main id="main" class="rk-404">
  <div class="rk-wrap rk-404-in" v-pre>
    <div>${elevator()}</div>
    <div>
      <p class="rk-eyebrow"><span class="rk-eb-n">404</span>${esc(t.nf.eyebrow)}</p>
      <h1>${esc(t.nf.title)}</h1>
      <p class="rk-lede">${esc(t.nf.sub)}</p>
      <div class="rk-ctas"><a class="rk-btn rk-btn-cu rk-btn-lg" href="${base}">${icon('building', 18)}${esc(t.nf.home)}</a><a class="rk-btn rk-btn-ghost rk-btn-lg" href="${base}docs/">${icon('book-open', 18)}${esc(t.nf.docs)}</a></div>
      <ul class="rk-404-l">${LANGS.slice(1).map((l) => `<li><a href="${base}${l.dir}" lang="${l.html}">${l.label}</a></li>`).join('')}</ul>
    </div>
  </div>
</main>
${footer(L, t, base)}
${scripts(base)}
</body>
</html>
`
}


function videoPage() {
  const L = LANGS[1]
  const t = JSON.parse(readFileSync(new URL('../i18n/pt.json', import.meta.url), 'utf8'))
  const base = '../'
  const post = (id, title, label, copy) => `<div class="rk-post">
      <div class="rk-post-h"><h2>${title}</h2><button type="button" class="rk-btn rk-btn-cu" @click="copyFrom('${id}')">${icon('copy', 16)}<span v-text="copiedId === '${id}' ? '${copy[1]}' : '${copy[0]}'">${copy[0]}</span></button></div>
      <textarea id="${id}" class="rk-textarea" aria-label="${label}" readonly rows="16"></textarea>
    </div>`
  return `${head(L, t, { base, title: 'Raiko.js: vídeo de lançamento e post do LinkedIn', desc: 'Vídeo de lançamento do Raiko.js e o post do LinkedIn, prontos para copiar.', canonical: '', alternates: false })}
<body>
${header(L, t, base, 'video')}
<main id="main" class="rk-video">
  <div class="rk-wrap rk-video-in">
    <div class="rk-video-col">
      <p class="rk-eyebrow" v-pre><span class="rk-eb-n">${icon('zap', 16)}</span>Raiko.js</p>
      <div class="rk-reel"><video src="raiko.mp4" poster="poster.jpg" controls playsinline preload="metadata" width="1080" height="1920"></video></div>
      <p><a class="rk-btn rk-btn-ghost" href="raiko.mp4" download>Baixar o vídeo (MP4, 1080x1920)</a></p>
    </div>
    <div>
      ${post('pt', 'Post do LinkedIn (português)', 'Post em português', ['Copiar', 'Copiado'])}
      ${post('en', 'LinkedIn post (English)', 'Post in English', ['Copy', 'Copied'])}
    </div>
  </div>
</main>
${footer(L, t, base)}
<script src="post.js?v=${ASSET_VERSION}"></script>
<script>document.getElementById('pt').value = window.POST.pt; document.getElementById('en').value = window.POST.en</script>
${scripts(base)}
</body>
</html>
`
}


// README banners (assets/banner.svg and banner-dark.svg): system fonts only, GitHub shows them as images
export function bannerSvg(dark) {
  const c = dark
    ? { bg0: '#2b3870', bg1: '#0f1424', ink: '#f3ead6', sub: '#cbbfa6', acc: '#e08a56', brass: '#cfa253', css: '.rk-t-body{fill:#1c2645}.rk-t-side{fill:#141b33}.rk-win{fill:#ffd98a}.rk-far path{fill:#18203a}.rk-far-win rect{fill:#e9c46a;opacity:.6}.rk-cloud path{fill:#2a3358}.rk-stars circle{fill:#f3ead6}.rk-s-glow0{stop-color:#3fae95;stop-opacity:.35}.rk-s-glow1{stop-color:#3fae95;stop-opacity:0}.rk-rays path{fill:#cfa253;opacity:.07}.rk-beam{opacity:.35}.rk-s-beam0{stop-color:#8fe9ff;stop-opacity:.5}.rk-s-beam1{stop-color:#8fe9ff;stop-opacity:0}.rk-door{fill:#0b0f1c;stroke:#cfa253}.rk-arch{fill:#ffd98a}.rk-current{stroke:#8fe9ff;stroke-width:2}' }
    : { bg0: '#fff0dc', bg1: '#f2c9a5', ink: '#161a2a', sub: '#3a3e4f', acc: '#9a4320', brass: '#8a6a2e', css: '.rk-t-body{fill:#1d6e5e}.rk-t-side{fill:#155447}.rk-win{fill:#0f3a32}.rk-far path{fill:#e3a57d;opacity:.55}.rk-far-win rect{fill:#fff4dd}.rk-cloud path{fill:#fff6e8}.rk-stars,.rk-beams{display:none}.rk-s-glow0{stop-color:#fff3dc;stop-opacity:.9}.rk-s-glow1{stop-color:#fff3dc;stop-opacity:0}.rk-rays path{fill:#fff;opacity:.3}.rk-door{fill:#0f3a32;stroke:#c9894f}.rk-arch{fill:#f6e7b8}.rk-current{stroke:#ffd85a;stroke-width:2}' }
  const common = `.rk-t-trim,.rk-t-lead{stroke:${dark ? '#cfa253' : '#c9894f'};fill:none}.rk-t-flute{stroke:#cfa253;opacity:.2}.rk-t-plate{fill:${dark ? '#0f1424' : '#f3ead6'};stroke:${c.brass}}.rk-t-num{fill:${c.acc};font:800 14px Impact,'Arial Narrow',sans-serif}.rk-t-name{fill:${c.ink};font:700 12px 'Arial Narrow',Arial,sans-serif;letter-spacing:1px}.rk-t-dot{fill:${c.brass}}.rk-fan path{fill:none;stroke:#cfa253}.rk-t-sign{fill:#cfa253;font:800 11px Impact,sans-serif;letter-spacing:3px}.rk-riser{stroke:#cfa253;stroke-width:3;opacity:.4}.rk-ground{stroke:#cfa253}.rk-bolt{fill:none;stroke:${dark ? '#fff' : '#f7c531'};stroke-width:3;stroke-linejoin:round}.rk-s-arc{stop-color:#8fe9ff;stop-opacity:.6}.rk-s-arc0{stop-color:#8fe9ff;stop-opacity:0}.rk-cloud-hi{stroke:#8fe9ff;opacity:.5}`
  const art = tower().replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 360" width="1200" height="360" role="img" aria-label="Raiko.js: the full stack TypeScript framework, drawn as an Art Deco tower">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg0}"/><stop offset="1" stop-color="${c.bg1}"/></linearGradient></defs>
  <style>${c.css}${common}</style>
  <rect width="1200" height="360" fill="url(#bg)"/>
  <path d="M0 340h1200" stroke="${c.brass}" stroke-width="2"/><path d="M0 347h1200" stroke="${c.brass}" opacity=".4"/>
  <g transform="translate(60 70)">
    <g transform="scale(1.05)">${logoFile().replace(/<\/?svg[^>]*>/g, '').trim()}</g>
    <text x="90" y="54" font-family="Impact, 'Arial Narrow', sans-serif" font-size="64" fill="${c.ink}" letter-spacing="1">RAIKO<tspan fill="${c.brass}">.JS</tspan></text>
    <text x="0" y="140" font-family="Impact, 'Arial Narrow', sans-serif" font-size="40" fill="${c.ink}" letter-spacing="1">BACKEND AND FRONTEND IN ONE FILE TREE.</text>
    <text x="0" y="188" font-family="Impact, 'Arial Narrow', sans-serif" font-size="40" fill="${c.acc}" letter-spacing="1">EVERY RUNTIME.</text>
    <text x="0" y="236" font-family="'Segoe UI', Helvetica, Arial, sans-serif" font-size="20" fill="${c.sub}">Bun, Node, Deno, Cloudflare Workers and Vercel</text>
  </g>
  <g transform="translate(820 0) scale(.53)">${art}</g>
</svg>
`
}

export function ogSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs><radialGradient id="g" cx="72%" cy="40%" r="60%"><stop offset="0" stop-color="#2b3870"/><stop offset="1" stop-color="#0f1424"/></radialGradient></defs>
  <style>.rk-t-body{fill:#1c2645}.rk-t-side{fill:#141b33}.rk-t-trim,.rk-t-lead{stroke:#cfa253;fill:none}.rk-t-flute{stroke:#cfa253;opacity:.25}.rk-win{fill:#ffd98a}.rk-rays path{fill:#cfa253;opacity:.07}.rk-beam{opacity:.35}.rk-s-beam0{stop-color:#8fe9ff;stop-opacity:.5}.rk-s-beam1{stop-color:#8fe9ff;stop-opacity:0}.rk-s-glow0{stop-color:#3fae95;stop-opacity:.35}.rk-s-glow1{stop-color:#3fae95;stop-opacity:0}.rk-s-arc{stop-color:#8fe9ff;stop-opacity:.6}.rk-s-arc0{stop-color:#8fe9ff;stop-opacity:0}.rk-bolt{fill:none;stroke:#fff;stroke-width:3;stroke-linejoin:round}.rk-far path{fill:#18203a}.rk-far-win rect{fill:#e9c46a;opacity:.6}.rk-stars circle{fill:#f3ead6}.rk-cloud path{fill:#2a3358}.rk-cloud-hi{stroke:#8fe9ff;opacity:.5}.rk-t-plate{fill:#0f1424;stroke:#cfa253}.rk-t-num{fill:#e08a56;font:800 14px sans-serif}.rk-t-name{fill:#f3ead6;font:700 12px sans-serif;letter-spacing:1px}.rk-t-dot{fill:#cfa253}.rk-arch{fill:#ffd98a}.rk-door{fill:#0b0f1c;stroke:#cfa253}.rk-fan path{fill:none;stroke:#cfa253}.rk-t-sign{fill:#cfa253;font:800 11px sans-serif;letter-spacing:3px}.rk-riser{stroke:#cfa253;stroke-width:3;opacity:.5}.rk-current{stroke:#8fe9ff;stroke-width:2}.rk-ground{stroke:#cfa253}</style>
  <rect width="1200" height="630" fill="url(#g)"/>
  <path d="M0 600h1200" stroke="#cfa253" stroke-width="2"/><path d="M0 608h1200" stroke="#cfa253" opacity=".4"/>
  <g transform="translate(70 120)">${logoFile().replace(/<\/?svg[^>]*>/g, '').trim().replace(/^/, '<g transform="scale(1.3)">') + '</g>'}
    <text x="110" y="62" font-family="'Big Shoulders Display', 'Arial Narrow', sans-serif" font-weight="900" font-size="76" fill="#f3ead6">Raiko<tspan fill="#cfa253">.js</tspan></text>
    <text x="0" y="200" font-family="'Big Shoulders Display', 'Arial Narrow', sans-serif" font-weight="800" font-size="64" fill="#f3ead6">The full stack TypeScript</text>
    <text x="0" y="270" font-family="'Big Shoulders Display', 'Arial Narrow', sans-serif" font-weight="800" font-size="64" fill="#e08a56">framework for every runtime.</text>
    <text x="0" y="340" font-family="'Josefin Sans', 'Segoe UI', sans-serif" font-size="26" fill="#cbbfa6">Pages, API, WebSockets, auth, admin and email in one app.</text>
    <text x="0" y="390" font-family="'Azeret Mono', Consolas, monospace" font-size="24" fill="#8fe9ff">$ npx create-raiko@latest</text>
  </g>
  <g transform="translate(628 0) scale(.95)">${tower().replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</g>
</svg>`
}

// ---- write everything (only when run directly, not when imported by the docs build) ----
import { fileURLToPath } from 'node:url'
if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === (await import('node:path')).resolve(process.argv[1]).toLowerCase()) build()
function build() {
for (const L of LANGS) {
  const t = JSON.parse(readFileSync(new URL(`../i18n/${L.code}.json`, import.meta.url), 'utf8'))
  if (t.meta.desc.length > 155) throw new Error(`${L.code}: meta description is ${t.meta.desc.length} characters`)
  const dir = new URL(L.dir || './', SITE)
  mkdirSync(dir, { recursive: true })
  const html = home(L, t)
  if (/[\u2013\u2014]/.test(html)) throw new Error(`${L.code}: the page has an en or em dash`)
  writeFileSync(new URL('index.html', dir), html)
}
writeFileSync(new URL('404.html', SITE), notFound())
writeFileSync(new URL('video/index.html', SITE), videoPage())
writeFileSync(new URL('logo.svg', SITE), logoFile())
writeFileSync(new URL('og.svg', SITE), ogSvg())
writeFileSync(new URL('../assets/banner.svg', SITE), bannerSvg(false))
writeFileSync(new URL('../assets/banner-dark.svg', SITE), bannerSvg(true))
const docsPages = ['docs/', 'docs/pt.html', 'docs/es.html', 'docs/ja.html', 'docs/errors.html']
writeFileSync(new URL('sitemap.xml', SITE), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map((l) => `  <url><loc>${ORIGIN}${l.dir}</loc><lastmod>${LASTMOD}</lastmod>${LANGS.map((a) => `<xhtml:link rel="alternate" hreflang="${a.html}" href="${ORIGIN}${a.dir}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}"/></url>`).join('\n')}
${docsPages.map((p) => `  <url><loc>${ORIGIN}${p}</loc><lastmod>${LASTMOD}</lastmod></url>`).join('\n')}
</urlset>
`)
writeFileSync(new URL('robots.txt', SITE), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}sitemap.xml\n`)
console.log('site ok', LANGS.map((l) => l.code).join(' '))
}
