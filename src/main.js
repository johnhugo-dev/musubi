import { mountLayout } from './layout.js'
import { createThread } from './thread.js'
import { createParticleField } from './particle-field.js'
import { createParticleWord } from './particle-word.js'
import { initMotion, initAll, gsap, ScrollTrigger, reduced } from './motion.js'

const page = document.body.dataset.page || 'home'
mountLayout(page)
initMotion()

/* hero layers: ambient reactive thread (back) + particles that phase into the
   human & machine (mid) + clean line-art that draws out of them (front) */
createThread(document.getElementById('heroThread'), { strands: 3, amp: 64, knot: 0.6, pulses: 3 })
const heroField = createParticleField(document.getElementById('heroParticles'))

const heroScene = document.getElementById('heroScene')
if (heroScene && !reduced) {
  const hero = document.querySelector('.hero')
  const title = document.querySelector('.hero-title')
  const supporting = ['.eyebrow', '.hero-sub', '.hero-actions', '.hero-foot']
    .map((s) => document.querySelector(s)).filter(Boolean)
  const labelWords = { human: title?.querySelector('[data-label="human"]'),
    machine: title?.querySelector('[data-label="machine"]'),
    thread: title?.querySelector('[data-label="thread"]') }
  const scatterWords = title ? [...title.querySelectorAll('.hw:not([data-label])')] : []
  const threadPath = document.getElementById('thread-path')
  const len = threadPath.getTotalLength()
  const particlesCanvas = document.getElementById('heroParticles')
  const figEls = [...heroScene.querySelectorAll('.fig path, .fig rect, .fig circle')]
  const fillEls = figEls.filter((el) => { const f = el.getAttribute('fill'); return f && f !== 'none' })

  function markerTargets() {
    const hr = hero.getBoundingClientRect()
    const m = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2 - hr.left, y: r.top + r.height / 2 - hr.top } }
    return { human: m('t-human'), machine: m('t-machine'), thread: m('t-thread') }
  }

  let storyTL = null
  function buildStory() {
    if (storyTL) { storyTL.kill(); storyTL = null }
    const all = title ? [...title.querySelectorAll('.hw')] : []
    gsap.set(all, { clearProps: 'transform,opacity,scale,color' })
    gsap.set(supporting, { clearProps: 'transform,opacity' })
    gsap.set(heroScene, { opacity: 1 })
    const figGroups = [...heroScene.querySelectorAll('.fig')]
    const pulse = heroScene.querySelector('.thread-pulse')
    gsap.set(figGroups, { opacity: 0 })
    gsap.set([threadPath, pulse].filter(Boolean), { opacity: 0 })
    figEls.forEach((el) => { const l = el.__len || (el.__len = el.getTotalLength()); gsap.set(el, { strokeDasharray: l, strokeDashoffset: l }) })
    fillEls.forEach((el) => gsap.set(el, { fillOpacity: 0 }))
    gsap.set(threadPath, { strokeDasharray: len, strokeDashoffset: len })
    if (particlesCanvas) gsap.set(particlesCanvas, { opacity: 1 })
    const targets = markerTargets()
    const hr = hero.getBoundingClientRect()
    const tl = gsap.timeline({ paused: true })
    // the sentence gives way
    supporting.forEach((el, i) => tl.to(el, { y: -24, opacity: 0, ease: 'power2.in', duration: 0.16 }, 0.06 + i * 0.02))
    scatterWords.forEach((w, i) => tl.to(w, { y: -90, opacity: 0, rotate: (i % 2 ? 6 : -6), ease: 'power2.in', duration: 0.22 }, 0.1 + i * 0.02))
    // particles have phased into the figures, now the clean lines draw out of them
    tl.to(figGroups, { opacity: 1, ease: 'power2.out', duration: 0.12 }, 0.44)
    figEls.forEach((el, i) => tl.to(el, { strokeDashoffset: 0, ease: 'power2.out', duration: 0.22 }, 0.46 + i * 0.004))
    fillEls.forEach((el) => tl.to(el, { fillOpacity: 1, duration: 0.16 }, 0.64))
    tl.to(threadPath, { opacity: 1, strokeDashoffset: 0, ease: 'power2.inOut', duration: 0.26 }, 0.52)
    if (pulse) tl.to(pulse, { opacity: 1, duration: 0.2 }, 0.58)
    // the words fly out to label each part
    for (const key of ['thread', 'human', 'machine']) {
      const el = labelWords[key], tg = targets[key]
      if (!el || !tg) continue
      const r = el.getBoundingClientRect()
      const dx = tg.x - (r.left - hr.left + r.width / 2)
      const dy = tg.y - (r.top - hr.top + r.height / 2)
      tl.to(el, { x: dx, y: dy, scale: 0.34, color: key === 'thread' ? '#e14b4b' : '#f4f0e8', ease: 'power3.inOut', duration: 0.34 }, 0.5)
      tl.to(el, { opacity: 0, duration: 0.14 }, 0.9)
    }
    // particles recede, leaving the crisp line-art
    if (particlesCanvas) tl.to(particlesCanvas, { opacity: 0.16, ease: 'power2.in', duration: 0.18 }, 0.72)
    storyTL = tl
  }

  ScrollTrigger.create({
    trigger: '.hero', start: 'top top', end: '+=340%', pin: true, scrub: 0.5,
    onRefresh: buildStory,
    onUpdate: (self) => { if (heroField) heroField.setProgress(self.progress); if (storyTL) storyTL.progress(self.progress) },
  })

  // gentle mouse parallax (figures drift opposite each other)
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => {
      const px = (e.clientX / innerWidth - 0.5), py = (e.clientY / innerHeight - 0.5)
      gsap.to('.par-human', { x: px * 18, y: py * 12, duration: 0.7, ease: 'power3' })
      gsap.to('.par-machine', { x: -px * 18, y: -py * 12, duration: 0.7, ease: 'power3' })
    }, { passive: true })
  }
}
document.querySelectorAll('[data-thread-small]').forEach((c) =>
  createThread(c, { strands: 1, amp: 30, alpha: 0.5, yStart: 0.6, yEnd: 0.4, pulses: 2 })
)

