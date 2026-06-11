/* Hero field — flowing silk.
   The red thread, elevated: broad ribbons of silk twist and flow across
   the hero, catching light along their folds, knotting at the centre.
   Warps toward the cursor; drifts and fades on scroll. Bold, not busy.
   Static frame under reduced motion. */

export function createHeroField(canvas, opts = {}) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = matchMedia('(pointer: fine)').matches
  const hero = canvas.closest('.hero') || canvas.parentElement

  const N = 96                              // samples per ribbon
  let w = 0, h = 0, raf = null, t = 0
  let mx = -1, my = -1, tmx = -1, tmy = -1
  let warp = 0, twarp = 0                    // cursor warp strength 0..1
  let sk = 0, tsk = 0                        // scroll progress 0..1

  // ribbons, back → front
  const ribbons = [
    { cy: 0.46, amp: 0.20, width: 0.030, freq: 1.6, twist: 3.4, speed: -0.34, phase: 1.7, depth: 0.45 },
    { cy: 0.52, amp: 0.135, width: 0.052, freq: 2.3, twist: 2.7, speed: 0.46, phase: 0.0, depth: 1.0 },
  ]

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    w = canvas.clientWidth; h = canvas.clientHeight
    canvas.width = w * dpr; canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // spine point of a ribbon at parameter s (0..1)
  function spine(rb, s) {
    const x = (-0.08 + s * 1.16) * w        // bleed past both edges
    let y = rb.cy * h
      + Math.sin(s * rb.freq * Math.PI * 2 + t * rb.speed + rb.phase) * rb.amp * h
      + Math.sin(s * 5.1 + t * rb.speed * 0.6 + rb.phase) * rb.amp * h * 0.28
    // cursor warp — a travelling swell toward the pointer
    if (warp > 0.001 && mx >= 0) {
      const dxn = (x - mx) / w
      const g = Math.exp(-(dxn * dxn) / 0.012)
      y += (my - y) * 0.45 * g * warp
    }
    y -= sk * h * 0.12                       // drift up on scroll
    return { x, y }
  }

  function buildRibbon(rb) {
    const top = new Array(N + 1), bot = new Array(N + 1), sheen = new Array(N + 1)
    let prev = spine(rb, -0.001)
    for (let i = 0; i <= N; i++) {
      const s = i / N
      const p = spine(rb, s)
      // tangent → normal
      let tx = p.x - prev.x, ty = p.y - prev.y
      const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl
      const nx = -ty, ny = tx
      // twisting width: ribbon turns face-on ↔ edge-on
      const tw = Math.sin(s * rb.twist * Math.PI + t * rb.speed * 1.4 + rb.phase)
      const taper = Math.sin(Math.PI * Math.min(Math.max(s, 0.001), 0.999))
      const hw = rb.width * w * taper * (0.18 + 0.82 * Math.abs(tw))
      top[i] = { x: p.x + nx * hw, y: p.y + ny * hw }
      bot[i] = { x: p.x - nx * hw, y: p.y - ny * hw }
      sheen[i] = Math.max(0, 1 - Math.abs(tw)) * taper      // bright where edge-on
      prev = p
    }
    return { top, bot, sheen }
  }

  function drawRibbon(rb) {
    const { top, bot, sheen } = buildRibbon(rb)
    const a = (0.5 + rb.depth * 0.5) * (1 - sk * 0.35)

    // soft underglow
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(top[0].x, top[0].y)
    for (let i = 1; i <= N; i++) ctx.lineTo(top[i].x, top[i].y)
    for (let i = N; i >= 0; i--) ctx.lineTo(bot[i].x, bot[i].y)
    ctx.closePath()
    if (rb.depth > 0.8) { ctx.shadowBlur = 36; ctx.shadowColor = `rgba(225,75,75,${0.4 * a})` }

    // body gradient: deep crimson → red → coral highlight along the flow
    const g = ctx.createLinearGradient(0, 0, w, 0)
    g.addColorStop(0.0, `rgba(120,18,26,${a * 0.55})`)
    g.addColorStop(0.30, `rgba(190,40,50,${a * 0.9})`)
    g.addColorStop(0.55, `rgba(225,75,75,${a})`)
    g.addColorStop(0.78, `rgba(247,150,118,${a})`)
    g.addColorStop(1.0, `rgba(150,28,34,${a * 0.5})`)
    ctx.fillStyle = g
    ctx.fill()
    ctx.restore()

    // fold shadow down the spine — gives the silk its turn
    ctx.beginPath()
    for (let i = 0; i <= N; i++) {
      const mxp = (top[i].x + bot[i].x) / 2, myp = (top[i].y + bot[i].y) / 2
      i === 0 ? ctx.moveTo(mxp, myp) : ctx.lineTo(mxp, myp)
    }
    ctx.strokeStyle = `rgba(70,8,12,${a * 0.5})`
    ctx.lineWidth = 1.2; ctx.lineCap = 'round'; ctx.stroke()

    // light catching the folds — bright glints where the ribbon is edge-on
    for (let i = 0; i <= N; i++) {
      if (sheen[i] < 0.55) continue
      const e = sheen[i]
      ctx.fillStyle = `rgba(255,244,236,${(e - 0.5) * 1.2 * a})`
      ctx.beginPath(); ctx.arc(top[i].x, top[i].y, 1.6 + e * 1.8, 0, Math.PI * 2); ctx.fill()
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h)

    for (const rb of ribbons) drawRibbon(rb)

    // the knot — luminous core where the silk gathers
    const kx = 0.64 * w, ky = ribbons[1].cy * h
      + Math.sin(0.64 * ribbons[1].freq * Math.PI * 2 + t * ribbons[1].speed + ribbons[1].phase) * ribbons[1].amp * h
      - sk * h * 0.12
    const breathe = (40 + Math.sin(t * 1.3) * 8) * (1 - sk * 0.3)
    const kg = ctx.createRadialGradient(kx, ky, 0, kx, ky, breathe)
    kg.addColorStop(0, `rgba(255,248,242,${0.85 * (1 - sk * 0.4)})`)
    kg.addColorStop(0.3, `rgba(225,75,75,${0.5 * (1 - sk * 0.4)})`)
    kg.addColorStop(1, 'rgba(225,75,75,0)')
    ctx.fillStyle = kg
    ctx.beginPath(); ctx.arc(kx, ky, breathe, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = `rgba(255,250,246,${0.95 * (1 - sk * 0.5)})`
    ctx.beginPath(); ctx.arc(kx, ky, 4, 0, Math.PI * 2); ctx.fill()

    // cursor halo
    if (mx >= 0 && warp > 0.01) {
      const cg = ctx.createRadialGradient(mx, my, 0, mx, my, 130)
      cg.addColorStop(0, `rgba(225,75,75,${0.1 * warp})`); cg.addColorStop(1, 'rgba(225,75,75,0)')
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(mx, my, 130, 0, Math.PI * 2); ctx.fill()
    }
  }

  function step() {
    t += 0.016
    if (tmx >= 0) { mx += (tmx - mx) * 0.1; my += (tmy - my) * 0.1 }
    warp += (twarp - warp) * 0.06
    sk += (tsk - sk) * 0.08
    draw()
    raf = requestAnimationFrame(step)
  }

  function onScroll() {
    if (!hero) return
    const top = hero.getBoundingClientRect().top
    tsk = Math.min(1, Math.max(0, -top / (hero.offsetHeight * 0.85)))
  }

  resize()
  addEventListener('resize', resize)
  addEventListener('scroll', onScroll, { passive: true })

  if (fine && !reduced) {
    addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect()
      if (e.clientY < r.top || e.clientY > r.bottom) { twarp = 0; return }
      tmx = e.clientX - r.left; tmy = e.clientY - r.top; twarp = 1
    }, { passive: true })
    addEventListener('pointerleave', () => { twarp = 0 })
  }

  if (reduced) { draw(); return }
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!raf) step() }
    else { cancelAnimationFrame(raf); raf = null }
  })
  io.observe(canvas)
}
