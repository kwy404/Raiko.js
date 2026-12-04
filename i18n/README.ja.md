<div align="center">

<a href="https://kwy404.github.io/Raiko.js/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/kwy404/Raiko.js@main/assets/banner-dark.svg">
    <img src="https://cdn.jsdelivr.net/gh/kwy404/Raiko.js@main/assets/banner.svg" alt="Raiko.js: backend and frontend in one file tree, every runtime" width="820">
  </picture>
</a>

### バックエンドとフロントエンドを、ひとつのファイルツリーで。あらゆるランタイムで。

**Next.js スタイルのアプリルーター、サーバーコンポーネント、型付き API、暗号化 WebSocket、2FA 対応の認証、管理パネル、メール送信を備えた TypeScript フレームワークです。Bun、Node、Deno、Cloudflare Workers、Vercel で動作します。**

[![npm](https://img.shields.io/npm/v/raiko.js?color=FFD23F&labelColor=0a0a0b&label=npm)](https://www.npmjs.com/package/raiko.js)
[![CI](https://github.com/kwy404/Raiko.js/actions/workflows/ci.yml/badge.svg)](https://github.com/kwy404/Raiko.js/actions/workflows/ci.yml)
[![downloads](https://img.shields.io/npm/dm/raiko.js?color=FFD23F&labelColor=0a0a0b)](https://www.npmjs.com/package/raiko.js)
[![license](https://img.shields.io/badge/license-MIT-FFD23F?labelColor=0a0a0b)](../LICENSE)
[![types](https://img.shields.io/badge/TypeScript-strict-3178C6?labelColor=0a0a0b)](https://kwy404.github.io/Raiko.js/docs/)

**[ウェブサイト](https://kwy404.github.io/Raiko.js/ja/) · [ドキュメント](https://kwy404.github.io/Raiko.js/docs/ja.html) · [ベンチマーク](#ベンチマーク) · [比較](#他との比較) · [GitHub](https://github.com/kwy404/Raiko.js) · [English](../README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)**

</div>

## 1コマンドで始める

**1. プロジェクトを作成します。** インストーラーが希望を尋ねます（フロントエンド、CSS、データベース、サインイン、メール、デプロイ）。回答に沿って、最初から動くアプリを生成します。

```bash
npx create-raiko@latest my-app
# or
bun create raiko my-app
```

矢印キーで移動し、Enter で選択、Space でリストの項目にチェックを付け、Esc で前の質問に戻れます。

**2. 開発サーバーを起動します。**

```bash
cd my-app
npm run dev        # or: bun run dev
```

**3. ターミナルに表示されたアドレスを開きます。**

```
  raiko.js 1.0.3 dev

  - Local:    http://localhost:3000
  - Network:  http://192.168.0.10:3000

  ready in 240 ms  (save a file to reload)
```

| 選んだもの | 開くアドレス | そこで動くもの |
| --- | --- | --- |
| Raiko Pages（デフォルト） | http://localhost:3000 | ページ、API、ソケット、管理画面を 1 つのサーバーで提供 |
| React、Vue、Svelte、Solid、Preact | http://localhost:5173 | Vite。Raiko のバックエンドが同じポートの中で動作 |

次のステップが書かれたスタートページが表示されます。そこに書かれているファイル（`app/page.tsx`、Vite テンプレートなら `web/src/App.tsx`）を編集して保存すると、ページがリロードされます。

新しいアプリで使える便利なアドレス：`/api/hello`（API ルート）、`/docs`（スキーマから生成される API ドキュメント）、`/health`。選択した場合は `/admin`、`/login`、`/_raiko/mail`（メールのプレビュー）も使えます。

**スマートフォンで開く。** スマートフォンを同じ Wi-Fi に接続し、Network のアドレスを使います。

**別のポートを使う。** `PORT=4000 npm run dev`（Raiko Pages）、または `npm run dev -- --port 4000`（Vite テンプレート）。

**ポートがすでに使用中の場合。** `error[RK0706]: port 3000 is already in use` と表示されます。もう一方のサーバーを停止するか、上記の方法で別のポートを指定してください。

**本番環境。** `npm run build` のあと `npm run start` を実行すると、同じアプリが `NODE_ENV=production` で、`PORT` で指定したポート（デフォルトは 3000）から配信されます。

## 30秒ツアー

ひとつのスキーマから、バリデーション、型、OpenAPI ドキュメントを備えた API を作れます。

```ts
import { Raiko, t } from 'raiko.js'

const app = new Raiko()
  .get('/', 'Hello')
  .get('/users/:id', ({ params }) => ({ id: params.id }))
  .post('/users', ({ body, status }) => status(201, { id: 1, ...body }), {
    body: t.Object({ email: t.String({ format: 'email' }), name: t.String({ minLength: 2 }) }),
  })

app.listen(3000)
export default app
```

ページは非同期のサーバーコンポーネントです。データベースを読み込み、明示しない限り JavaScript はクライアントに送信されません。

```tsx
// app/blog/[slug]/page.tsx
import { notFound } from 'raiko.js/server'
import { db } from '../../../db'

export const revalidate = 60
export async function generateMetadata({ params }) {
  return { title: params.slug }
}

export default async function Post({ params }) {
  const post = await db.posts.findUnique({ where: { slug: params.slug } })
  if (!post) notFound()
  return <article><h1>{post.title}</h1><p>{post.body}</p></article>
}
```

クライアントは、すべてのルート、パラメーター、ボディ、レスポンスを把握しています。

```ts
import { client } from 'raiko.js/client'
import type { App } from './server'

const api = client<App>('https://api.example.com')
const { data, error } = await api.post('/users', { body: { email: 'ana@raiko.dev', name: 'Ana' } })
//      ^ { id: number; email: string; name: string }    error.status is 422 with the exact field
```

## 目次

- [Raiko を選ぶ理由](#raiko-を選ぶ理由)
- [ルーティングとハンドラー](#ルーティングとハンドラー)
- [バリデーション](#バリデーション)
- [ライフサイクルフック](#ライフサイクルフック)
- [ステートとデコレーターとプラグイン](#ステートとデコレーターとプラグイン)
- [レスポンスとストリーミング](#レスポンスとストリーミング)
- [アプリルーター](#アプリルーター)
- [保護されたページ](#保護されたページ)
- [コンポーネント](#コンポーネント)
- [型付きクライアントとフック](#型付きクライアントとフック)
- [WebSocket](#websocket)
- [認証と 2FA](#認証と-2fa)
- [管理パネル](#管理パネル)
- [メール](#メール)
- [多言語対応](#多言語対応)
- [組み込みプラグイン](#組み込みプラグイン)
- [修正方法を教えてくれるエラー](#修正方法を教えてくれるエラー)
- [あらゆるフロントエンド](#あらゆるフロントエンド)
- [デプロイ](#デプロイ)
- [セキュリティ](#セキュリティ)
- [ベンチマーク](#ベンチマーク)
- [他との比較](#他との比較)
- [Next.js の課題を解決するポイント](#nextjs-の課題を解決するポイント)
- [テスト](#テスト)

## Raiko を選ぶ理由

| | |
| --- | --- |
| **Next.js のようなアプリルーター** | `page`、`layout`、`loading`、`error`、`not-found`、`forbidden`、`unauthorized`、`route`、`socket` の各ファイル、メタデータ、フォームアクション、ISR に対応。 |
| **React 不要のサーバーコンポーネント** | 非同期 TSX を文字列、または `<Suspense>` を使ったストリームとしてレンダリング。クライアント側の JavaScript はデフォルトでゼロ。 |
| **ビルド不要のインタラクション** | TSX に `v-data` と `v-on:click` を書くだけで、そのページにだけ Voodoo.js が追加されます。 |
| **サーバーからクライアントまで型がつながる** | params、query、body、すべてのレスポンスステータスが `client<App>()` に伝わります。コード生成は不要です。 |
| **すべてのランタイムで WebSocket** | Bun、Node（依存パッケージなしの独自 RFC 6455 実装）、Deno、Workers で、ルームとバリデーションに対応。 |
| **暗号化メッセージ** | `encrypt: true` を指定すると、ECDH による鍵交換と AES-GCM（方向ごとに別の鍵）を有効にし、リプレイ攻撃も防ぎます。 |
| **P2P** | WebRTC のシグナリングと、データチャネルやメディア向けのメッシュクライアント。 |
| **認証** | PKCE 対応の OAuth（GitHub、Google、Discord、GitLab、任意の OAuth 2）、PBKDF2 によるクレデンシャル認証、TOTP 2FA、署名付き JWT セッション。 |
| **管理パネル** | CRUD、検索、並べ替え、ページネーションを、ロールとアクションごとの権限付きで提供。Kastor、Prisma、Drizzle に対応。 |
| **メール** | TSX で書くテンプレートとライブプレビュー。Resend、Postmark、SendGrid、SMTP で送信できます。 |
| **Rust のようなエラー** | すべてのエラーにコード、ファイルと行番号、該当ソースの抜粋、`help:` 行が付きます。 |
| **高速** | ルートごとにコンパイルされる高速パスと Bun のネイティブルーター。[ベンチマーク](#ベンチマーク)をご覧ください。 |
| **壊すつもりでテスト済み** | 113 件のテスト、340 万回を超える自動生成のプロパティチェック、2 回のセキュリティ監査、11 のテンプレートをエンドツーエンドで検証。 |

## ルーティングとハンドラー

```ts
new Raiko()
  .get('/', 'static text')                       // constant: served by Bun's native router, no JS per request
  .get('/users/:id', ({ params }) => params.id)  // params are typed from the path
  .get('/files/*', ({ params }) => params['*'])  // wildcard
  .get('/archive/:year?', ({ params }) => params.year ?? 'all')
  .group('/v1', (v1) => v1.get('/health', 'ok'))
  .all('/echo', ({ request }) => request.method)
  .route('PROPFIND', '/dav', () => 'custom method')
  .mount('/legacy', otherFetchHandler)           // mount Hono, another app, any fetch handler
```

ルーターは基数木（radix tree）で、静的パス向けにハッシュマップを前段に置いています。バックトラックにより最も具体的なルートが優先され、`HEAD`、`OPTIONS`、`Allow` ヘッダー付きの `405` も自動で処理されます。

## バリデーション

`t` は完全な型推論つきでスキーマを組み立てます。params、query、フォームの文字列は自動で型変換され、問題があれば該当箇所のパスを正確に報告します。

```ts
import { t } from 'raiko.js'

const User = t.Object({
  email: t.String({ format: 'email' }),
  age: t.Optional(t.Integer({ minimum: 13 })),
  tags: t.Array(t.String(), { maxItems: 10 }),
  role: t.Enum(['user', 'admin']),
})
```

Zod、Valibot、ArkType も Standard Schema を通じて使えます。`t` のスキーマを渡せる場所には、どこにでも渡せます。

バリデーションに失敗すると、RFC 9457 の problem details 形式で `422` を返します。

```json
{ "status": 422, "detail": "body.email: Expected a valid email", "errors": [{ "path": ["email"], "on": "body" }] }
```

## ライフサイクルフック

`onRequest`、`onParse`、`onTransform`、`derive`、バリデーション、`resolve`、`onBeforeHandle`、ハンドラー、`onAfterHandle`、`mapResponse`、`onAfterResponse`、`onError` の順に実行されます。フックは、その後に登録されたルートに適用されます。`'global'` を渡すと、プラグインを利用するアプリ側にも適用されます。

```ts
app
  .derive(({ headers }) => ({ token: headers.authorization?.slice(7) }))
  .onBeforeHandle(({ token }) => (token ? undefined : new Response('Unauthorized', { status: 401 })))
  .get('/me', ({ token }) => ({ token }))
```

## ステートとデコレーターとプラグイン

```ts
const db = new Raiko({ name: 'db' }).decorate('db', createDb()).state('hits', 0)

const app = new Raiko()
  .use(db)                                 // deduplicated by name
  .get('/hits', ({ store }) => ++store.hits)
  .get('/users', ({ db }) => db.users.findMany())
```

## レスポンスとストリーミング

何でも返せます。オブジェクトは JSON、文字列はテキスト、JSX は HTML、ジェネレーターは Server Sent Events になり、`Blob`、`File`、`ReadableStream`、`Response` はそのまま返されます。`status(201, body)` でステータスコードを設定でき、クライアントの型もステータスごとに決まります。

```ts
import { sse } from 'raiko.js'

app.get('/ticks', async function* () {
  for (let i = 0; i < 5; i++) yield sse({ i }, { event: 'tick' })
})
```

## アプリルーター

```
app/
  layout.tsx            root layout, metadata
  page.tsx              /
  loading.tsx           streamed fallback while pages load
  error.tsx             error boundary
  not-found.tsx         404
  forbidden.tsx         403
  blog/[slug]/page.tsx  /blog/:slug
  docs/[...path]/page.tsx
  (marketing)/about/page.tsx   route group, not in the URL
  api/users/route.ts    export GET, POST...
  chat/socket.ts        WebSocket
middleware.ts
```

```ts
import { Raiko } from 'raiko.js'
import { appRouter } from 'raiko.js/app'

const app = new Raiko().use(await appRouter({ dir: './app' }))
```

ページは `params` と `searchParams` を受け取り、`metadata` または `generateMetadata`、キャッシュ付きレンダリング用の `revalidate`、フォーム用の `actions` をエクスポートできます（`<Form action="like">` は `?/like` に POST します）。どのコンポーネントの中でも `headers()`、`cookies()`、`usePathname()`、`useParams()`、`useSearchParams()`、`currentUser()`、`notFound()`、`redirect()`、`forbidden()`、`unauthorized()` が使えます。

`sitemap.xml` と `robots.txt` はページから自動生成されます。開発中は、すべてのページでエラーオーバーレイ、DevTools バッジ（ルート、params、レンダリング時間、キャッシュ）、アクセシビリティチェッカーが利用できます。

## 保護されたページ

```tsx
// app/dashboard/page.tsx
export const auth = true                 // signed in users only
export default function Dashboard() { ... }

// app/admin/layout.tsx
export const roles = ['admin']           // every page under app/admin
```

```ts
appRouter({ getUser: async (ctx) => (await auth.getSession(ctx.request))?.user })
```

サインインしていないユーザーは `/login?callbackUrl=...`（または独自の `unauthorized.tsx`）に移動します。必要なロールを持たないユーザーには、ステータス 403 で `forbidden.tsx` が返されます。

## コンポーネント

プリフェッチ対応の `<Link>`、`srcset`、遅延読み込み、sharp（インストールされている場合）によるリサイズに対応した `<Image>`、読み込み戦略を選べる `<Script>`、そして `<Head>`、`<JsonLd>`、`<SkipLink>`、`<Form>` を提供します。

```tsx
import { Image, Link, JsonLd } from 'raiko.js/components'

<Image src="/hero.png" alt="Product screenshot" width={1200} height={630} priority />
```

## 型付きクライアントとフック

```ts
const api = client<App>('', { retry: 2, timeout: 10_000, headers: () => ({ authorization: `Bearer ${token}` }) })
```

クエリ、ミューテーション、ソケット向けの React と Vue のフックがあります。

```tsx
import { useQuery, useSocket } from 'raiko.js/react'   // or 'raiko.js/vue'

const users = useQuery(() => api.get('/users'), { key: 'users' })
const chat = useSocket(() => api.ws('/chat'), (msg) => setMessages((m) => [...m, msg]))
```

## WebSocket

```ts
app.ws('/chat/:room', {
  body: t.Object({ text: t.String({ maxLength: 500 }) }),
  encrypt: true,
  open: (ws) => ws.subscribe(ws.data.params.room),
  message: (ws, msg) => ws.publish(ws.data.params.room, { from: ws.id, text: msg.text }),
})
```

ブラウザ側のクライアントは、バックオフ付きで自動再接続し、オフライン中のメッセージをキューに溜め、鍵交換も処理します。`encrypt: true` の場合、鍵は ECDH P-256 で合意され、方向ごとに HKDF から独立した AES-GCM 256 の鍵が導出されます。ノンスにはフレームカウンターを使うため、再送、順序の入れ替え、反射されたフレームは拒否されます。この仕組みは TLS（`wss://`）の上で動作し、メッセージの内容をプロキシやログから守ります。ただし、ユーザー自身のブラウザからは守れません。

WebRTC による P2P：

```ts
import { signaling } from 'raiko.js/p2p'
app.use(signaling({ path: '/p2p/:room' }))

// browser
import { joinRoom } from 'raiko.js/p2p/client'
const room = joinRoom(api.ws('/p2p/lobby'))
room.on('message', (from, data) => console.log(from, data))
room.send({ hi: true })
```

## 認証と 2FA

```ts
import { raikoAuth, GitHub, Google, Credentials, verifyPassword } from 'raiko.js/auth'

export const auth = raikoAuth({
  secret: process.env.AUTH_SECRET!,
  providers: [
    GitHub({ clientId, clientSecret }),
    Credentials({ authorize: async ({ email, password }) => /* your lookup */ null }),
  ],
  twoFactor: { getSecret: (user) => user.totpSecret },
})

app.use(auth.plugin).get('/me', ({ auth }) => auth?.user, { beforeHandle: auth.protect })
```

OAuth は PKCE と署名付き state を使います。パスワードは PBKDF2 SHA-256 で、反復回数は 210,000 回です。TOTP は Google Authenticator、Authy、1Password で利用でき、サインイン 1 回につき 5 回まで試行でき、使用済みのコードは拒否されます。`generateTotpSecret()`、`totpUri()`、`recoveryCodes()` を使えば、セットアップ画面を簡単に作れます。

## 管理パネル

```ts
import { admin, modelAdapter } from 'raiko.js/admin'

app.use(admin({
  auth: ({ auth }) => auth?.user.role ?? null,
  resources: {
    users: {
      adapter: modelAdapter(db.users, { searchable: ['email'] }),
      fields: ['id', 'email', 'name', 'role'],
      hidden: ['passwordHash'],
      permissions: { admin: '*', support: ['read', 'update'], viewer: ['list'] },
    },
  },
}))
```

各アクション（`list`、`read`、`create`、`update`、`delete`）は個別に権限が確認されます。そのため、サポート担当のロールには、ユーザーの一覧表示や削除はできないまま、ユーザー情報の修正だけを許可できます。`modelAdapter` は Kastor と Prisma に、`drizzleAdapter` は Drizzle に対応しています。

## メール

```tsx
// emails/welcome.tsx
/** @jsxImportSource raiko.js */
export default function Welcome({ name }: { name: string }) {
  return <h1>Welcome, {name}</h1>
}
Welcome.subject = (p) => `Welcome, ${p.name}`
Welcome.preview = { name: 'Ana' }
```

```ts
import { createMailer, resend } from 'raiko.js/mail'

const mailer = createMailer({ from: 'hi@my.app', transport: resend({ apiKey }), templates: { welcome: Welcome } })
await mailer.send({ to: 'ana@x.io', template: 'welcome', props: { name: 'Ana' } })
app.use(mailer.preview())   // /_raiko/mail lists and renders every template
```

すべてのメールに対してプレーンテキスト版が自動生成されます。テンプレートは、React Email、Vue、または任意の文字列から作った HTML を返すこともできます。

## 多言語対応

```ts
import { createI18n } from 'raiko.js/i18n'

const i18n = createI18n({ en, 'pt-BR': ptBR }, { fallback: 'en', cookie: 'locale' })
i18n.t('pt-BR', 'cart.items', { count: 3 })   // "3 itens", plurals with Intl.PluralRules
```

キーはフォールバック用の辞書から型付けされます。ロケールの判定には、URL のプレフィックス、Cookie、`Accept-Language` を使います。

## 組み込みプラグイン

`raiko.js/plugins` から利用できます：`cors`、`secureHeaders`、`rateLimit`、`csrf`、`logger`、`requestId`、`compress`、`etag`、`responseCache`、`health`、`staticFiles`、`openapi`（OpenAPI 3.1。ドキュメントページは `/docs`）。

## 修正方法を教えてくれるエラー

```
error[RK0104]: two routes use different param names at the same position
  --> app/blog/[slug]/page.tsx
   |
 3 |   app/blog/[id]/page.tsx
   |            ^^^^ already declared as [slug]
   |
   = help: rename the folder to [slug], or move one of the pages
```

コード付きのエラー（`RK0100` 以降）には、それぞれ[エラーリファレンス](https://kwy404.github.io/Raiko.js/docs/errors.html)にページがあります。

## あらゆるフロントエンド

Raiko Pages はサーバー側でレンダリングされます。シングルページアプリの場合は、Vite プラグインが Vite の開発サーバーの中でバックエンドを動かすため、React、Vue、Svelte、Solid、Preact が API と同じポートを共有できます。

```ts
// vite.config.ts
import react from '@vitejs/plugin-react'
import { raiko } from 'raiko.js/vite'

export default { plugins: [react(), raiko({ entry: './server/index.ts' })] }
```

本番ビルドはミニファイと難読化が行われ、ソースマップは出力されません。難読化は読み解く手間を増やすだけで、読まれること自体を防ぐものではありません。シークレットやルールは、必ずサーバー側に置いてください。

## デプロイ

| ターゲット | 方法 |
| --- | --- |
| Bun、Node、Deno | `app.listen(3000)`、または `raiko build` のあと `raiko start` |
| マルチコア | `app.listen(3000, { cluster: true })`：同じポートでコアごとに 1 プロセスを起動 |
| Vercel | `api/index.ts` に `export default { fetch: app.fetch }`（インストーラーが生成します） |
| Cloudflare Workers | `export default { fetch: app.fetch }`、`wrangler deploy` |
| Docker | インストーラーが、root 以外で動作するマルチステージの `Dockerfile` を生成します |

`raiko deploy` は、プロジェクトの内容からデプロイ先を自動で選びます。

## セキュリティ

攻撃を受けても崩れないデフォルト設定です。それぞれにテストがあります。

- HTML はあらゆる場所でエスケープされ、属性名とタグ名は検証されます。
- query、Cookie、フォームのパースでは、プロトタイプを持たない（null prototype の）オブジェクトを使います（プロトタイプ汚染を防止）。
- 静的ファイルと画像エンドポイントは、パストラバーサルを拒否します。
- Cookie には署名でき、署名のエンコード方式は 1 つの正規形に統一されています。
- `cors({ credentials: true })` は、オリジンを明示したリストがないと動作を拒否します。
- サインイン後やフォームアクション後のリダイレクトは、自サイト内に限定されます。
- ボディのサイズ制限は、チャンク形式やマルチパートのアップロードにも適用されます。
- レスポンスのバリデーションエラーで、サーバー内部のデータがクライアントに送られることはありません。
- キャッシュが、あるユーザーのレスポンスを別のユーザーに返すことはありません。
- レートリミッターは、明示的に指定しない限り `X-Forwarded-For` を信頼しません。

独立した 2 回の監査で、このリリースの前に 21 件の問題が見つかりました。すべて修正済みで、それぞれ攻撃を再現するテストがあります。脆弱性は [SECURITY.md](../SECURITY.md) の手順で報告してください。

## ベンチマーク

1 秒あたりのリクエスト数で、数値が大きいほど高速です。どのフレームワークでも同じ 3 つのルートを、Bun 上で、autocannon による実際の HTTP 通信（64 接続、パイプライン 4）で計測し、3 ラウンドの中央値を採用しています。

<!-- bench:start -->
| Server rendered page | Raiko.js (Bun) | Raiko.js (Node) | Next.js 15 (Node) |
| --- | ---: | ---: | ---: |
| req/s | 8,910 | 3,737 | 155 |

| Route | Raiko.js | Elysia 1.4 | Hono 4.13 |
| --- | ---: | ---: | ---: |
| text | 99,040 | 83,192 | 63,920 |
| params + json | 66,943 | 75,723 | 60,477 |
| json body | 51,136 | 53,168 | 47,029 |

AMD EPYC 9J45, 1 vCPU, 1.9 GB RAM, Linux 6.8, Bun 1.4.4, Node 22.23. autocannon -c 64 -p 4, median of 3 rounds.
<!-- bench:end -->

補足：計測マシンの vCPU は 1 つのため、負荷生成ツールとサーバーが同じ CPU を共有しており、数値は実際より圧縮されています。静的ルートでは、Raiko も Elysia も JavaScript を実行せずに Bun のネイティブルーターから応答するため、上限で並びます。ご自身の環境で `bun bench/http.ts` を実行してみてください。

## 他との比較

| | Raiko.js | Elysia | Next.js | Hono |
| --- | --- | --- | --- | --- |
| ランタイム | Bun、Node、Deno、Workers、Vercel | Bun 優先 | Node、Vercel | すべて |
| アプリルーター、レイアウト、loading、error | あり | なし | あり | なし |
| サーバーコンポーネント | あり（React 不要） | なし | あり | JSX のみ |
| 型付きクライアント | あり | あり（Eden） | Server Actions | あり（RPC） |
| すべてのランタイムで WebSocket | あり | Bun | なし | アダプターによる |
| 暗号化された WebSocket メッセージ | あり | なし | なし | なし |
| OAuth と 2FA の認証 | 組み込み | プラグイン | NextAuth | ミドルウェア |
| 権限付きの管理パネル | 組み込み | なし | なし | なし |
| プレビュー付きメールテンプレート | 組み込み | なし | なし | なし |
| エコシステムの規模 | 新しい | 成長中 | 非常に大きい | 大きい |

## Next.js の課題を解決するポイント

- **ページと API を 1 つのプロセスで。** バックエンドを別に用意する必要も、型を二重管理する必要もありません。
- **サーバー側で React は不要。** ページは TSX を返す、ごく普通の非同期関数です。
- **本物の WebSocket。** Next.js には WebSocket サーバーがありませんが、Raiko はすべてのランタイムで備えています。
- **予測しやすいキャッシュ。** `revalidate` をエクスポートしたページだけがキャッシュされ、ユーザーごとに異なるリクエストがキャッシュされることはありません。
- **どこでも動く。** 同じアプリを、アダプター用の別プロジェクトなしで Bun、Node、Deno、Workers、Vercel にデプロイできます。
- **対処できるエラー。** ミニファイされたスタックトレースではなく、修正方法つきのコード付きエラーを返します。
- **認証、管理画面、メールが標準装備。** どのプロダクトにも必要な機能を、別々のライブラリとして組み合わせる必要はありません。

## テスト

```ts
const res = await app.request('/users', { json: { email: 'a@b.co', name: 'Ana' } })
expect(res.status).toBe(201)
```

サーバーもポートも不要です。`app.request()` と `app.fetch()` が、ライフサイクル全体をメモリ上で実行します。

## kwy404 のその他のプロジェクト

| プロジェクト | 概要 |
| --- | --- |
| [Voodoo.js](https://github.com/kwy404/Voodoo.js) | ビルド不要で、素の HTML の中に JSX を書けます。Raiko Pages のインタラクションに使われています |
| [Monsoon](https://github.com/kwy404/monsoon) | ビルド不要のユーティリティファースト CSS。1 色からテーマを作れます |
| [glyphfox](https://github.com/kwy404/glyphfox) | あらゆるフレームワークで使える、形が変化するアイコン |
| [Kastor](https://github.com/kwy404/kastor) | ほとんどのデータベースに対応した TypeScript ORM |
| [a11ymedic](https://github.com/kwy404/a11ymedic) | 修正方法まで説明してくれるアクセシビリティチェッカー |
| [cookieowl](https://github.com/kwy404/cookieowl) | トラッカーを確実にブロックする、LGPD と GDPR に対応した Cookie 同意ツール |
| [installkite](https://github.com/kwy404/installkite) | あらゆるウェブサイトをインストール可能にし、オフラインでも動作させます |
| [edgegoat](https://github.com/kwy404/edgegoat) | JavaScript 向けのエッジケース用テスト入力 |

**ウェブサイト。** [Raiko.js のウェブサイト](https://kwy404.github.io/Raiko.js/ja/)は、[Monsoon](https://github.com/kwy404/monsoon)、[Voodoo.js](https://github.com/kwy404/Voodoo.js)、[glyphfox](https://github.com/kwy404/glyphfox) で作られており、英語、ポルトガル語、スペイン語、日本語に対応しています。

## 作者

**Alexandre Kohler** ([GitHub](https://github.com/kwy404)) が作成しました。

## ライセンス

[MIT](../LICENSE)
