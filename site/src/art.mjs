// Hand written SVG illustrations for the Raiko Tower website. Colors come from classes styled in
// site.css, so every drawing follows the light or dark theme. All drawings are decorative or carry
// their own accessible name through the caller.

// Raiko, the fox with a lightning ear, holding a lightning rod. Drawn on the mascot's 240 x 260 grid.
export function raiko(p, { rod = true } = {}) {
  return `<g class="rk-raiko">
    <defs>
      <linearGradient id="${p}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a3c"/><stop offset="1" stop-color="#ea5f1a"/></linearGradient>
      <linearGradient id="${p}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe78a"/><stop offset="1" stop-color="#f5bf2a"/></linearGradient>
      <linearGradient id="${p}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3352"/><stop offset="1" stop-color="#151a2e"/></linearGradient>
    </defs>
    ${rod ? `<path d="M52 176 30 -46" stroke="#cfa253" stroke-width="7" stroke-linecap="round"/><path d="M52 176 30 -46" stroke="#fff3cf" stroke-width="2" stroke-linecap="round" opacity=".7"/><circle cx="30" cy="-48" r="9" fill="#cfa253"/><circle cx="28" cy="-51" r="3.5" fill="#fff8e0"/>` : ''}
    <path d="M170 210c40-6 62-34 56-70-10 22-30 30-48 30 10 12 6 30-8 40z" fill="url(#${p}h)"/>
    <path d="M214 150c-6 14-16 22-28 26 6 4 10 10 10 16 14-8 20-24 18-42z" fill="#fff5e6"/>
    <path d="M82 196c0-20 17-34 38-34s38 14 38 34v30c0 8-6 14-14 14H96c-8 0-14-6-14-14z" fill="url(#${p}c)"/>
    <path d="M100 172h40l-6 10h-28z" fill="#cfa253" opacity=".9"/>
    <path d="M120 184v52" stroke="#cfa253" stroke-width="2" opacity=".6"/>
    <path d="M104 240v12M136 240v12" stroke="#151a2e" stroke-width="10" stroke-linecap="round"/>
    ${rod ? `<path d="M90 186c-14-4-26-6-36-12" stroke="url(#${p}c)" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="52" cy="174" r="9" fill="#ffe8d6"/>` : ''}
    <path d="M78 176c26 12 58 12 84 0l4 14c-28 14-64 14-92 0z" fill="url(#${p}b)"/>
    <path d="M150 186l26 26-10 4-8-12-4 18-10-2 4-22z" fill="url(#${p}b)"/>
    <path d="M58 70 50 18 96 48z" fill="url(#${p}h)"/>
    <path d="M62 60 58 32 84 50z" fill="#fff5e6"/>
    <path d="M150 46 188 10 176 44 196 40 160 82 170 54z" fill="url(#${p}b)" stroke="#e0a400" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="120" cy="112" rx="70" ry="64" fill="#ffe8d6"/>
    <path d="M60 132c4 22 26 40 60 42-30-6-50-22-60-42z" fill="#f3cdb4" opacity=".7"/>
    <path d="M50 108c-4-40 26-66 70-66s76 26 70 66c-10-18-22-26-34-28 4 8 4 16 0 22-10-14-26-22-44-22 2 8 0 16-6 22-6-12-16-18-28-18-10 6-20 14-28 24z" fill="url(#${p}h)"/>
    <path d="M78 62c14-12 30-16 46-15" stroke="#ffc48a" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>
    <ellipse cx="94" cy="120" rx="11" ry="14" fill="#1f1f2e"/>
    <ellipse cx="146" cy="120" rx="11" ry="14" fill="#1f1f2e"/>
    <circle cx="98" cy="114" r="4.5" fill="#fff"/><circle cx="150" cy="114" r="4.5" fill="#fff"/>
    <circle cx="90" cy="126" r="2" fill="#ffd23f"/><circle cx="142" cy="126" r="2" fill="#ffd23f"/>
    <ellipse cx="78" cy="138" rx="9" ry="5" fill="#ff9aa2" opacity=".6"/><ellipse cx="162" cy="138" rx="9" ry="5" fill="#ff9aa2" opacity=".6"/>
    <path d="M110 140q10 9 20 0" fill="none" stroke="#1f1f2e" stroke-width="3" stroke-linecap="round"/>
  </g>`
}

