// Builds site/docs from the four READMEs plus the error code reference, in the Raiko Tower layout
// shared with the landing page. Run: bun site/build-docs.ts (after node site/src/build-site.mjs)
import { marked } from 'marked'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
// @ts-ignore plain .mjs shared with the landing page build
// @ts-ignore plain .mjs
import { ASSET_VERSION } from './src/asset-version.mjs'
import { LANGS, ORIGIN, esc, head, header, footer, scripts, icon } from './src/build-site.mjs'

const root = new URL('../', import.meta.url)
const out = new URL('./docs/', import.meta.url)
mkdirSync(out, { recursive: true })

const slug = (s: string) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-')

type Lang = { code: string; html: string; dir: string; label: string; docs: string }
const README: Record<string, string> = { en: 'README.md', pt: 'i18n/README.pt-BR.md', es: 'i18n/README.es.md', ja: 'i18n/README.ja.md' }
const DOC: Record<string, { title: string; h1: string; desc: string; sections: string; errors: string; home: string }> = {
  en: { title: 'Raiko.js docs: app router, typed API, WebSockets, auth', h1: 'Documentation', desc: 'Raiko.js documentation: start in one command, app router, server components, typed API and client, WebSockets, auth with 2FA, admin, email and deploy.', sections: 'Sections', errors: 'Error codes', home: 'Home' },
  pt: { title: 'Documentação do Raiko.js: app router, API tipada, WebSockets', h1: 'Documentação', desc: 'Documentação do Raiko.js: comece com um comando, app router, server components, API e cliente tipados, WebSockets, login com 2FA, admin, e-mail e deploy.', sections: 'Seções', errors: 'Códigos de erro', home: 'Início' },
  es: { title: 'Documentación de Raiko.js: app router, API tipada, WebSockets', h1: 'Documentación', desc: 'Documentación de Raiko.js: empieza con un comando, app router, server components, API y cliente tipados, WebSockets, login con 2FA, admin, email y deploy.', sections: 'Secciones', errors: 'Códigos de error', home: 'Inicio' },
  ja: { title: 'Raiko.js ドキュメント：アプリルーター、型付き API、WebSocket', h1: 'ドキュメント', desc: 'Raiko.js のドキュメント。コマンドひとつで開始、アプリルーター、サーバーコンポーネント、型付き API とクライアント、WebSocket、2FA 認証、管理画面、メール、デプロイ。', sections: 'セクション', errors: 'エラーコード', home: 'ホーム' },
}

const ERRORS: [string, string, string][] = [
  ['RK0100', 'The app directory does not exist.', 'Create app/page.tsx, or pass appRouter({ dir }).'],
  ['RK0101', 'A folder name uses brackets in an unknown way.', 'Use [param], [...param] or [[...param]].'],
  ['RK0102', 'A folder has two files of the same kind, like page.tsx and page.ts.', 'Keep one of them.'],
  ['RK0103', 'A folder has both page and route files.', 'A folder is a page or an API route: move one.'],
  ['RK0104', 'Two routes use different param names at the same position.', 'Use the same name in both routes.'],
  ['RK0105', 'A wildcard is not the last path segment.', 'Move * to the end, like /files/*.'],
  ['RK0106', 'A param has no name.', 'Write :id instead of :.'],
  ['RK0110', 'A page exports auth or roles, but appRouter has no getUser.', 'Pass appRouter({ getUser }).'],
  ['RK0201', 'headers(), cookies() or another request helper ran outside a request.', 'Call it inside a page, layout, route or component.'],
  ['RK0301', '<Image> has no alt text.', 'Describe the image, or use alt="" for decoration.'],
  ['RK0400', 'The auth secret is shorter than 32 characters.', 'Run npx raiko secret and put it in AUTH_SECRET.'],
  ['RK0402', 'A TOTP secret has characters outside base32.', 'Use generateTotpSecret() to create secrets.'],
  ['RK0403', 'cors({ credentials: true }) has no explicit origin list.', 'Pass origin: ["https://your.app"].'],
  ['RK0501', 'The SMTP transport needs nodemailer.', 'bun add nodemailer'],
  ['RK0502', 'An email template name is not registered.', 'Add it to createMailer({ templates }).'],
  ['RK0503', 'An email has no subject.', 'Pass subject, or set Template.subject.'],
  ['RK0601', 'An admin permission uses an unknown action.', 'Use list, read, create, update, delete or *.'],
  ['RK0701', 'raiko start found no build.', 'Run raiko build first.'],
  ['RK0702', 'raiko deploy found no target.', 'Run raiko deploy vercel, cloudflare or docker.'],
  ['RK0703', 'raiko deploy got an unknown target.', 'Use vercel, cloudflare or docker.'],
  ['RK0704', 'raiko dev found no server entry.', 'Create server.ts, or run raiko dev path/to/server.ts.'],
  ['RK0705', 'The server entry does not export the app.', 'End the file with export default app.'],
  ['RK0706', 'The port raiko dev or raiko start wants is already in use.', 'Stop the other server, or run with PORT set to another port.'],
  ['RK0801', 'The project folder is not empty.', 'Pick another name, or pass --force.'],
  ['RK0802', 'StyleX was picked without React.', 'Use --frontend react, or another CSS option.'],
  ['RK0803', 'The project name is not a valid npm name.', 'Use lowercase letters, digits, dot, dash and underscore.'],
  ['RK0804', 'The Angular template is paused while it gets fixed.', 'Pick raiko, react, vue, svelte, solid or preact.'],
  ['RK0901', 'A client path param is "." or "..".', 'Those would move the request to another endpoint: validate the value.'],
  ['RK0902', 'The runtime has no WebSocket client (Node 20).', 'Pass one: new RaikoClientSocket(url, { WebSocket }) with the ws package.'],
]

