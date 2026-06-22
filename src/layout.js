/* Shared chrome v3: fin.ai-style mega-menu nav, closing CTA, sitemap footer.
   One source of truth for every page. */

/* line icons (24px, currentColor), one visual per destination */
const I = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`
const ICON = {
  overview: I('<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="M3 13l9 5 9-5"/>'),
  understand: I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),
  execute: I('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>'),
  escalate: I('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>'),
  prove: I('<path d="M12 3l8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z"/><path d="M9 12l2 2 4-4"/>'),
  integrations: I('<path d="M9 2v5M15 2v5"/><path d="M7 7h10v4a5 5 0 0 1-10 0V7Z"/><path d="M12 16v6"/>'),
  cx: I('<path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-6.5A8 8 0 1 1 21 12Z"/>'),
  backoffice: I('<path d="M3 12h5l2 3h4l2-3h5"/><path d="M5 6h14l2 6v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6l2-6Z"/>'),
  data: I('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'),
  trust: I('<path d="M12 3l8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z"/>'),
  loop: I('<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>'),
  lock: I('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
  compliance: I('<path d="M12 3l2.4 1.7 2.9-.2.9 2.8 2.5 1.5-.9 2.8.9 2.8-2.5 1.5-.9 2.8-2.9-.2L12 21l-2.4-1.7-2.9.2-.9-2.8L3.3 15.3l.9-2.8-.9-2.8 2.5-1.5.9-2.8 2.9.2L12 3Z"/><path d="M9 12l2 2 4-4"/>'),
  insights: I('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.3 1 2.5h6c0-1.2.3-1.8 1-2.5A6 6 0 0 0 12 3Z"/>'),
  knot: I('<path d="M3 16C8 6 11 7 12 12s4 5 9-5"/><circle cx="3" cy="16" r="1.7" fill="currentColor" stroke="none"/><circle cx="21" cy="7" r="1.7" fill="currentColor" stroke="none"/>'),
  external: I('<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6"/>'),
  customers: I('<path d="M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1"/><circle cx="9" cy="7" r="3"/><path d="M22 19v-1a4 4 0 0 0-3-3.9"/><path d="M16 4.1A4 4 0 0 1 16 11"/>'),
  pricing: I('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z"/><circle cx="7.5" cy="7.5" r="1.4" fill="currentColor" stroke="none"/>'),
}

/* destination → rich-card content, keyed by filename. One source of truth for the
   "go deeper / explore next" cards that appear on several pages. */
const OP_INFO = {
  'customer-operations.html': { icon: ICON.cx, title: 'Customer Operations', desc: 'Tickets resolved end to end, chat, email, voice and social.', stat: 'Under 1 min median' },
  'back-office.html': { icon: ICON.backoffice, title: 'Back Office', desc: 'Invoices, orders and records, cleared overnight.', stat: '97% autonomous' },
  'data-operations.html': { icon: ICON.data, title: 'Data Operations', desc: 'Annotation, enrichment and QA at production accuracy.', stat: '99.2% QA pass' },
  'trust-safety.html': { icon: ICON.trust, title: 'Trust & Safety', desc: 'Volume triaged by agents; judgment escalated to humans.', stat: '24/7 coverage' },
  'security.html': { icon: ICON.lock, title: 'Security & Control', desc: 'Autonomy your risk team can sign off on.', stat: 'ISO 27001 · SOC 2' },
  'platform.html': { icon: ICON.overview, title: 'Platform', desc: 'Understand, execute, escalate, prove, in your stack.', stat: '4 core capabilities' },
  'results.html': { icon: ICON.customers, title: 'Results', desc: 'Anonymized production deployments, real numbers.', stat: 'Proof, not promises' },
  'technology.html': { icon: ICON.loop, title: 'Technology', desc: 'Perceive, plan, act, verify, learn, with guardrails.', stat: 'The Musubi Loop' },
  'insights.html': { icon: ICON.insights, title: 'Insights', desc: 'Field notes on running an agentic workforce.', stat: 'From the field' },
  'about.html': { icon: ICON.knot, title: 'About Musubi', desc: 'Why a BPO built an AI workforce.', stat: 'The operator’s case' },
}

/* The integration/stack logos (saved in public/logos). One source of truth for
   every scrolling stack strip on the site. */
const LOGOS = [
  ['stripe', 'Stripe'], ['shopify', 'Shopify'], ['woocommerce', 'WooCommerce'], ['zendesk', 'Zendesk'],
  ['intercom', 'Intercom'], ['hubspot', 'HubSpot'], ['mailchimp', 'Mailchimp'], ['gmail', 'Gmail'],
  ['notion', 'Notion'], ['airtable', 'Airtable'], ['asana', 'Asana'], ['trello', 'Trello'],
  ['jira', 'Jira'], ['linear', 'Linear'], ['zapier', 'Zapier'],
]

/* page (data-page) → treated hero backdrop image */
const PAGE_HERO = {
  platform: 'build', technology: 'page', security: 'security',
  results: 'team', pricing: 'pricing', insights: 'insights', about: 'team',
  'solutions-cx': 'connect', 'solutions-backoffice': 'transform',
  'solutions-data': 'build', 'solutions-ts': 'trust',
}
/* pages whose hero backdrop is a video (filename in /media, .mp4); the PAGE_HERO image is the poster */
const PAGE_VIDEO = {
  technology: 'clip-1-thread',         // red thread tying a knot
  'solutions-cx': 'clip-3-face',       // hopeful face, screen glow
  'solutions-backoffice': 'clip-4-flow', // night ops floor, red light-trails
  about: 'clip-2-reach',               // human + robotic hand reaching
  'solutions-data': 'clip-5-assemble', // particles assembling into a form
  results: 'clip-6-growth',            // sprout growing, red thread spiralling
  platform: 'clip-7-clasp',            // the clasp, human + machine bound
}
function renderPageHero(page) {
  const hero = document.querySelector('.page-hero')
  const img = PAGE_HERO[page]
  if (!hero || !img) return
  hero.classList.add('has-media')
  const bg = document.createElement('div')
  bg.className = 'page-hero-bg media'
  bg.setAttribute('aria-hidden', 'true')
  const vid = PAGE_VIDEO[page]
  bg.innerHTML = vid
    ? `<video autoplay muted loop playsinline preload="auto" poster="/media/${img}.jpg"><source src="/media/${vid}.mp4" type="video/mp4" /></video>`
    : `<img src="/media/${img}.jpg" alt="" />`
  hero.prepend(bg)
  // browsers ignore the `muted` attribute set via innerHTML, which blocks autoplay;
  // force the property and kick off playback explicitly.
  const video = bg.querySelector('video')
  if (video) {
    video.muted = true
    video.setAttribute('muted', '')
    const tryPlay = () => video.play().catch(() => {})
    tryPlay()
    video.addEventListener('loadeddata', tryPlay, { once: true })
  }
}

/* PLACEHOLDER customer logos — swap public/logos/cust-*.svg for your real, cleared customers. */
const CUSTOMERS = [
  ['cust-airbnb', 'Airbnb'], ['cust-spotify', 'Spotify'], ['cust-netflix', 'Netflix'], ['cust-uber', 'Uber'],
  ['cust-coinbase', 'Coinbase'], ['cust-doordash', 'DoorDash'], ['cust-duolingo', 'Duolingo'], ['cust-figma', 'Figma'],
  ['cust-instacart', 'Instacart'], ['cust-monzo', 'Monzo'], ['cust-asana', 'Asana'],
]

/* Fill any [data-logo-marquee] track with a logo set, doubled for a seamless loop.
   data-logo-marquee="customers" uses the customer set; otherwise the integration set. */
function renderLogoMarquees() {
  const make = (list) =>
    list.map(([f, a]) => `<span class="logo"><img src="/logos/${f}.svg" alt="${a}" /></span>`).join('') +
    list.map(([f]) => `<span class="logo"><img src="/logos/${f}.svg" alt="" /></span>`).join('')
  document.querySelectorAll('[data-logo-marquee]').forEach((track) => {
    track.innerHTML = make(track.dataset.logoMarquee === 'customers' ? CUSTOMERS : LOGOS)
  })
}

/* Upgrade every legacy ".next-link" into a rich icon + description + metric card. */
function enhanceNextLinks() {
  document.querySelectorAll('.next-row').forEach((row) => {
    const links = row.querySelectorAll('.next-link')
    if (!links.length) return
    row.removeAttribute('data-reveal')
    row.removeAttribute('style')
    row.classList.add('op-grid', 'op-grid-auto')
    links.forEach((a, i) => {
      const key = (a.getAttribute('href') || '').split('/').pop().split('#')[0]
      const info = OP_INFO[key]
      if (!info) return
      a.className = 'op-card'
      a.setAttribute('data-reveal', '')
      a.setAttribute('data-delay', (i * 0.08).toFixed(2))
      a.innerHTML = `
        <span class="op-ico">${info.icon}</span>
        <h3>${info.title}</h3>
        <p>${info.desc}</p>
        <span class="op-foot"><span class="op-stat">${info.stat}</span><i class="op-arrow">→</i></span>`
    })
  })
}

const MENU = [
  {
    label: 'Platform', group: 'platform',
    panel: [
      { href: './platform.html', title: 'Overview', desc: 'Everything an agent ships with', icon: ICON.overview },
      { href: './platform.html#understand', title: 'Understand', desc: 'Learns the job before starting it', icon: ICON.understand },
      { href: './platform.html#execute', title: 'Execute', desc: 'Acts in your systems, scoped', icon: ICON.execute },
      { href: './platform.html#escalate', title: 'Escalate', desc: 'Hands off to humans mid-task', icon: ICON.escalate },
      { href: './platform.html#prove', title: 'Prove', desc: 'Audit trail for every action', icon: ICON.prove },
      { href: './platform.html#integrations', title: 'Integrations', desc: 'Runs in the stack you have', icon: ICON.integrations },
    ],
  },
  {
    label: 'Solutions', group: 'solutions',
    panel: [
      { href: './customer-operations.html', title: 'Customer Operations', desc: 'Tickets resolved end to end', icon: ICON.cx },
      { href: './back-office.html', title: 'Back Office', desc: 'Queues cleared overnight', icon: ICON.backoffice },
      { href: './data-operations.html', title: 'Data Operations', desc: 'Labelling and QA at scale', icon: ICON.data },
      { href: './trust-safety.html', title: 'Trust & Safety', desc: 'Volume triaged, judgment escalated', icon: ICON.trust },
    ],
  },
  {
    label: 'Technology', group: 'technology',
    panel: [
      { href: './technology.html', title: 'The Musubi Loop', desc: 'Perceive, plan, act, verify, learn', icon: ICON.loop },
      { href: './security.html', title: 'Security & Control', desc: 'Autonomy your risk team can sign', icon: ICON.lock },
      { href: './security.html#compliance', title: 'Compliance', desc: 'ISO 27001 · SOC 2 · HIPAA-ready', icon: ICON.compliance },
    ],
  },
  { label: 'Customers', group: 'results', href: './results.html', icon: ICON.customers },
  {
    label: 'Resources', group: 'resources',
    panel: [
      { href: './insights.html', title: 'Insights', desc: 'Field notes on agentic operations', icon: ICON.insights },
      { href: './about.html', title: 'About Musubi', desc: 'Why a BPO built an AI workforce', icon: ICON.knot },
      { href: 'https://hugoinc.com/about/', title: 'About Hugo', desc: 'The operator behind the agents', icon: ICON.external },
    ],
  },
  { label: 'Pricing', group: 'pricing', href: './pricing.html', icon: ICON.pricing },
]

/* page → group that should highlight in the nav */
const GROUP_OF = {
  home: null,
  platform: 'platform',
  'solutions-cx': 'solutions', 'solutions-backoffice': 'solutions',
  'solutions-data': 'solutions', 'solutions-ts': 'solutions',
  technology: 'technology', security: 'technology',
  results: 'results',
  insights: 'resources', about: 'resources',
  pricing: 'pricing',
}

export function mountLayout(page) {
  const nav = document.createElement('header')
  nav.className = 'nav'
  nav.id = 'nav'

  const desktopItems = MENU.map((m) => {
    if (!m.panel) {
      return `<a class="menu-flat" data-group="${m.group}" href="${m.href}"><span class="mf-ico">${m.icon || ''}</span>${m.label}</a>`
    }
    const links = m.panel.map((l) => `
      <a class="menu-link" href="${l.href}">
        <span class="ml-ico">${l.icon || ''}</span>
        <span class="ml-text">
          <span class="ml-title">${l.title}</span>
          <span class="ml-desc">${l.desc}</span>
        </span>
      </a>`).join('')
    return `
      <div class="menu" data-group="${m.group}">
        <button class="menu-trigger" type="button" aria-expanded="false">${m.label}
          <svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        </button>
        <div class="menu-panel"><div class="menu-panel-grid">${links}</div></div>
      </div>`
  }).join('')

  const mobileItems = MENU.map((m) => {
    if (!m.panel) return `<a class="nm-flat" href="${m.href}"><span class="nm-ico">${m.icon || ''}</span>${m.label}</a>`
    const links = m.panel.map((l) => `<a href="${l.href}"><span class="nm-ico">${l.icon || ''}</span>${l.title}</a>`).join('')
    return `<div class="nm-group"><p class="nm-head">${m.label}</p>${links}</div>`
  }).join('')

  nav.innerHTML = `
    <div class="nav-inner">
      <a class="brand" href="./index.html" aria-label="Musubi home">
        <span class="brand-mark" aria-hidden="true">結び</span>
        <span class="brand-word">Musubi</span>
      </a>
      <nav class="nav-links" aria-label="Primary">${desktopItems}</nav>
      <div class="nav-cta">
        <a class="btn btn-ghost" href="#cta">Talk to us</a>
        <a class="btn btn-solid" href="./pricing.html">Get started</a>
      </div>
      <button class="nav-burger" id="burger" aria-label="Open menu" aria-expanded="false"><span></span><span></span></button>
    </div>
    <div class="nav-mobile" id="navMobile">${mobileItems}
      <a class="btn btn-solid" href="./pricing.html">Get started</a>
    </div>`
  document.body.prepend(nav)

  /* scroll-progress thread, fills red as the page scrolls */
  const progress = document.createElement('div')
  progress.className = 'scroll-thread'
  progress.innerHTML = '<span></span>'
  document.body.prepend(progress)

  /* active group highlight */
  const g = GROUP_OF[page]
  if (g) nav.querySelector(`[data-group="${g}"]`)?.classList.add('active')

  /* CTA band + footer */
  const tail = document.createElement('div')
  tail.innerHTML = `
  <section class="cta" id="cta">
    <canvas class="cta-canvas" data-thread-small aria-hidden="true"></canvas>
    <div class="cta-inner">
      <h2 data-split>Start the thread.</h2>
      <p data-reveal>Tell us where work piles up. We’ll put an agent on it, running against your
      real systems, supervised by our experts, usually within two weeks.</p>
      <form class="cta-form" data-reveal action="#" method="post" onsubmit="return false">
        <input type="email" name="email" placeholder="you@company.com" aria-label="Work email" required />
        <button class="btn btn-solid btn-lg" type="submit">Get started</button>
      </form>
      <p class="cta-small" data-reveal>A human reads every message. That’s rather the point.</p>
    </div>
  </section>

  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <span class="brand-word">Musubi</span>
        <p class="footer-tag">結び, the force that ties people together.</p>
      </div>
      <nav class="footer-cols" aria-label="Footer">
        <div>
          <h4>Platform</h4>
          <a href="./platform.html">Overview</a>
          <a href="./platform.html#understand">Understand</a>
          <a href="./platform.html#execute">Execute</a>
          <a href="./platform.html#escalate">Escalate</a>
          <a href="./platform.html#prove">Prove</a>
          <a href="./platform.html#integrations">Integrations</a>
        </div>
        <div>
          <h4>Solutions</h4>
          <a href="./customer-operations.html">Customer Operations</a>
          <a href="./back-office.html">Back Office</a>
          <a href="./data-operations.html">Data Operations</a>
          <a href="./trust-safety.html">Trust &amp; Safety</a>
        </div>
        <div>
          <h4>Technology</h4>
          <a href="./technology.html">The Musubi Loop</a>
          <a href="./security.html">Security &amp; Control</a>
          <a href="./security.html#compliance">Compliance</a>
        </div>
        <div>
          <h4>Company</h4>
          <a href="./results.html">Customers</a>
          <a href="./pricing.html">Pricing</a>
          <a href="./insights.html">Insights</a>
          <a href="./about.html">About Musubi</a>
          <a href="https://hugoinc.com/" rel="noopener">Hugo</a>
        </div>
      </nav>
    </div>
    <div class="footer-base">
      <span>© 2026 Hugo. All rights reserved.</span>
      <span>ISO 27001 · SOC 2 · HIPAA-ready</span>
    </div>
  </footer>`
  while (tail.firstChild) document.body.appendChild(tail.firstChild)

  /* ----- behaviour ----- */
  let lastY = window.scrollY
  const onScroll = () => {
    const y = window.scrollY
    nav.classList.toggle('scrolled', y > 24)
    // hide when scrolling down, reveal when scrolling up
    if (y > 140 && y > lastY + 4) nav.classList.add('nav-hidden')
    else if (y < lastY - 4 || y < 140) nav.classList.remove('nav-hidden')
    lastY = y
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  // dropdowns: hover handled by CSS; click toggles for touch/keyboard
  nav.querySelectorAll('.menu').forEach((m) => {
    const btn = m.querySelector('.menu-trigger')
    btn.addEventListener('click', (e) => {
      e.stopPropagation()
      const open = m.classList.toggle('open')
      nav.querySelectorAll('.menu.open').forEach((o) => { if (o !== m) o.classList.remove('open') })
      btn.setAttribute('aria-expanded', String(open))
    })
  })
  document.addEventListener('click', () =>
    nav.querySelectorAll('.menu.open').forEach((m) => {
      m.classList.remove('open')
      m.querySelector('.menu-trigger').setAttribute('aria-expanded', 'false')
    })
  )

  const burger = nav.querySelector('#burger')
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open')
    burger.setAttribute('aria-expanded', String(open))
  })
  nav.querySelectorAll('.nav-mobile a').forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('open')
      burger.setAttribute('aria-expanded', 'false')
    })
  )

  enhanceNextLinks()
  renderLogoMarquees()
  renderPageHero(page)
}