const BOLT = 'M13 2 4 14h7l-1 8 9-12h-7l1-8z'

// The hero: Raiko Tower. Six labeled floors, sunburst sky, searchlights, a bolt on the spire.
export function tower() {
  const W = 560
  const tiers = [
    // [x0, x1, yTop, yBottom, floors (top first)]
    [214, 346, 262, 362, ['06', 'MAIL'], ['05', 'ADMIN']],
    [188, 372, 362, 462, ['04', 'AUTH'], ['03', 'SOCKETS']],
    [160, 400, 462, 562, ['02', 'API'], ['01', 'PAGES']],
  ]
  let floors = ''
  let labels = ''
  let n = 0
  for (const [x0, x1, y0, , ...fl] of tiers) {
    // body, shaded right side, fluted piers and floor slabs
    const w = x1 - x0
    floors += `<rect class="rk-t-body" x="${x0}" y="${y0}" width="${w}" height="100"/>`
    floors += `<rect class="rk-t-side" x="${x1 - w * 0.28}" y="${y0}" width="${w * 0.28}" height="100"/>`
    floors += `<path class="rk-t-trim" d="M${x0} ${y0}h${w}M${x0} ${y0 + 50}h${w}" stroke-width="2"/>`
    floors += `<path class="rk-t-flute" d="M${x0 + 5} ${y0 + 4}v92M${x0 + 9} ${y0 + 4}v92M${x1 - 5} ${y0 + 4}v92M${x1 - 9} ${y0 + 4}v92"/>`
    fl.forEach(([num, name], i) => {
      const fy = y0 + i * 50
      const floorNo = 6 - n
      // windows: two banks either side of the central riser
      const span = (w - 46) / 2
      const cols = Math.max(3, Math.floor(span / 15))
      const gap = span / cols
      for (const bank of [x0 + 16, x0 + w / 2 + 7]) {
        for (let c = 0; c < cols; c++) {
          const wx = bank + c * gap + (gap - 8) / 2
          floors += `<rect class="rk-win" style="--f:${floorNo}" x="${wx.toFixed(1)}" y="${fy + 11}" width="8" height="28" rx="4"/>`
        }
      }
      const ly = fy + 25
      labels += `<g class="rk-plaque" style="--f:${floorNo}"><path class="rk-t-lead" d="M${x1 + 4} ${ly}H452"/><circle class="rk-t-dot" cx="${x1 + 4}" cy="${ly}" r="3"/><rect class="rk-t-plate" x="452" y="${ly - 13}" width="100" height="26" rx="2"/><text class="rk-t-num" x="462" y="${ly + 5}">${num}</text><text class="rk-t-name" x="486" y="${ly + 5}">${name}</text></g>`
      n++
    })
  }
  // sunburst behind the crown
  let rays = ''
  for (let i = 0; i < 18; i++) {
    const a0 = Math.PI + (i / 18) * Math.PI
    const a1 = a0 + Math.PI / 36
    const R = 420
    rays += `<path d="M280 270L${(280 + Math.cos(a0) * R).toFixed(1)} ${(270 + Math.sin(a0) * R).toFixed(1)}L${(280 + Math.cos(a1) * R).toFixed(1)} ${(270 + Math.sin(a1) * R).toFixed(1)}z"/>`
  }
  // a skyline of smaller deco buildings behind
  const far = [[18, 520, 52], [64, 470, 40], [100, 540, 40], [420, 500, 44], [462, 452, 40], [500, 530, 50]]
    .map(([x, y, w]) => `<path d="M${x} 640V${y + 14}h${w * 0.2}v-14h${w * 0.6}v14h${w * 0.2}V640z"/>`).join('')
  const farWin = [[30, 540], [30, 560], [76, 490], [76, 520], [112, 560], [432, 520], [474, 470], [474, 500], [512, 550], [512, 580]]
    .map(([x, y], i) => `<rect x="${x}" y="${y}" width="6" height="10" rx="1" style="--i:${i}"/>`).join('')
  return `<svg class="rk-tower" viewBox="0 0 ${W} 660" width="560" height="660" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="rkSkyGlow" cx="50%" cy="41%" r="55%"><stop class="rk-s-glow0" offset="0"/><stop class="rk-s-glow1" offset="1"/></radialGradient>
    <linearGradient id="rkBeam" x1="0" y1="1" x2="0" y2="0"><stop class="rk-s-beam0" offset="0"/><stop class="rk-s-beam1" offset="1"/></linearGradient>
    <radialGradient id="rkSpark" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" class="rk-s-arc"/><stop offset="1" class="rk-s-arc0"/></radialGradient>
    <clipPath id="rkClip"><rect width="${W}" height="660"/></clipPath>
    <radialGradient id="rkFadeG" cx="50%" cy="44%" r="52%"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="rkFade"><rect width="${W}" height="660" fill="url(#rkFadeG)"/></mask>
  </defs>
  <g clip-path="url(#rkClip)">
  <g mask="url(#rkFade)">
  <circle cx="280" cy="270" r="300" fill="url(#rkSkyGlow)"/>
  <g class="rk-rays">${rays}</g>
  <g class="rk-beams"><path class="rk-beam rk-beam-a" d="M196 640 86 0h70z" fill="url(#rkBeam)"/><path class="rk-beam rk-beam-b" d="M364 640 404 0h70z" fill="url(#rkBeam)"/></g>
  <g class="rk-stars"><circle cx="60" cy="90" r="1.4"/><circle cx="120" cy="160" r="1"/><circle cx="500" cy="70" r="1.6"/><circle cx="430" cy="150" r="1"/><circle cx="530" cy="230" r="1.2"/><circle cx="34" cy="250" r="1"/><circle cx="160" cy="40" r="1.2"/><circle cx="380" cy="30" r="1"/></g>
  <g class="rk-far">${far}</g>
  <g class="rk-far-win">${farWin}</g>
  </g>
  <!-- crown: stepped setbacks with arched windows -->
  <path class="rk-t-body" d="M228 262V236h12v-18h12v-16h10v-14h36v14h10v16h12v18h12v26z"/>
  <path class="rk-t-side" d="M300 262V188h-2v14h10v16h12v18h12v26z" opacity=".9"/>
  <path class="rk-t-trim" d="M228 236h104M240 218h80M252 202h56M262 188h36" stroke-width="2"/>
  <path class="rk-arch" d="M266 236v-12a7 7 0 0 1 14 0v12zM283 236v-12a7 7 0 0 1 14 0v12z"/>
  <path class="rk-arch" d="M272 202v-6a4 4 0 0 1 8 0v6zM283 202v-6a4 4 0 0 1 8 0v6z"/>
  <path class="rk-t-trim" d="M280 188v-12" stroke-width="3"/>
  <!-- tiers and floors -->
  ${floors}
  <!-- the riser: power runs down the middle of the tower -->
  <path class="rk-riser" d="M280 180V562"/>
  <path class="rk-current" d="M280 180V562"/>
  <!-- podium and entrance -->
  <path class="rk-t-body" d="M120 660V578h18v-16h284v16h18v82z"/>
  <path class="rk-t-side" d="M372 660V562h50v16h18v82z"/>
  <path class="rk-t-trim" d="M120 578h18M422 578h18M138 562h284" stroke-width="2"/>
  <path class="rk-door" d="M252 660v-46a28 28 0 0 1 56 0v46z"/>
  <g class="rk-fan"><path d="M252 614a28 28 0 0 1 56 0z"/><path d="M280 614 262 594M280 614 280 588M280 614 298 594M280 614 256 606M280 614 304 606"/></g>
  <path class="rk-t-trim" d="M280 616v44" stroke-width="2"/>
  <text class="rk-t-sign" x="280" y="578" text-anchor="middle">RAIKO</text>
  <path class="rk-ground" d="M0 660h${W}"/>
  </g>
  ${labels}
  <!-- cloud, bolt and Raiko on the spire -->
  <g class="rk-cloud"><path d="M92 30h40V18h22V6h40v12h26v12h28v14H92z"/><path class="rk-cloud-hi" d="M114 18h40V6h40" fill="none"/></g>
  <g class="rk-strike">
    <circle cx="242" cy="60" r="36" fill="url(#rkSpark)"/>
    <path class="rk-bolt" d="M196 44 222 48 208 52 236 58 224 60 242 64"/>
  </g>
  <g transform="translate(229.6 82) scale(.42)">${raiko('rkT')}</g>
</svg>`
}