const strings = (code: string) => JSON.parse(readFileSync(new URL(`./i18n/${code}.json`, import.meta.url), 'utf8'))
const docFile = (l: Lang) => (l.code === 'en' ? 'index.html' : `${l.code}.html`)
const docUrl = (l: Lang) => ORIGIN + l.docs

function page(L: Lang, o: { title: string; desc: string; canonical: string; alternates: boolean; nav: string; body: string; crumb: string }) {
  const t = strings(L.code)
  const d = DOC[L.code]!
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: d.home, item: ORIGIN + L.dir }, { '@type': 'ListItem', position: 2, name: o.crumb, item: o.canonical }] }
  return `${head(L, t, { base: '../', title: o.title, desc: o.desc, canonical: o.canonical, alternates: o.alternates, altHref: docUrl, extra: `<link rel="stylesheet" href="docs.css?v=${ASSET_VERSION}"><script type="application/ld+json">${JSON.stringify(crumbs).replace(/</g, '\\u003c')}</script>` })}
<body>
${header(L, t, '../', 'docs', (l: Lang) => '../' + l.docs)}
<div class="rk-docs">
  <aside class="rk-docs-side"><nav aria-label="${esc(d.sections)}" v-pre><p class="rk-eyebrow"><span class="rk-eb-n">${icon('book-open', 16)}</span>${esc(d.sections)}</p>${o.nav}<a class="rk-docs-err" href="errors.html">${esc(d.errors)}</a></nav></aside>
  <main id="main" class="rk-md" v-pre>${o.body}</main>
</div>
${footer(L, t, '../')}
${scripts('../')}
</body>
</html>
`
}

for (const L of LANGS as Lang[]) {
  let md = readFileSync(new URL(README[L.code]!, root), 'utf8')
  md = md.replace(/^<div align="center">[\s\S]*?<\/div>\n/, '')
  const heads: string[] = []
  const renderer = new marked.Renderer()
  renderer.heading = ({ tokens, depth }) => {
    const text = marked.Parser.parseInline(tokens)
    const id = slug(text)
    if (depth === 2) heads.push(`<a href="#${id}">${text}</a>`)
    return `<h${depth} id="${id}">${text}</h${depth}>`
  }
  // links to files in the repository go to GitHub; links to another README go to its docs page
  renderer.link = ({ href, title, tokens }) => {
    const text = marked.Parser.parseInline(tokens)
    let url = href ?? ''
    const file = url.replace(/^\.\.\//, '').replace(/^\.\//, '')
    const sibling = (LANGS as Lang[]).find((x) => README[x.code] === file || README[x.code] === 'i18n/' + file)
    if (sibling) url = docFile(sibling)
    else if (url && !/^(https?:|mailto:|#)/.test(url)) url = `https://github.com/kwy404/Raiko.js/blob/main/${file}`
    return `<a href="${url}"${title ? ` title="${title}"` : ''}>${text}</a>`
  }
  const d = DOC[L.code]!
  const body = `<h1>${esc(d.h1)}</h1>` + (marked.parse(md, { renderer, async: false }) as string)
  writeFileSync(new URL(docFile(L), out), page(L, { title: d.title, desc: d.desc, canonical: docUrl(L), alternates: true, nav: heads.join(''), body, crumb: d.h1 }))
}

const rows = ERRORS.map(([c, what, fix]) => `<tr id="${c}"><th scope="row"><code>${c}</code></th><td>${esc(what)}</td><td>${esc(fix)}</td></tr>`).join('')
const en = (LANGS as Lang[])[0]!
writeFileSync(new URL('errors.html', out), page(en, {
  title: 'Raiko.js error codes: what each RK code means and the fix',
  desc: 'Every Raiko.js error code, from RK0100 to RK0902: what happened and how to fix it. Each error also prints the file, the line and a help line.',
  canonical: ORIGIN + 'docs/errors.html',
  alternates: false,
  nav: '<a href="index.html">Back to the docs</a>',
  body: `<h1>Error codes</h1><p>Every error Raiko can raise for a mistake in your code has a code, a help line and an entry here.</p><div class="rk-scroll" tabindex="0"><table class="rk-tbl rk-err-tbl"><thead><tr><th scope="col">Code</th><th scope="col">What happened</th><th scope="col">Fix</th></tr></thead><tbody>${rows}</tbody></table></div>`,
  crumb: 'Error codes',
}))
console.log('docs ok')
