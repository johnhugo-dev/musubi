/* Particle robot (platform) — black & white particles build a detailed robot.
   Scrolling assembles it part by part, in order: heart/core → head → arms → legs.
   Each section crumbles into the particles that form its part; scroll back up and
   the parts disperse toward the content and the sections re-form. Reduced-motion: static. */

export function createParticleRobot(canvas) {
  if (!canvas) return null
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

  let w = 0, h = 0, raf = null, t = 0
  let COUNT = 1700
  let parts = [], home = [], origin = [], partOf = [], kind = []
  const assemble = [0, 0, 0, 0]              // 0 core, 1 head, 2 arms, 3 legs
  let g = null
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)

  function rrect(o, x, y, wd, ht, r) {
    o.beginPath()
    o.moveTo(x + r, y); o.arcTo(x + wd, y, x + wd, y + ht, r)
    o.arcTo(x + wd, y + ht, x, y + ht, r); o.arcTo(x, y + ht, x, y, r)
    o.arcTo(x, y, x + wd, y, r); o.closePath(); o.fill()
  }

  function geometry() {
    const cx = w * 0.74, baseY = h * 0.9, hgt = h * 0.7, top = baseY - hgt
    const headW = hgt * 0.3, headH = hgt * 0.22, headX = cx - headW / 2, headY = top
    const neckY = headY + headH
    const tW = hgt * 0.42, tH = hgt * 0.34, tX = cx - tW / 2, tY = neckY + hgt * 0.035
    const hipY = tY + tH
    const aW = hgt * 0.09, armY = tY + hgt * 0.015, armH = tH * 0.96
    const armLX = tX - aW - hgt * 0.025, armRX = tX + tW + hgt * 0.025
    const legW = hgt * 0.11, legY = hipY, legH = hgt * 0.2
    return { cx, baseY, hgt, headX, headY, headW, headH, neckY, tX, tY, tW, tH, hipY, aW, armY, armH, armLX, armRX, legW, legY, legH,
      heart: { x: cx, y: tY + tH * 0.4, r: hgt * 0.055 },
      eyeL: { x: cx - headW * 0.2, y: headY + headH * 0.46 }, eyeR: { x: cx + headW * 0.2, y: headY + headH * 0.46 },
      top: headY - hgt * 0.1, bottom: legY + legH + hgt * 0.04 }
  }

  function drawRobot(o) {
    o.fillStyle = '#fff'
    const { cx, hgt, headX, headY, headW, headH, neckY, tX, tY, tW, tH, hipY, aW, armY, armH, armLX, armRX, legW, legY, legH } = g
    // antenna
    o.fillRect(cx - hgt * 0.013, headY - hgt * 0.075, hgt * 0.026, hgt * 0.075)
    o.beginPath(); o.arc(cx, headY - hgt * 0.09, hgt * 0.03, 0, Math.PI * 2); o.fill()
    // head + visor brow
    rrect(o, headX, headY, headW, headH, hgt * 0.06)
    // neck
    o.fillRect(cx - hgt * 0.04, neckY, hgt * 0.08, hgt * 0.035)
    // torso
    rrect(o, tX, tY, tW, tH, hgt * 0.07)
    // shoulders + segmented arms
    rrect(o, armLX, armY, aW, armH * 0.46, aW / 2)
    rrect(o, armLX, armY + armH * 0.52, aW, armH * 0.46, aW / 2)
    rrect(o, armRX, armY, aW, armH * 0.46, aW / 2)
    rrect(o, armRX, armY + armH * 0.52, aW, armH * 0.46, aW / 2)
    // legs + feet
    rrect(o, cx - hgt * 0.13 - legW / 2, legY, legW, legH, legW / 3)
    rrect(o, cx + hgt * 0.13 - legW / 2, legY, legW, legH, legW / 3)
    rrect(o, cx - hgt * 0.13 - legW * 0.85, legY + legH, legW * 1.5, hgt * 0.035, 4)
    rrect(o, cx + hgt * 0.13 - legW * 0.65, legY + legH, legW * 1.5, hgt * 0.035, 4)
  }

  function resample(pts) {
    const out = new Array(COUNT)
    if (!pts.length) { for (let i = 0; i < COUNT; i++) out[i] = { x: w / 2, y: h / 2 }; return out }
    for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0;[pts[i], pts[j]] = [pts[j], pts[i]] }
    for (let i = 0; i < COUNT; i++) out[i] = pts[i % pts.length]
    return out
  }

  function classify(px, py) {
    if (Math.hypot(px - g.heart.x, py - g.heart.y) < g.heart.r * 1.5) return { p: 0, k: 'heart' }
    if (py >= g.hipY - 2) return { p: 3, k: 'body' }                              // legs
    if (px < g.tX - 1 || px > g.tX + g.tW + 1) return { p: 2, k: 'body' }         // arms
    if (py < g.tY) {                                                              // head zone
      const eye = Math.hypot(px - g.eyeL.x, py - g.eyeL.y) < h * 0.022 || Math.hypot(px - g.eyeR.x, py - g.eyeR.y) < h * 0.022
      return { p: 1, k: eye ? 'eye' : 'body' }
    }
    return { p: 0, k: 'body' }                                                    // torso/core
  }

  function build() {
    g = geometry()
    const oc = document.createElement('canvas'); oc.width = w; oc.height = h
    const o = oc.getContext('2d'); drawRobot(o)
    const d = o.getImageData(0, 0, w, h).data, pts = [], step = 4
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
      if (d[(y * w + x) * 4 + 3] > 130) pts.push({ x: x + (Math.random() - 0.5) * step, y: y + (Math.random() - 0.5) * step })
    }
    home = resample(pts)
    partOf = new Array(COUNT); kind = new Array(COUNT); origin = new Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      const c = classify(home[i].x, home[i].y)
      partOf[i] = c.p; kind[i] = c.k
      origin[i] = { x: w * (0.14 + Math.random() * 0.32), y: h * (0.3 + Math.random() * 0.42) }
    }
    if (!parts.length) {
      parts = new Array(COUNT)
      for (let i = 0; i < COUNT; i++) { const o2 = origin[i]; parts[i] = { x: o2.x, y: o2.y, vx: 0, vy: 0, sz: 0.7 + Math.random() * 1.2, ph: Math.random() } }
    } else { parts.length = COUNT; for (let i = 0; i < COUNT; i++) if (!parts[i]) { const o2 = origin[i]; parts[i] = { x: o2.x, y: o2.y, vx: 0, vy: 0, sz: 1.2, ph: 0.5 } } }
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    w = canvas.clientWidth; h = canvas.clientHeight
    canvas.width = w * dpr; canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    COUNT = Math.min(2400, Math.max(1200, Math.round((w * h) / 1500)))
    build()
  }

  function step() {
    t += 0.016
    ctx.clearRect(0, 0, w, h)
    for (let i = 0; i < COUNT; i++) {
      const a = ease(assemble[partOf[i]])
      const o = origin[i], hm = home[i]
      let tx = o.x + (hm.x - o.x) * a, ty = o.y + (hm.y - o.y) * a
      tx += Math.cos(t * 0.6 + parts[i].ph * 6) * 1.2 * a
      ty += Math.sin(t * 0.5 + parts[i].ph * 6) * 1.2 * a
      const p = parts[i]
      p.vx += (tx - p.x) * 0.05; p.vy += (ty - p.y) * 0.05
      p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy
      const spd = Math.min(1, (Math.abs(p.vx) + Math.abs(p.vy)) * 0.08)
      const k = kind[i]
      if ((k === 'heart' || k === 'eye') && a > 0.45) {
        const pulse = k === 'heart' ? 0.7 + Math.sin(t * 2.4) * 0.3 : 1
        ctx.fillStyle = `rgba(245,80,80,${(0.85 * a) * pulse})`
        ctx.beginPath(); ctx.arc(p.x, p.y, p.sz + (k === 'heart' ? 1.6 : 1.2), 0, Math.PI * 2); ctx.fill()
      } else {
        const tone = 212 + ((parts[i].ph * 38) | 0)
        ctx.fillStyle = `rgba(${tone},${tone},${tone - 8},${0.2 + a * 0.6 + spd * 0.2})`
        ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2); ctx.fill()
      }
    }
    raf = requestAnimationFrame(step)
  }

  resize()
  addEventListener('resize', resize)

  if (reduced) {
    assemble.fill(1); ctx.clearRect(0, 0, w, h)
    for (let i = 0; i < COUNT; i++) { ctx.fillStyle = (kind[i] === 'heart' || kind[i] === 'eye') ? 'rgba(225,75,75,0.8)' : 'rgba(230,228,222,0.7)'; ctx.beginPath(); ctx.arc(home[i].x, home[i].y, parts[i].sz, 0, Math.PI * 2); ctx.fill() }
    return { setPart() {} }
  }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!raf) step() } else { cancelAnimationFrame(raf); raf = null } })
  io.observe(canvas)

  return { setPart(i, v) { if (i >= 0 && i < assemble.length) assemble[i] = Math.max(0, Math.min(1, v)) } }
}
