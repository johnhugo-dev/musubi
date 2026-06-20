/* Particle field, Musubi's generative hero.
   ~1600 particles flow as one organism: they tie a knot, scatter, reform
   into 結, scatter again, and gather into a sphere, driven by scroll.
   They flee the cursor and trail red threads toward it. Pauses offscreen;
   a single static formation under reduced motion. */

export function createParticleField(canvas) {
  if (!canvas) return null
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = matchMedia('(pointer: fine)').matches

  let w = 0, h = 0, raf = null, t = 0
  let mx = -1, my = -1, tmx = -1, tmy = -1
  let progress = 0, tProgress = 0
  let parts = [], shapes = []
  let COUNT = 1500
  let figHands = null, figStart = 0, figEnd = 0

  // ---- shape builders (each returns COUNT points) ----
  function center() { return { cx: w * 0.5, cy: h * 0.52, s: Math.min(w, h) * (w < 760 ? 0.42 : 0.5) } }
  // where the human / machine / thread sit, for the headline words to label
  function labelTargets() {
    const { cx, cy, s } = center()
    const hgt = s * 1.5, baseY = cy + s * 0.55, gap = s * 0.92
    return {
      human: { x: cx - gap, y: baseY - hgt * 0.86 },
      machine: { x: cx + gap, y: baseY - hgt * 0.86 },
      thread: { x: cx, y: baseY - hgt * 0.5 + s * 0.34 },
    }
  }

  function resample(pts) {
    const out = new Array(COUNT)
    if (!pts.length) { for (let i = 0; i < COUNT; i++) out[i] = { x: w / 2, y: h / 2 }; return out }
    // shuffle
    for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0;[pts[i], pts[j]] = [pts[j], pts[i]] }
    for (let i = 0; i < COUNT; i++) out[i] = pts[i % pts.length]
    return out
  }

  function fromDraw(drawFn) {
    const oc = document.createElement('canvas'); oc.width = w; oc.height = h
    const o = oc.getContext('2d')
    drawFn(o)
    const d = o.getImageData(0, 0, w, h).data
    const pts = [], step = 4
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
      if (d[(y * w + x) * 4 + 3] > 130) pts.push({ x: x + (Math.random() - 0.5) * step, y: y + (Math.random() - 0.5) * step })
    }
    return resample(pts)
  }

  function glyphShape(ch) {
    const { cx, cy, s } = center()
    return fromDraw((o) => {
      o.fillStyle = '#fff'; o.textAlign = 'center'; o.textBaseline = 'middle'
      o.font = `700 ${s * 1.5}px Georgia, serif`
      o.fillText(ch, cx, cy + s * 0.05)
    })
  }

  function trefoilShape() {
    const { cx, cy, s } = center(); const pts = []
    for (let i = 0; i < COUNT; i++) {
      const a = (i / COUNT) * Math.PI * 2
      const x = Math.sin(a) + 2 * Math.sin(2 * a)
      const y = Math.cos(a) - 2 * Math.cos(2 * a)
      pts.push({ x: cx + x * s * 0.26 + (Math.random() - 0.5) * 6, y: cy + y * s * 0.26 + (Math.random() - 0.5) * 6 })
    }
    return pts
  }

  function sphereShape() {
    const { cx, cy, s } = center(); const r = s * 0.62; const pts = []
    for (let i = 0; i < COUNT; i++) {
      const ring = Math.random() < 0.55
      const ang = Math.random() * Math.PI * 2
      const rad = ring ? r * (0.92 + Math.random() * 0.08) : r * Math.sqrt(Math.random())
      pts.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad * 0.96 })
    }
    return pts
  }

  // HUMAN, rounded head, organic tapered body, reaching hand. Filled & solid.
  function drawPerson(o, x, baseY, hgt, dir) {
    o.fillStyle = '#fff'; o.strokeStyle = '#fff'; o.lineCap = 'round'; o.lineJoin = 'round'
    const hr = hgt * 0.13
    const headY = baseY - hgt + hr
    const shoulderY = headY + hr * 1.7
    const hipY = baseY - hgt * 0.42
    const handX = x + dir * hgt * 0.33, handY = baseY - hgt * 0.52
    // head
    o.beginPath(); o.arc(x, headY, hr, 0, Math.PI * 2); o.fill()
    // neck
    o.lineWidth = hr * 0.8; o.beginPath(); o.moveTo(x, headY + hr * 0.5); o.lineTo(x, shoulderY); o.stroke()
    // torso, wide rounded shoulders tapering to waist (filled)
    o.beginPath()
    o.moveTo(x - hgt * 0.17, shoulderY)
    o.quadraticCurveTo(x - hgt * 0.2, shoulderY + hgt * 0.04, x - hgt * 0.1, hipY)
    o.lineTo(x + hgt * 0.1, hipY)
    o.quadraticCurveTo(x + hgt * 0.2, shoulderY + hgt * 0.04, x + hgt * 0.17, shoulderY)
    o.quadraticCurveTo(x, shoulderY - hgt * 0.04, x - hgt * 0.17, shoulderY)
    o.closePath(); o.fill()
    // legs (rounded)
    o.lineWidth = hgt * 0.09
    o.beginPath(); o.moveTo(x - hgt * 0.05, hipY); o.lineTo(x - hgt * 0.08, baseY); o.stroke()
    o.beginPath(); o.moveTo(x + hgt * 0.05, hipY); o.lineTo(x + hgt * 0.08, baseY); o.stroke()
    // outer arm down at side
    o.lineWidth = hgt * 0.06
    o.beginPath(); o.moveTo(x - dir * hgt * 0.15, shoulderY + hgt * 0.02); o.lineTo(x - dir * hgt * 0.19, hipY); o.stroke()
    // inner arm reaching out + hand
    o.beginPath(); o.moveTo(x + dir * hgt * 0.14, shoulderY + hgt * 0.02); o.lineTo(handX, handY); o.stroke()
    o.beginPath(); o.arc(handX, handY, hgt * 0.04, 0, Math.PI * 2); o.fill()
    return { handX, handY }
  }

  // MACHINE, square antenna head with a visor, blocky body, jointed arm, claw, feet.
  function drawMachine(o, x, baseY, hgt, dir) {
    o.fillStyle = '#fff'; o.strokeStyle = '#fff'; o.lineCap = 'butt'; o.lineJoin = 'miter'
    const hs = hgt * 0.25
    const headCY = baseY - hgt + hs * 0.6
    const shoulderY = headCY + hs * 0.6
    const hipY = baseY - hgt * 0.36
    const bw = hgt * 0.34
    const handX = x + dir * hgt * 0.33, handY = baseY - hgt * 0.52
    // antenna with ball
    o.lineWidth = hgt * 0.022
    o.beginPath(); o.moveTo(x, headCY - hs * 0.5); o.lineTo(x, headCY - hs * 1.0); o.stroke()
    o.beginPath(); o.arc(x, headCY - hs * 1.08, hgt * 0.032, 0, Math.PI * 2); o.fill()
    // square head + boxy torso
    o.fillRect(x - hs * 0.5, headCY - hs * 0.5, hs, hs)
    o.fillRect(x - bw * 0.5, shoulderY, bw, hipY - shoulderY)
    // cut a visor (eyes) and a chest seam so it reads as a machine
    o.save(); o.globalCompositeOperation = 'destination-out'
    o.fillRect(x - hs * 0.3, headCY - hs * 0.12, hs * 0.6, hs * 0.22)
    o.fillRect(x - bw * 0.32, shoulderY + hgt * 0.07, bw * 0.64, hgt * 0.014)
    o.restore()
    // boxy legs + feet
    const lw = hgt * 0.11
    o.fillRect(x - hgt * 0.12 - lw / 2, hipY, lw, hgt * 0.33)
    o.fillRect(x + hgt * 0.12 - lw / 2, hipY, lw, hgt * 0.33)
    o.fillRect(x - hgt * 0.12 - lw, baseY - hgt * 0.04, lw * 1.7, hgt * 0.045)
    o.fillRect(x + hgt * 0.12 - lw * 0.7, baseY - hgt * 0.04, lw * 1.7, hgt * 0.045)
    // outer arm (boxy)
    o.lineWidth = hgt * 0.075
    o.beginPath(); o.moveTo(x - dir * bw * 0.5, shoulderY + hgt * 0.04); o.lineTo(x - dir * hgt * 0.21, hipY); o.stroke()
    // jointed reaching arm + claw
    const ex = x + dir * hgt * 0.22, ey = shoulderY + hgt * 0.05
    o.beginPath(); o.moveTo(x + dir * bw * 0.5, shoulderY + hgt * 0.04); o.lineTo(ex, ey); o.lineTo(handX, handY); o.stroke()
    o.fillRect(handX - hgt * 0.035, handY - hgt * 0.035, hgt * 0.07, hgt * 0.07)
    return { handX, handY }
  }

  function figuresShape() {
    const { cx, cy, s } = center()
    return fromDraw((o) => {
      const hgt = s * 1.5, baseY = cy + s * 0.55, gap = s * 0.92
      const L = drawPerson(o, cx - gap, baseY, hgt, 1)     // human
      const Rr = drawMachine(o, cx + gap, baseY, hgt, -1)  // machine
      figHands = { lx: L.handX, ly: L.handY, rx: Rr.handX, ry: Rr.handY, droop: s * 0.13 }
      o.lineWidth = hgt * 0.034
      o.beginPath()
      o.moveTo(L.handX, L.handY)
      o.quadraticCurveTo(cx, (L.handY + Rr.handY) / 2 + s * 0.13, Rr.handX, Rr.handY)
      o.stroke()
    })
  }

  function buildShapes() { shapes = [trefoilShape(), glyphShape('結'), figuresShape(), sphereShape()] }
  function computeFigWindow() { let acc = 0; for (const seg of TL) { if (seg.hold === 2) { figStart = acc; figEnd = acc + seg.len; return } acc += seg.len } }

  /* scroll timeline, HOLD beats keep a formation fully formed across a span;
     MORPH beats scatter→reform between them. Figures get the longest hold. */
  const TL = [
    { hold: 0, len: 0.08 },
    { morph: 0, len: 0.10 },
    { hold: 1, len: 0.12 },
    { morph: 1, len: 0.10 },
    { hold: 2, len: 0.26 },   // two people, dwell here
    { morph: 2, len: 0.10 },
    { hold: 3, len: 0.14 },
  ]

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    w = canvas.clientWidth; h = canvas.clientHeight
    canvas.width = w * dpr; canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    COUNT = Math.min(2800, Math.max(1600, Math.round((w * h) / 560)))
    buildShapes()
    computeFigWindow()
    if (!parts.length) {
      parts = new Array(COUNT)
      for (let i = 0; i < COUNT; i++) {
        const s = shapes[0][i]
        parts[i] = { x: s.x, y: s.y, vx: 0, vy: 0,
          red: Math.random() < 0.26, sz: 1.3 + Math.random() * 1.5,
          sa: Math.random() * Math.PI * 2, samp: 14 + Math.random() * 34, sang: Math.random() * Math.PI * 2 }
      }
    } else { parts.length = COUNT; for (let i = 0; i < COUNT; i++) if (!parts[i]) parts[i] = { x: w / 2, y: h / 2, vx: 0, vy: 0, red: Math.random() < 0.26, sz: 1.9, sa: 0, samp: 26, sang: 0 } }
  }

  // target for particle i at global progress p (0..1), via the hold/morph timeline
  function target(i, p) {
    let acc = 0
    for (let k = 0; k < TL.length; k++) {
      const seg = TL[k], last = k === TL.length - 1
      if (p <= acc + seg.len || last) {
        if (seg.hold != null) { const s = shapes[seg.hold][i]; return { x: s.x, y: s.y } }
        const tt = Math.max(0, Math.min(1, (p - acc) / seg.len))
        const e = tt < 0.5 ? 2 * tt * tt : 1 - Math.pow(-2 * tt + 2, 2) / 2
        const a = shapes[seg.morph][i], b = shapes[seg.morph + 1][i]
        const scat = Math.sin(Math.PI * tt) * parts[i].samp
        return { x: a.x + (b.x - a.x) * e + Math.cos(parts[i].sang) * scat,
                 y: a.y + (b.y - a.y) * e + Math.sin(parts[i].sang) * scat }
      }
      acc += seg.len
    }
    const s = shapes[0][i]; return { x: s.x, y: s.y }
  }

  function step() {
    t += 0.016
    progress += (tProgress - progress) * 0.06
    if (tmx >= 0) { mx += (tmx - mx) * 0.12; my += (tmy - my) * 0.12 }

    ctx.clearRect(0, 0, w, h)
    const R = 120, R2 = R * R

    for (let i = 0; i < COUNT; i++) {
      const pt = parts[i]
      const tg = target(i, progress)
      // idle breathing
      const bx = Math.cos(t * 0.5 + pt.sa) * 1.2, by = Math.sin(t * 0.45 + pt.sa) * 1.2
      pt.vx += (tg.x + bx - pt.x) * 0.045
      pt.vy += (tg.y + by - pt.y) * 0.045
      // cursor repulsion + thread
      let near = 0
      if (mx >= 0) {
        const dx = pt.x - mx, dy = pt.y - my, d2 = dx * dx + dy * dy
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / R)
          pt.vx += (dx / d) * f * 3.2; pt.vy += (dy / d) * f * 3.2
          near = f
        }
      }
      pt.vx *= 0.82; pt.vy *= 0.82
      pt.x += pt.vx; pt.y += pt.vy

      const spd = Math.min(1, (Math.abs(pt.vx) + Math.abs(pt.vy)) * 0.08)
      if (near > 0.15) {
        ctx.strokeStyle = `rgba(225,75,75,${near * 0.5})`; ctx.lineWidth = 0.6
        ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(mx, my); ctx.stroke()
      }
      if (pt.red || near > 0.2 || spd > 0.4) {
        const a = 0.72 + near * 0.28 + spd * 0.2
        ctx.fillStyle = `rgba(245,${95 + near * 80},${95 + near * 60},${Math.min(1, a)})`
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.sz + near * 1.6 + spd, 0, Math.PI * 2); ctx.fill()
      } else {
        ctx.fillStyle = `rgba(240,236,228,${0.62 + spd * 0.35})`
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.sz, 0, Math.PI * 2); ctx.fill()
      }
    }

    // explicit red thread between human & machine during their beat
    if (figHands) {
      const fade = 0.06
      let v = Math.min(1, (progress - (figStart - fade)) / fade) * Math.min(1, ((figEnd + fade) - progress) / fade)
      v = Math.max(0, Math.min(1, v))
      if (v > 0.01) {
        ctx.save()
        ctx.strokeStyle = `rgba(225,75,75,${0.9 * v})`; ctx.lineWidth = 3.5; ctx.lineCap = 'round'
        ctx.shadowBlur = 16; ctx.shadowColor = 'rgba(225,75,75,0.8)'
        ctx.beginPath(); ctx.moveTo(figHands.lx, figHands.ly)
        ctx.quadraticCurveTo((figHands.lx + figHands.rx) / 2, (figHands.ly + figHands.ry) / 2 + figHands.droop, figHands.rx, figHands.ry)
        ctx.stroke()
        // a travelling pulse along the thread
        const tp = (t * 0.25) % 1, u = 1 - tp
        const px = u * u * figHands.lx + 2 * u * tp * ((figHands.lx + figHands.rx) / 2) + tp * tp * figHands.rx
        const py = u * u * figHands.ly + 2 * u * tp * ((figHands.ly + figHands.ry) / 2 + figHands.droop) + tp * tp * figHands.ry
        ctx.fillStyle = `rgba(255,245,238,${v})`; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill()
        ctx.restore()
      }
    }

    if (mx >= 0) {
      const g = ctx.createRadialGradient(mx, my, 0, mx, my, R)
      g.addColorStop(0, 'rgba(225,75,75,0.06)'); g.addColorStop(1, 'rgba(225,75,75,0)')
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, R, 0, Math.PI * 2); ctx.fill()
    }
    raf = requestAnimationFrame(step)
  }

  resize()
  addEventListener('resize', resize)
  if (fine && !reduced) {
    addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect()
      if (e.clientY < r.top || e.clientY > r.bottom) { tmx = -1; return }
      tmx = e.clientX - r.left; tmy = e.clientY - r.top
    }, { passive: true })
    addEventListener('pointerleave', () => { tmx = -1 })
  }

  if (reduced) { tProgress = progress = 0.5; for (let i = 0; i < COUNT; i++) { const s = shapes[1][i]; parts[i].x = s.x; parts[i].y = s.y } ; step(); cancelAnimationFrame(raf); raf = null; // single frame
    // draw one static frame
    ctx.clearRect(0,0,w,h); for (let i=0;i<COUNT;i++){ const pt=parts[i]; ctx.fillStyle = pt.red?'rgba(225,75,75,0.7)':'rgba(237,232,221,0.4)'; ctx.beginPath(); ctx.arc(pt.x,pt.y,pt.sz,0,Math.PI*2); ctx.fill() }
    return { setProgress() {}, getLabelTargets: labelTargets }
  }

  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!raf) step() } else { cancelAnimationFrame(raf); raf = null }
  })
  io.observe(canvas)

  return { setProgress(p) { tProgress = Math.max(0, Math.min(1, p)) }, getLabelTargets: labelTargets }
}
