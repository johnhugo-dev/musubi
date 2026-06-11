# Musubi — Agentic AI site (v3)

Dark, motion-driven marketing site for Hugo's agentic AI brand. Twelve pages with a fin.ai-style mega-menu navigation, GSAP ScrollTrigger + Lenis for the premium scroll feel.
No framework, no UI kit — everything custom, so nothing looks stock.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173  (add --port 3000 to change)
npm run build        # static output in /dist
```

Node 18+.

## Pages

| Page | What it does | Signature motion |
|---|---|---|
| `index.html` | Thesis + the whole story in miniature | Preloader curtain · multi-strand thread hero (mouse-reactive) · pinned scroll-scrubbed "agents at work" scene · scroll-filled manifesto |
| `platform.html` | The four agent capabilities | Alternating sections with staged console vignettes that "type" in |
| `technology.html` | The Musubi Loop + guardrails | Scroll-drawn SVG loop diagram (sticky), step list |
| `results.html` | Anonymized case studies | Count-up metrics, scroll-drawn chart |
| `pricing.html` | Tiers + straight-answer FAQ | Accordion, reveals |
| `customer-operations.html`, `back-office.html`, `data-operations.html`, `trust-safety.html` | One solution page per Hugo service line | Stat bands, console vignettes |
| `security.html` | Control model, six guarantees, compliance | Console + reveals |
| `insights.html` | Sample editorial (replace with real posts) | Card grid |
| `about.html` | The Musubi x Hugo story | Two-column essay, stats |

Nav (fin.ai-style dropdown mega-menu: Platform / Solutions / Technology / Customers / Resources / Pricing), closing CTA band and sitemap footer are shared — single source in `src/layout.js`. Menu structure is the `MENU` array at the top of that file.

## Motion system (`src/motion.js`)

Drop these attributes on any element, on any page:

- `data-split` — word-by-word masked headline reveal
- `data-reveal` (+ optional `data-delay="0.2"`) — fade/rise on enter
- `data-parallax` (+ `data-speed`) — slow vertical drift
- `data-count="72"` (+ `data-dec="1"`) — count-up number
- `data-fill` — scroll-scrubbed word-fill paragraph
- `data-draw` on an SVG path — draws on with scroll

Everything degrades to fully visible, static content under
`prefers-reduced-motion`, and the canvas threads pause offscreen.

## Placeholders to replace before anything public

1. **Brand name** — IMPORTANT: the boss never stated the name in the transcript; he said it is "a Japanese word for the mysterious force that connects people" and that he would share it. "Musubi" is an inference matching that description — confirm the real name with him. Inferred from the meeting ("a Japanese word for the
   mysterious force that connects people"). Find-and-replace if the real name differs
   (also the 結び glyphs and `loader-glyph`).
2. **All metrics** (72%, 61%, 99.2%, 14 days, "150+ brands", chart) — illustrative.
3. **Pricing** ($0.89/completed task) — structure, not a real price.
4. **Console vignette names** (A. Okafor, M. Adeyemi) — fictional.
5. **Forms** don't submit — wire to HubSpot/CRM.
6. Compliance claims (ISO/SOC/HIPAA/GDPR) — confirm against Hugo's actual certs.

## Iterating

- Section copy lives in the HTML files; design tokens at the top of `src/style.css`.
- To add a page: copy any inner page, add it to `vite.config.js` inputs, add a nav
  link in `src/layout.js`.