// Power meter for the benchmark: Raiko vs Next.js, needle at 24x.
export function gauge() {
  let ticks = ''
  for (let i = 0; i <= 25; i++) {
    const a = Math.PI + (i / 25) * Math.PI
    const r0 = i % 5 === 0 ? 116 : 124
    ticks += `<path d="M${(160 + Math.cos(a) * r0).toFixed(1)} ${(160 + Math.sin(a) * r0).toFixed(1)}L${(160 + Math.cos(a) * 134).toFixed(1)} ${(160 + Math.sin(a) * 134).toFixed(1)}"${i % 5 === 0 ? ' class="rk-g-major"' : ''}/>`
    if (i % 5 === 0) ticks += `<text x="${(160 + Math.cos(a) * 100).toFixed(1)}" y="${(165 + Math.sin(a) * 100).toFixed(1)}" text-anchor="middle">${i}</text>`
  }
  return `<svg class="rk-gauge" viewBox="0 0 320 200" width="320" height="200" aria-hidden="true" focusable="false">
  <path class="rk-g-face" d="M10 170a150 150 0 0 1 300 0z"/>
  <path class="rk-g-rim" d="M14 166a146 146 0 0 1 292 0" fill="none"/>
  <path class="rk-g-band" d="M${(160 + Math.cos(Math.PI * 1.8) * 140).toFixed(1)} ${(160 + Math.sin(Math.PI * 1.8) * 140).toFixed(1)}A140 140 0 0 1 300 160" fill="none"/>
  <g class="rk-g-ticks">${ticks}</g>
  <g class="rk-needle"><path d="M160 160 154 152 160 34 166 152z"/><circle cx="160" cy="160" r="12"/><circle class="rk-g-cap" cx="160" cy="160" r="5"/></g>
  <text class="rk-g-unit" x="160" y="196" text-anchor="middle">x NEXT.JS</text>
</svg>`
}

