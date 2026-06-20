# Musubi — Asset Generation Pack (photography + video)

Goal: replace the placeholder stock with original, on-brand imagery and a hero film, to take the site to 10/10.

> The site applies an automatic **ink + red duotone** treatment to photos, so generate **moody, low-key, desaturated** images with strong contrast. Avoid competing colors — the only saturated color should be the red accent.

---

## 0. Master art-direction (append to EVERY prompt)

```
Cinematic, premium, restrained. Deep near-black background (ink #07080d), warm
off-white subjects (#f4f0e8), a single luminous red thread/accent (#e14b4b).
High contrast, moody low-key lighting, soft volumetric haze, fine 35mm film grain,
shallow depth of field, generous negative space. Editorial and aspirational, not
stock. Muted, desaturated palette except the red accent. No text, no words, no
logos, no watermarks, no UI.
```

**Negative prompt (images):** `text, words, captions, watermark, logo, brand name, UI, extra fingers, deformed hands, distorted faces, lowres, jpeg artifacts, oversaturated, neon rainbow, cartoon, 3d render look, stocky`

**Tools:** Images → Midjourney v6 / Flux 1.1 Pro / Ideogram. Video → **Google Veo 3**.
Best results: **image-to-video** — generate the still first (Midjourney/Flux), then feed it
to Veo 3 with the clip prompt, for consistency across the 7 clips.
**License:** use a plan that allows commercial use; do NOT depict real brands or recognizable real people.

---

## 1. HERO FILM — "The thread between human and machine"

A 20–30s cinematic film, stitched from 5–8s clips. It should make a viewer *feel*
the future, then resolve to the brand. Slow, deliberate camera. 16:9 master
(1920×1080 or 4K) + optional 9:16 for mobile. Mostly visual (autoplay muted).

**Clip 1 — the thread is born**
`A single luminous red thread drifting weightless through pure black, slowly curling and tying itself into a soft knot, particles of light around it. Macro, slow dolly. [+ master art-direction]`

**Clip 2 — human reaches** (the signature shot)
`Extreme close-up: a human hand and a sleek matte-metal robotic hand slowly reaching toward each other across darkness, a thin red thread of light connecting their fingertips, about to touch. Shallow depth of field, red rim light. [+ master]`

**Clip 3 — human hope**
`A calm, hopeful person's face softly lit by the cool glow of an unseen screen at night, looking slightly upward, faint red reflection in the eyes. Intimate, cinematic. [+ master]`

**Clip 4 — work, completed**
`Wide aerial of a vast operations floor / fulfillment center at night, streaks of warm red light flowing through the aisles like tasks completing, long-exposure light trails. [+ master]`

**Clip 5 — intelligence assembles**
`Thousands of fine particles of light streaming through darkness and assembling into an organized, glowing geometric form, calm and precise. [+ master]`

**Clip 6 — growth**
`Time-lapse of a single sprout growing from dark soil, a delicate red thread of light spiralling upward around its stem as it rises toward a soft light. [+ master]`

**Clip 7 — the clasp (finale)**
`A human hand and a robotic hand clasp together, a red thread of light winding around them binding them as one; slow pull-back into darkness. [+ master]`

**Optional voiceover script** (calm, warm, unhurried):
- "Every outcome begins as a connection."
- "Between people, and the machines they've learned to trust."
- "We tie human judgment to machine scale —"
- "and carry the work, all the way to done."
- "Musubi. The thread between human and machine."

**Tech specs:** mp4 (H.264), 1920×1080+, ~20–30s, no essential audio (plays muted),
ideally loop-friendly. Also export a **poster frame** as `hero-poster.jpg`.
When ready, drop `hero.mp4` + `hero-poster.jpg` in `public/media/` and tell me — I'll
wire a video layer behind the particle hero.

---

## 2. PHOTOGRAPHY — one prompt per image slot

Replace the matching file in `public/media/` (keep the same filename). Suggested
size: **~2000px wide, JPG**. Aspect: cards ≈ 3:2, page-hero backdrops ≈ 16:9/21:9.

| File | Used on | Prompt (append master art-direction) |
|---|---|---|
| `build.jpg` | Build pillar, Platform/Data hero | `A lone engineer silhouetted at a glowing dark workstation, faint streams of red data-light rising from the screens, deep shadow, volumetric haze.` |
| `connect.jpg` | Connect pillar, Customer-Ops hero | `Two people's hands almost meeting in moody light, a thin red thread of light connecting them; or a calm agent in a headset lit by a single warm key light in darkness.` |
| `transform.jpg` | Transform pillar, Back-Office hero | `An orderly night operations desk seen from above, scattered papers reorganizing into clean rows, a red line of light sweeping across, long-exposure feel.` |
| `case-app.jpg` | Consumer-app / Fintech case | `A person's face and hand intimately lit by the glow of a phone in the dark, soft red reflection, quiet and human.` |
| `case-ai.jpg` | Frontier-AI / Data case | `Macro of a precision camera lens / smart-glasses edge catching a thin red light, ultra-clean, futuristic, dark background.` |
| `case-logistics.jpg` | Logistics / Back-Office case | `A massive warehouse at night with endless racking, red light trails flowing down the aisles, sense of scale and motion.` |
| `team.jpg` | Results, About hero | `A small diverse team in a dark studio lit warmly from one side, looking forward with quiet confidence, hopeful and cinematic.` |
| `security.jpg` | Security hero | `An abstract vault / interlocking geometric forms of brushed metal in deep shadow, a single red seam of light, sense of protection.` |
| `trust.jpg` | Trust & Safety hero | `A calm human reviewer in profile, half-lit in moody light, composed and attentive; or an abstract shield of light in darkness.` |
| `page.jpg` | Technology / Pricing / Insights hero | `Pure brand texture: a single red thread of light weaving and knotting through black, elegant, minimal, lots of negative space.` |
| `insights.jpg` | Insights featured post | `A writer's desk at night, a notebook and a single warm lamp in deep shadow, contemplative, a faint red glow.` |
| `pricing.jpg` | Pricing hero | `Two hands meeting in a quiet, confident handshake in moody low-key light, a thin red thread between them, trust and agreement.` |
| `human.jpg` | (optional) hero / About | `The signature image: a human hand and a robotic hand clasped, a red thread of light winding around them, macro, dramatic rim light, black background.` |

**Consistency tip:** generate a couple of options per slot, keep the ones whose
lighting and red-accent placement match. Because the site duotones them, exact
color doesn't matter — **mood, contrast, and composition do.**

---

## 3. Drop-in checklist (so nothing fake ships)
- [ ] Replace each `public/media/*.jpg` with the generated version (same filename).
- [ ] Add `hero.mp4` + `hero-poster.jpg` → ping me to wire the hero video layer.
- [ ] Replace `public/logos/cust-*.svg` with **real, cleared customer logos** (the current ones are placeholders).
- [ ] Put **real numbers** into the case studies (currently illustrative).
- [ ] Decide **serif vs. the current geometric sans** for headings (boss call).
```
