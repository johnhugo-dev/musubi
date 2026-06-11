/* The thread — Musubi's signature.
   Several loose strands converge, knot, and continue as one.
   Mouse-reactive on fine pointers; static frame under reduced motion. */

export function createThread(canvas, opts = {}) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = matchMedia('(pointer: fine)').matches

  const S = {
    strands: opts.strands ?? 3,
    amp: opts.amp ?? 56,
    alpha: opts.alpha ?? 1,
    yStart: opts.yStart ?? 0.72,
    yEnd: opts.yEnd ?? 0.26,
    knot: opts.knot ?? 0.6, // where strands converge (0..1 of width)
    pulses: opts.pulses ?? 3,
  }

  let w = 0, h = 0, raf = null, t = Math.random() * 10
  let mx = 0.5, my = 0.5, tmx = 0.5, tmy = 0.5

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // spread(f): how far strand k sits from the common line.
  // Wide at the left edge, pinched to ~0 at the knot, slight re-spread after.
  function spread(f) {
    const before = Math.max(0, 1 - f / S.knot)
    const after = Math.max(0, (f - S.knot) / (1 - S.knot)) * 0.18
    return Math.pow(before, 1.4) + after
  }

  function strandY(k, f, tt) {
    const base = h * (S.yStart + (S.yEnd - S.yStart) * f)
    const taper = Math.sin(Math.PI * Math.min(Math.max(f, 0.02), 0.98))
    const phase = k * 2.1
    const wave =
      Math.sin(f * 5.2 + tt * 0.55 + phase) * S.amp * 0.5 +
      Math.sin(f * 11.3 - tt * 0.38 + phase) * S.amp * 0.26 +
      Math.sin(f * 2.4 + tt * 0.22 + phase) * S.amp * 0.55
    const offset = (k - (S.strands - 1) / 2) * S.amp * 1.5 * spread(f)
    // gentle pull toward the cursor
    const dx = f - mx
    const influence = Math.exp(-(dx * dx) / 0.02)
    const pull = (my - 0.5) * h * 0.12 * influence
    return base + (wave * taper + offset) * 1 + pull * taper
  }

  function draw(tt) {
    ctx.clearRect(0, 0, w, h)
    const steps = 150

    for (let k = 0; k < S.strands; k++) {
      const lead = k === Math.floor(S.strands / 2)
      // under-glow then crisp line
      const passes = lead
        ? [
            { lw: 8, col: `rgba(168,38,46,${0.1 * S.alpha})`, blur: 20 },
            { lw: 1.7, col: `rgba(225,75,75,${0.85 * S.alpha})`, blur: 0 },
          ]
        : [{ lw: 1.1, col: `rgba(225,75,75,${0.3 * S.alpha})`, blur: 0 }]

      for (const p of passes) {
        ctx.beginPath()
        for (let i = 0; i <= steps; i++) {
          const f = i / steps
          const x = f * w
          const y = strandY(k, f, tt)
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.lineWidth = p.lw
        ctx.strokeStyle = p.col
        ctx.shadowBlur = p.blur
        ctx.shadowColor = 'rgba(225,75,75,0.6)'
        ctx.lineCap = 'round'
        ctx.stroke()
        ctx.shadowBlur = 0
      }
    }

    // the knot — a quiet bright point where strands meet
    const kx = S.knot * w
    const ky = strandY(Math.floor(S.strands / 2), S.knot, tt)
    const kg = ctx.createRadialGradient(kx, ky, 0, kx, ky, 26)
    kg.addColorStop(0, `rgba(237,232,221,${0.65 * S.alpha})`)
    kg.addColorStop(0.3, `rgba(225,75,75,${0.4 * S.alpha})`)
    kg.addColorStop(1, 'rgba(225,75,75,0)')
    ctx.fillStyle = kg
    ctx.beginPath()
    ctx.arc(kx, ky, 26, 0, Math.PI * 2)
    ctx.fill()

    // travelling pulses on the lead strand
    const mid = Math.floor(S.strands / 2)
    for (let p = 0; p < S.pulses; p++) {
      const f = (tt * 0.055 + p / S.pulses) % 1
      const x = f * w
      const y = strandY(mid, f, tt)
      const fade = Math.sin(Math.PI * f)
      const g = ctx.createRadialGradient(x, y, 0, x, y, 15)
      g.addColorStop(0, `rgba(237,232,221,${0.9 * fade * S.alpha})`)
      g.addColorStop(0.35, `rgba(225,75,75,${0.5 * fade * S.alpha})`)
      g.addColorStop(1, 'rgba(225,75,75,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(x, y, 15, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  function loop() {
    t += 0.016
    mx += (tmx - mx) * 0.04
    my += (tmy - my) * 0.04
    draw(t)
    raf = requestAnimationFrame(loop)
  }

  resize()
  addEventListener('resize', resize)

  if (fine && !reduced) {
    addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect()
      if (e.clientY < r.top || e.clientY > r.bottom) return
      tmx = (e.clientX - r.left) / r.width
      tmy = (e.clientY - r.top) / r.height
    }, { passive: true })
  }

  if (reduced) {
    draw(2.2)
    return
  }
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!raf) loop() }
    else { cancelAnimationFrame(raf); raf = null }
  })
  io.observe(canvas)
}
