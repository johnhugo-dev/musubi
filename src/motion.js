/* Motion system.
   Lenis smooth scroll + GSAP ScrollTrigger, with shared helpers driven
   by data-attributes so every page gets the same motion language:

     data-split        word-by-word masked headline reveal
     data-reveal       fade/rise on enter (data-delay optional)
     data-parallax     slow vertical drift (data-speed, default 0.15)
     data-count        count-up number
     data-fill         scroll-scrubbed word fill (manifesto)
     data-draw         SVG path draws on as it enters

   Everything degrades to static, visible content under reduced motion. */

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
export { gsap, ScrollTrigger }

export function initMotion() {
  if (reduced) return null
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)

  // keep anchor links working with smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'))
      if (!target) return
      e.preventDefault()
      lenis.scrollTo(target, { offset: -70 })
    })
  })
  return lenis
}

/* ---- helpers ---- */

export function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/)
  el.setAttribute('aria-label', el.textContent.trim())
  el.innerHTML = words
    .map((wd) => `<span class="w" aria-hidden="true"><span class="wi">${wd}</span></span>`)
    .join(' ')
  return el.querySelectorAll('.wi')
}

export function initSplits(scope = document) {
  scope.querySelectorAll('[data-split]').forEach((el) => {
    const inner = splitWords(el)
    if (reduced) return
    gsap.from(inner, {
      yPercent: 110,
      rotate: 2,
      duration: 0.9,
      ease: 'power4.out',
      stagger: 0.045,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    })
  })
}

export function initReveals(scope = document) {
  if (reduced) return
  scope.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 34,
      autoAlpha: 0,
      filter: 'blur(8px)',
      duration: 1,
      delay: parseFloat(el.dataset.delay || 0),
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    })
  })
}

/* scroll-progress thread (the red line at the very top of the page) */
export function initScrollProgress(scope = document) {
  const bar = scope.querySelector('.scroll-thread span')
  if (!bar) return
  if (reduced) { bar.style.transform = 'scaleX(1)'; return }
  gsap.to(bar, {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
  })
}

/* magnetic hover — elements drift toward the cursor (fine pointers only) */
export function initMagnetic(scope = document) {
  if (reduced || !matchMedia('(pointer: fine)').matches) return
  scope.querySelectorAll('[data-magnetic], .btn-lg').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic || 0.4)
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' })
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * strength)
      yTo((e.clientY - (r.top + r.height / 2)) * strength)
    })
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0) })
  })
}

export function initParallax(scope = document) {
  if (reduced) return
  scope.querySelectorAll('[data-parallax]').forEach((el) => {
    const speed = parseFloat(el.dataset.speed || 0.15)
    gsap.to(el, {
      yPercent: -100 * speed,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    })
  })
}

export function initCounters(scope = document) {
  scope.querySelectorAll('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count)
    const dec = el.dataset.dec ? parseInt(el.dataset.dec, 10) : 0
    if (reduced) { el.textContent = target.toFixed(dec); return }
    const obj = { v: 0 }
    gsap.to(obj, {
      v: target,
      duration: 1.6,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      onUpdate: () => { el.textContent = obj.v.toFixed(dec) },
    })
  })
}

export function initFill(scope = document) {
  scope.querySelectorAll('[data-fill]').forEach((el) => {
    const inner = splitWords(el)
    inner.forEach((wd) => wd.parentElement.classList.add('fillw'))
    if (reduced) { el.classList.add('filled'); return }
    gsap.to(inner, {
      color: 'var(--washi)',
      opacity: 1,
      stagger: 0.6,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top 78%',
        end: 'bottom 45%',
        scrub: 0.4,
      },
    })
  })
}

export function initDraw(scope = document) {
  scope.querySelectorAll('[data-draw]').forEach((path) => {
    const len = path.getTotalLength()
    if (reduced) return
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
    gsap.to(path, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: path.closest('[data-draw-trigger]') || path,
        start: 'top 80%',
        end: 'bottom 55%',
        scrub: 0.5,
      },
    })
  })
}

export function initAll() {
  initSplits()
  initReveals()
  initParallax()
  initCounters()
  initFill()
  initDraw()
  initScrollProgress()
  initMagnetic()
}