/* ------------------------------------------------------------
   Preloader (home only), wordmark rises, curtain lifts
   ------------------------------------------------------------ */
const loader = document.getElementById('loader')
if (loader) {
  const finish = () => {
    loader.remove()
    document.documentElement.classList.remove('locked')
    ScrollTrigger.refresh()
  }
  // NOTE: session-skip temporarily disabled so the loader replays on every reload while tuning.
  // To re-enable for the pitch, restore: if (reduced || sessionStorage.getItem('musubi-loaded')) { ... }
  if (reduced) {
    loader.remove()
  } else {
    document.documentElement.classList.add('locked')

    const thread = loader.querySelector('.lk-thread')
    const len = thread.getTotalLength()
    gsap.set(thread, { strokeDasharray: len, strokeDashoffset: len })

    gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish })
      // the red thread draws itself, tying the knot (slow enough to read)
      .to(thread, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0.2)
      // anchor dots land at each end as the line arrives
      .to('.lk-dot-a', { opacity: 1, duration: 0.35, ease: 'back.out(3)' }, 0.5)
      .to('.lk-dot-b', { opacity: 1, duration: 0.35, ease: 'back.out(3)' }, 1.35)
      // wordmark rises through its mask
      .from('.loader-word .wi2', { yPercent: 125, stagger: 0.09, duration: 0.85, ease: 'power4.out' }, 1.05)
      // progress thread fills beneath, paced like a real load
      .fromTo('.loader-bar i', { scaleX: 0 }, { scaleX: 1, duration: 1.7, ease: 'power1.inOut' }, 1.05)
      // hold the finished frame so it can be seen, then lift the content
      .to('.loader-inner', { autoAlpha: 0, y: -16, duration: 0.45, ease: 'power2.in' }, '+=0.85')
      // curtain wipes upward to reveal the hero
      .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'power4.inOut' }, '-=0.12')
  }
}