// Inspection seal for the security section.
export function seal() {
  let flutes = ''
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2
    flutes += `<path d="M${(80 + Math.cos(a) * 62).toFixed(1)} ${(80 + Math.sin(a) * 62).toFixed(1)}L${(80 + Math.cos(a) * 74).toFixed(1)} ${(80 + Math.sin(a) * 74).toFixed(1)}"/>`
  }
  return `<svg class="rk-seal" viewBox="0 0 160 160" width="160" height="160" aria-hidden="true" focusable="false">
  <circle class="rk-seal-o" cx="80" cy="80" r="76"/>
  <g class="rk-seal-f">${flutes}</g>
  <circle class="rk-seal-i" cx="80" cy="80" r="58"/>
  <circle class="rk-seal-r" cx="80" cy="80" r="50"/>
  <path class="rk-seal-b" transform="translate(56 50) scale(2)" d="${BOLT}"/>
  <path class="rk-seal-r" d="M44 112h72M52 120h56"/>
</svg>`
}

// 404: the elevator stopped between floors, Raiko peeking out.
export function elevator() {
  return `<svg class="rk-elev" viewBox="0 0 320 360" width="320" height="360" aria-hidden="true" focusable="false">
  <path class="rk-t-body" d="M20 360V70l40-40h200l40 40v290z"/>
  <path class="rk-t-trim" d="M20 70h280M60 30h200" stroke-width="3" fill="none"/>
  <g class="rk-dial-mini"><path d="M110 64a50 50 0 0 1 100 0z"/><path class="rk-needle-mini" d="M160 64 128 40" /><text x="160" y="60" text-anchor="middle">?</text></g>
  <rect class="rk-shaft" x="56" y="90" width="208" height="250"/>
  <g transform="translate(96 180) scale(.54)">${raiko('rkE', { rod: false })}</g>
  <path class="rk-doorl" d="M56 90h88v250H56z"/>
  <path class="rk-doorr" d="M176 90h88v250h-88z"/>
  <path class="rk-t-trim" d="M100 90v250M220 90v250" stroke-width="1.5" fill="none" opacity=".5"/>
  <path class="rk-gap" d="M56 230h208"/>
</svg>`
}

