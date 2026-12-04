// One version for the scripts and stylesheets the site pages load: the first 10 hex characters of a
// sha256 over their sources. Pages ask for them with ?v=<version>, so a browser that cached an old
// site.js or site.css never runs it against new markup. CRLF line endings are ignored while hashing.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const FILES = ['../site.css', '../site.js', '../docs/docs.css', '../video/post.js']

export const ASSET_VERSION = (() => {
  const h = createHash('sha256')
  for (const rel of FILES) h.update(readFileSync(new URL(rel, import.meta.url), 'utf8').replace(/\r\n/g, '\n'))
  return h.digest('hex').slice(0, 10)
})()
