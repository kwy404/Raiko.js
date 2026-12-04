# Raiko.js website: design note

## Concept: Raiko Tower

A 1930s Art Deco power tower. A full stack framework is drawn as a Streamline skyscraper: every floor
is one layer of the stack (pages, API, sockets, auth, admin, mail), and Raiko, the fox with the
lightning ear, stands on the spire and catches the bolt that powers the whole building. The page reads
like a ride up the tower: the lobby (quick start), the floors (features), the riser (request flow), the
elevator panel (code), the lobby directory (project files), the power room (benchmarks), the
inspection plaques (security) and the observation deck (call to action).

## Type

- Display: **Big Shoulders Display** 800 and 900, tall, condensed, uppercase for floor numbers and
  headlines, tracking slightly open like lettering cut in a building facade.
- Text: **Josefin Sans** 400 and 600, geometric with a 1920s accent; eyebrows in uppercase with wide
  tracking.
- Mono: **Azeret Mono** 400 and 600 for code, terminals and meter readouts.
- Japanese pages fall back to the system Japanese gothic (Hiragino, Yu Gothic, Noto Sans JP).

## Palette

| Token | Night (dark) | Day poster (light) |
| --- | --- | --- |
| paper | lacquer night `#0f1424` | ivory `#f3ead6` |
| ink | ivory `#f3ead6` | lacquer `#161a2a` |
| jade | `#3fae95` | `#1d6e5e` |
| copper | `#e08a56` | `#b0552a` |
| brass hairlines | `#b99a5b` | `#9b7a3c` |
| arc | `#8fe9ff` | `#2a7fa3` |
| sky | navy to violet night | peach sunburst `#f2c9a5` |

## Grid and ornament

- A centered 1200 px column with a 6 column grid; sections are framed by thin double brass rules and
  stepped (ziggurat) corners instead of rounded cards.
- Ornaments: sunburst fans, chevron friezes, stepped setbacks, fluted pilasters. All are CSS gradients
  or inline SVG, no raster images.

## Hero

The tower illustration (hand written SVG) on the right, sunburst sky behind it, Raiko on the spire with
the bolt. Six floors are labeled with the stack layers and their windows light floor by floor when the
bolt strikes. Left: the headline in Big Shoulders, the lede, two CTAs and the install plaque with copy
feedback.

## Motion

- The bolt strikes on load and when the primary CTA is hovered; power runs down the conduit and lights
  each floor in turn.
- Searchlights sweep slowly behind the tower at night; the sun fan turns slowly by day.
- Sections reveal by rising from their floor line. Everything is off under prefers-reduced-motion.

## Three signature interactions

1. **Elevator dial.** A semicircular floor indicator in the header; its copper needle follows the
   section you are reading and the floor letter beside it changes (L, 1 to 8, R). Inside the floors
   section a brass elevator car rides the central shaft as you scroll. Both are decoration; the nav
   links next to the dial stay the accessible way to move between floors.
2. **Elevator call panel.** The code example tabs are round brass call buttons (WAI-ARIA tabs with
   arrow keys, Home and End); the preview is the car window.
3. **Lobby directory.** The project tree is a felt letterboard with white set-in letters; hovering or
   focusing a row lights its lamp.

## Build

`node site/src/build-site.mjs` writes the four landing pages (en at the root, pt, es and ja in their
folders) from `site/src/build-site.mjs` and `site/i18n/*.json`, plus 404.html, the video page,
sitemap.xml, robots.txt, logo.svg, og.svg and the README banners. `node site/src/og-png.mjs` renders
og.png with a local Chrome or Edge. `bun site/build-docs.ts` writes the docs pages from the four
READMEs. Drawings live in `site/src/art.mjs`; glyphfox icons are inlined at build time.

## Controls

No native control is visible: the language picker is a WAI-ARIA menu button, the theme control is a switch,
tabs are tabs, the FAQ is a disclosure list, the scrollbar is themed. All are Voodoo.js islands that
follow the WAI-ARIA patterns. Icons come from glyphfox, inlined at build time and set in brass tiles.

## Light and dark

Night is the tower lit against a lacquer sky with searchlights. Day is a travel poster: ivory paper,
peach sunburst sky, the tower in jade and copper with dark windows. Both are set from `data-theme` on
`<html>` (what Monsoon reads), and the page forbids forced dark with `color-scheme: only light` or
`only dark` once the theme is known.