// Observation deck: Raiko on a stepped podium with a sunburst.
export function deck() {
  let rays = ''
  for (let i = 0; i < 14; i++) {
    const a0 = Math.PI + (i / 14) * Math.PI
    const a1 = a0 + Math.PI / 28
    rays += `<path d="M150 230L${(150 + Math.cos(a0) * 200).toFixed(1)} ${(230 + Math.sin(a0) * 200).toFixed(1)}L${(150 + Math.cos(a1) * 200).toFixed(1)} ${(230 + Math.sin(a1) * 200).toFixed(1)}z"/>`
  }
  return `<svg class="rk-deck" viewBox="0 0 300 300" width="300" height="300" aria-hidden="true" focusable="false">
  <g class="rk-rays">${rays}</g>
  <path class="rk-t-body" d="M40 300v-30h20v-16h180v16h20v30z"/>
  <path class="rk-t-trim" d="M40 270h20M240 270h20M60 254h180" stroke-width="2" fill="none"/>
  <g class="rk-strike rk-strike-deck"><circle cx="85" cy="40" r="30" fill="url(#rkDeckSpark)"/><path class="rk-bolt" d="M52 6 76 18 64 22 90 36 78 38 88 44"/></g>
  <defs><radialGradient id="rkDeckSpark" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" class="rk-s-arc"/><stop offset="1" class="rk-s-arc0"/></radialGradient></defs>
  <g transform="translate(76 70) scale(.72)">${raiko('rkD')}</g>
</svg>`
}

// Elevator floor indicator in the header: a semicircle with a needle.
export function dial() {
  let marks = ''
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI
    marks += `<circle cx="${(30 + Math.cos(a) * 22).toFixed(1)}" cy="${(28 + Math.sin(a) * 22).toFixed(1)}" r="${i % 2 ? 1 : 1.6}"/>`
  }
  return `<svg class="rk-dial" viewBox="0 0 60 32" width="60" height="32" aria-hidden="true" focusable="false"><path class="rk-dial-face" d="M2 30a28 28 0 0 1 56 0z"/><g class="rk-dial-marks">${marks}</g><path class="rk-dial-needle" d="M30 28 29 27 30 10 31 27z"/><circle class="rk-dial-hub" cx="30" cy="28" r="3"/></svg>`
}

export const logo = (size = 28) => `<svg class="rk-logo" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="12" fill="#0f1424"/><path d="M8 58V54h48v4z" fill="#cfa253"/><path d="M20 54V30h4v-8h4v-8h8v8h4v8h4v24z" fill="#3fae95"/><path d="M36 54V14h0v8h4v8h4v24z" fill="#2c8c78"/><path d="M32 14V5" stroke="#cfa253" stroke-width="2.4" stroke-linecap="round"/><path d="M34.5 24 27 38h5l-2.5 12L39 34h-5l3-10z" fill="#ffd23f"/></svg>`

export const logoFile = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Raiko.js logo"><rect width="64" height="64" rx="12" fill="#0f1424"/><path d="M8 58V54h48v4z" fill="#cfa253"/><path d="M20 54V30h4v-8h4v-8h8v8h4v8h4v24z" fill="#3fae95"/><path d="M36 54V14h0v8h4v8h4v24z" fill="#2c8c78"/><path d="M32 14V5" stroke="#cfa253" stroke-width="2.4" stroke-linecap="round"/><path d="M34.5 24 27 38h5l-2.5 12L39 34h-5l3-10z" fill="#ffd23f"/></svg>
`
