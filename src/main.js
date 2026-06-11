import { mountLayout } from './layout.js'
import { createThread } from './thread.js'
import { createHeroField } from './hero-field.js'
import { initMotion, initAll, gsap, ScrollTrigger, reduced } from './motion.js'

const page = document.body.dataset.page || 'home'
mountLayout(page)
initMotion()

/* threads — rich interactive field in the hero, simple strand in the CTA band */
createHeroField(document.getElementById('thread'), { strands: 6, knot: 0.62 })
document.querySelectorAll('[data-thread-small]').forEach((c) =>
  createThread(c, { strands: 1, amp: 30, alpha: 0.5, yStart: 0.6, yEnd: 0.4, pulses: 2 })
)

/* ------------------------------------------------------------
   Preloader (home only) — wordmark rises, curtain lifts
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
      // the red thread draws itself — tying the knot (slow enough to read)
      .to(thread, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0.2)
      // anchor dots land at each end as the line arrives
      .to('.lk-dot-a', { opacity: 1, duration: 0.35, ease: 'back.out(3)' }, 0.5)
      .to('.lk-dot-b', { opacity: 1, duration: 0.35, ease: 'back.out(3)' }, 1.35)
      // wordmark rises through its mask
      .from('.loader-word .wi2', { yPercent: 125, stagger: 0.09, duration: 0.85, ease: 'power4.out' }, 1.05)
      // progress thread fills beneath — paced like a real load
      .fromTo('.loader-bar i', { scaleX: 0 }, { scaleX: 1, duration: 1.7, ease: 'power1.inOut' }, 1.05)
      // hold the finished frame so it can be seen, then lift the content
      .to('.loader-inner', { autoAlpha: 0, y: -16, duration: 0.45, ease: 'power2.in' }, '+=0.85')
      // curtain wipes upward to reveal the hero
      .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'power4.inOut' }, '-=0.12')
  }
}

/* ------------------------------------------------------------
   Home: pinned "agents at work" scene — scroll scrubs through
   the four operations, consoles crossfade, progress thread fills
   ------------------------------------------------------------ */
const scene = document.getElementById('scene')
if (scene) {
  const steps = [...scene.querySelectorAll('.scene-step')]
  const consoles = [...scene.querySelectorAll('.scene-console')]
  const bar = scene.querySelector('.scene-progress span')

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
}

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
