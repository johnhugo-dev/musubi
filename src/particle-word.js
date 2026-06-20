/* Particle word (platform) — the whole section's text scatters into particles
   that travel to the side and assemble 結び (Musubi), left to right, one section
   at a time. Scroll back up and the particles flow back into the text. B&W, び red. */

export function createParticleWord(canvas, glyphText = '結び', sectionEls = []) {
  if (!canvas) return null
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

  let w = 0, h = 0, raf = null, t = 0
  const assemble = [0, 0, 0, 0]
  let groups = []
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)

  function sampleString(str, font, maxW) {
    const m = document.createElement('canvas').getContext('2d'); m.font = font
    const words = (str || '').split(/\s+/); const lines = []; let line = ''
    for (const wd of words) { const test = line ? line + ' ' + wd : wd; if (m.measureText(test).width > maxW && line) { lines.push(line); line = wd } else line = test }
    if (line) lines.push(line)
    const fs = parseFloat(font) || 28, lh = fs * 1.2
    const H = Math.max(1, Math.ceil(lh * lines.length + fs * 0.3))
    const oc = document.createElement('canvas'); oc.width = Math.max(1, Math.ceil(maxW)); oc.height = H
    const o = oc.getContext('2d'); o.font = font; o.fillStyle = '#fff'; o.textBaseline = 'top'
    lines.forEach((ln, i) => o.fillText(ln, 0, i * lh + fs * 0.08))
    const d = o.getImageData(0, 0, oc.width, H).data, pts = [], step = 3
    for (let y = 0; y < H; y += step) for (let x = 0; x < oc.width; x += step) {
      if (d[(y * oc.width + x) * 4 + 3] > 130) pts.push({ nx: x / oc.width, ny: y / H })
    }
    return pts
  }

  function build() {
    // glyph -> 4 vertical bands
    const gc = document.createElement('canvas'); gc.width = w; gc.height = h
    const go = gc.getContext('2d'); go.fillStyle = '#fff'; go.textAlign = 'center'; go.textBaseline = 'middle'
    go.font = `${Math.round(Math.min(h * 0.34, w * 0.26))}px serif`
    go.fillText(glyphText, w * 0.7, h * 0.5)
    const gd = go.getImageData(0, 0, w, h).data, gpts = []
    let minX = Infinity, maxX = -Infinity
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
      if (gd[(y * w + x) * 4 + 3] > 130) { gpts.push({ x, y }); if (x < minX) minX = x; if (x > maxX) maxX = x }
    }
    const span = (maxX - minX) || 1
    const bands = [[], [], [], []]
    for (const p of gpts) { const nx = (p.x - minX) / span; bands[Math.max(0, Math.min(3, Math.floor(nx * 4)))].push({ x: p.x, y: p.y, red: nx >= 0.54 }) }

    groups = []
    for (let s = 0; s < 4; s++) {
      const els = sectionEls[s] || []
      const clouds = els.map((el) => {
        const cs = getComputedStyle(el), r = el.getBoundingClientRect()
        return { el, pts: sampleString(el.textContent.trim(), `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, r.width || 300), rect: r }
      }).filter((c) => c.pts.length)
      const band = bands[s].length ? bands[s] : gpts.map((p) => ({ ...p, red: false }))
      const totalPts = clouds.reduce((a, c) => a + c.pts.length, 0) || 1
      const budget = Math.min(900, Math.max(360, Math.round((w * h) / 6500)))
      const parts = []
      let gi = 0
      for (const c of clouds) {
        const n = Math.max(12, Math.round(budget * (c.pts.length / totalPts)))
        for (let k = 0; k < n; k++) {
          const tp = c.pts[(k * 7) % c.pts.length], gp = band[gi % band.length]; gi++
          parts.push({ c, nx: tp.nx, ny: tp.ny, gx: gp.x, gy: gp.y, red: gp.red,
            x: c.rect.left + tp.nx * c.rect.width, y: c.rect.top + tp.ny * c.rect.height, vx: 0, vy: 0,
            sx: 20 + Math.random() * 120, sy: (Math.random() - 0.5) * 50, sz: 0.7 + Math.random() * 1.1, ph: Math.random() })
        }
      }
      groups.push({ clouds, parts })
    }
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    w = canvas.clientWidth; h = canvas.clientHeight
    canvas.width = w * dpr; canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    build()
  }

  function step() {
    t += 0.016
    ctx.clearRect(0, 0, w, h)
    for (let s = 0; s < 4; s++) {
      const grp = groups[s]; if (!grp) continue
      const A = assemble[s]
      const a = ease(A)
      const pa = Math.min(1, A / 0.12)
      const mid = Math.sin(Math.PI * Math.min(1, A))
      for (const c of grp.clouds) { c.rect = c.el.getBoundingClientRect(); c.el.style.opacity = String(1 - pa) }
      for (const p of grp.parts) {
        const r = p.c.rect
        const tx0 = r.left + p.nx * r.width, ty0 = r.top + p.ny * r.height
        let tx = tx0 + (p.gx - tx0) * a + p.sx * mid
        let ty = ty0 + (p.gy - ty0) * a + p.sy * mid
        tx += Math.cos(t * 0.6 + p.ph * 6) * a; ty += Math.sin(t * 0.5 + p.ph * 6) * a
        p.vx += (tx - p.x) * 0.06; p.vy += (ty - p.y) * 0.06
        p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy
        if (pa <= 0.01) continue
        const spd = Math.min(1, (Math.abs(p.vx) + Math.abs(p.vy)) * 0.08)
        if (p.red && a > 0.4) ctx.fillStyle = `rgba(245,80,80,${(0.55 + a * 0.4) * pa})`
        else { const tone = 216 + ((p.ph * 34) | 0); ctx.fillStyle = `rgba(${tone},${tone},${tone - 8},${(0.3 + a * 0.55 + spd * 0.2) * pa})` }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2); ctx.fill()
      }
    }
    raf = requestAnimationFrame(step)
  }

  resize()
  addEventListener('resize', resize)

  if (reduced) { sectionEls.flat().forEach((el) => el && (el.style.opacity = '1')); return { setPart() {} } }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!raf) step() } else { cancelAnimationFrame(raf); raf = null } })
  io.observe(canvas)

  return { setPart(i, v) { if (i >= 0 && i < assemble.length) assemble[i] = Math.max(0, Math.min(1, v)) } }
}