/* ------------------------------------------------------------
   Home: pinned "agents at work" scene, scroll scrubs through
   the four operations, consoles crossfade, progress thread fills
   ------------------------------------------------------------ */
/* ------------------------------------------------------------
   Platform: the agent collects each capability into its core as you scroll
   ------------------------------------------------------------ */
const botCanvas = document.getElementById('botCanvas')
if (botCanvas && !reduced && matchMedia('(min-width: 1081px)').matches) {
  document.body.classList.add('has-bot')
  const caps = [...document.querySelectorAll('.cap')]
  // the section's actual text (heading + paragraph + list) becomes the particles
  const sectionEls = caps.map((c) => [...c.querySelectorAll('.cap-text h2, .cap-text > p, .cap-list li')])
  const word = createParticleWord(botCanvas, '結び', sectionEls)
  // pin the section in place; you read it, then it scatters RIGHT into particles that
  // form its slice of 結び. No scroll-away. Scroll back up reverses it.
  caps.forEach((cap, i) => {
    const extras = [...cap.querySelectorAll('.eyebrow, .sec-num, .console')]
    ScrollTrigger.create({
      trigger: cap, start: 'top top', end: '+=150%', pin: true, scrub: 0.6,
      onUpdate: (self) => {
        const A = Math.max(0, Math.min(1, (self.progress - 0.25) / 0.6)) // readable hold, then scatter
        if (word) word.setPart(i, A)
        extras.forEach((el) => {
          el.style.opacity = String(1 - A)
          el.style.transform = `translateX(${(A * 240).toFixed(0)}px) scale(${(1 - A * 0.3).toFixed(3)})`
          el.style.filter = `blur(${(A * 4).toFixed(1)}px)`
        })
      },
    })
  })
}

document.querySelectorAll('.scene').forEach((scene) => {
  const steps = [...scene.querySelectorAll('.scene-step')]
  const consoles = [...scene.querySelectorAll('.scene-console')]
  const bar = scene.querySelector('.scene-progress span')
  if (!steps.length) return

  const setActive = (i) => {
    steps.forEach((s, k) => s.classList.toggle('on', k === i))
    consoles.forEach((c, k) => c.classList.toggle('on', k === i))
  }
  setActive(0)

  const mm = gsap.matchMedia()
  mm.add('(min-width: 920px) and (prefers-reduced-motion: no-preference)', () => {
    const st = ScrollTrigger.create({
      trigger: scene,
      start: 'top top',
      end: `+=${steps.length * 90}%`,
      pin: scene.querySelector('.scene-pin'),
      scrub: true,
      onUpdate: (self) => {
        const i = Math.min(Math.floor(self.progress * steps.length), steps.length - 1)
        setActive(i)
        if (bar) bar.style.transform = `scaleY(${self.progress})`
      },
    })
    return () => st.kill()
  })
  // narrow screens / reduced motion: show everything stacked
  mm.add('(max-width: 919px), (prefers-reduced-motion: reduce)', () => {
    steps.forEach((s) => s.classList.add('on'))
    consoles.forEach((c) => c.classList.add('on'))
  })

  // clicking a step jumps the highlight (useful in stacked mode too)
  steps.forEach((s, i) => s.addEventListener('click', () => setActive(i)))
})

/* ------------------------------------------------------------
   Platform: staged console vignettes play when visible
   ------------------------------------------------------------ */
document.querySelectorAll('.vignette').forEach((v) => {
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { v.classList.add('play'); io.disconnect() }
  }, { threshold: 0.35 })
  io.observe(v)
})

/* ------------------------------------------------------------
   Pricing: FAQ accordion (one open at a time)
   ------------------------------------------------------------ */
document.querySelectorAll('.faq details').forEach((d) => {
  d.addEventListener('toggle', () => {
    if (!d.open) return
    document.querySelectorAll('.faq details[open]').forEach((o) => { if (o !== d) o.open = false })
    ScrollTrigger.refresh()
  })
})

/* shared attribute-driven animations */
initAll()
