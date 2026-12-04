// Raiko Tower website runtime. Loaded with defer after Voodoo.js, which starts once the page is
// ready, so the state below is in place before it walks the page.
// Islands: language menu, theme switch, mobile menu, copy, code tabs, FAQ.
;(function () {
  const root = document.documentElement
  const write = (k, v) => { try { localStorage.setItem(k, v) } catch {} }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const toast = (title, o = {}) => window.Monsoon?.toast?.(title, { position: 'bottom-center', duration: 2000, ...o })

  // remember the language a visitor picks, so the root page sends them back to it
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-lang]')
    if (a) write('rk-lang', a.dataset.lang)
  })

  const items = () => [...document.querySelectorAll('#rk-lang-menu [role="menuitem"]')]
  const focusItem = (i) => {
    const list = items()
    if (list.length) list[(i + list.length) % list.length].focus()
  }

  const S = window.V?.data({
    langOpen: false,
    menu: false,
    dark: root.getAttribute('data-theme') !== 'light',
    tab: 0,
    faq: -1,
    copied: false,
    toggleLang() {
      this.langOpen = !this.langOpen
      if (this.langOpen) requestAnimationFrame(() => focusItem(Math.max(0, items().findIndex((a) => a.hasAttribute('aria-current')))))
    },
    // WAI-ARIA menu button: arrows move, Home and End jump, Escape and Tab close
    langKeys(e) {
      const btn = document.getElementById('rk-lang-btn')
      const i = items().indexOf(document.activeElement)
      if (e.key === 'Escape' && this.langOpen) { this.langOpen = false; btn.focus(); e.preventDefault() }
      else if (e.key === 'Tab') this.langOpen = false
      else if (e.key === 'ArrowDown') { e.preventDefault(); if (!this.langOpen) this.toggleLang(); else focusItem(i + 1) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (!this.langOpen) { this.langOpen = true; requestAnimationFrame(() => focusItem(-1)) } else focusItem(i - 1) }
      else if (this.langOpen && e.key === 'Home') { e.preventDefault(); focusItem(0) }
      else if (this.langOpen && e.key === 'End') { e.preventDefault(); focusItem(-1) }
    },
    toggleTheme() {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light'
      root.setAttribute('data-theme', next)
      root.style.colorScheme = 'only ' + next
      write('rk-theme', next)
      this.dark = next === 'dark'
    },
    copy(text) {
      const done = () => {
        this.copied = true
        setTimeout(() => (this.copied = false), 1600)
        toast(text, { tone: 'success' })
      }
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => {})
    },
    copiedId: '',
    copyFrom(id) {
      const el = document.getElementById(id)
      if (!el || !navigator.clipboard?.writeText) return
      navigator.clipboard.writeText(el.value).then(() => {
        this.copiedId = id
        setTimeout(() => (this.copiedId = ''), 1600)
      }, () => {})
    },
    setTab(i) {
      this.tab = i
    },
    // WAI-ARIA tabs with automatic activation: arrows in both directions, Home, End
    tabKeys(e) {
      const n = 3
      const map = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }
      let next = null
      if (e.key in map) next = (this.tab + map[e.key] + n) % n
      else if (e.key === 'Home') next = 0
      else if (e.key === 'End') next = n - 1
      if (next === null) return
      e.preventDefault()
      this.tab = next
      document.getElementById('rk-tab-' + next)?.focus()
    },
  })

  // close the language menu on a click outside it
  document.addEventListener('click', (e) => {
    if (S && S.langOpen && !e.target.closest?.('.rk-lang')) S.langOpen = false
  })

  // elevator dial: the needle follows the section in view
  const floors = ['start', 'features', 'how', 'code', 'project', 'performance', 'install', 'compare', 'faq', 'deck']
  const marks = ['L', '1', '2', '3', '4', '5', '6', '7', '8', 'R']
  const sections = floors.map((id) => document.getElementById(id)).filter(Boolean)
  const num = document.querySelector('.rk-floor-n')
  const links = [...document.querySelectorAll('.rk-nav a[data-floor]')]
  let ticking = false
  const update = () => {
    ticking = false
    const y = innerHeight * 0.35
    let k = -1
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < y) k = i })
    root.style.setProperty('--rk-floor', String(sections.length > 1 ? (k + 1) / sections.length : 0))
    root.classList.toggle('rk-scrolled', scrollY > 24)
    if (num) num.textContent = k < 0 ? 'G' : marks[floors.indexOf(sections[k].id)]
    const id = k < 0 ? '' : sections[k].id
    for (const a of links) a.classList.toggle('rk-on', a.dataset.floor === id)
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update) } }, { passive: true })
  update()

  // floors rise into place as they enter the viewport
  const rise = document.querySelectorAll('.rk-rise')
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('rk-motion')
    const io = new IntersectionObserver((list) => {
      for (const en of list) if (en.isIntersecting) { en.target.classList.add('rk-in'); io.unobserve(en.target) }
    }, { rootMargin: '0px 0px -8% 0px' })
    rise.forEach((el) => io.observe(el))
  }

  // the bolt strikes on load, and again when the primary call to action is hovered or focused
  const strike = () => {
    if (reduce) return
    root.classList.remove('rk-zap')
    void root.offsetWidth
    root.classList.add('rk-zap')
  }
  for (const b of document.querySelectorAll('.rk-strike-cta')) {
    b.addEventListener('mouseenter', strike)
    b.addEventListener('focus', strike)
  }
  requestAnimationFrame(strike)
})()
