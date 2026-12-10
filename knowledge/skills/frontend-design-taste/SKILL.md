---
name: frontend-design-taste
description: >-
  Build distinctive frontends without generic AI aesthetics: anti-slop rules, art direction
  archetypes, icon-system choice, performance guardrails. Use for landing pages, UI components or
  design systems, or on "make it look good" or "replace Lucide".
origin: personal
source_repo: Leonxlnx/taste-skill
source_slug: frontend-design-taste
---

# Frontend Design Taste — Anti-Slop Framework

> Adapted from [tasteskill.dev](https://www.tasteskill.dev/).
> For Sigil projects, also read `.cursor/rules/taste-enforcement.mdc` which enforces these rules at the Cursor level.

## The Problem

LLMs default to the center of their training data: Inter font, generic card grids, blue accent, minimal animation, centered hero, blur blobs. The fix is not better prompting — it is providing a real design system with tokens, variance dials, explicit creative direction, and hard-banned patterns.

## Variance Dials

Three numbers drive all downstream decisions. Defaults shown below — adapt dynamically based on user requests.

```
DESIGN_VARIANCE:  8  (1=Perfect Symmetry, 10=Artsy Chaos)
MOTION_INTENSITY: 6  (1=Static, 10=Cinematic)
VISUAL_DENSITY:   4  (1=Art Gallery, 10=Cockpit)
```

### DESIGN_VARIANCE
- **1-3**: Flexbox `justify-center`, strict 12-column symmetrical grids, equal paddings.
- **4-7**: Overlapping margins (`-mt-8`), varied image aspect ratios, left-aligned headers over center-aligned data.
- **8-10**: Masonry, CSS Grid with fractional units (`2fr 1fr 1fr`), massive empty zones (`pl-[20vw]`).
- **Mobile override**: Levels 4-10 collapse to single-column (`w-full px-4 py-8`) below `md:`.

### MOTION_INTENSITY
- **1-3**: No automatic animations. CSS `:hover` and `:active` only.
- **4-7**: Fluid CSS transitions on interaction, about 120 to 240 ms, with `cubic-bezier(0.16, 1, 0.3, 1)`. Only `transform` and `opacity`.
- **8-10**: Scroll-triggered reveals, parallax, spring physics via Motion hooks. Never `window.addEventListener('scroll')`.

### VISUAL_DENSITY
- **1-3**: Art gallery. Huge section gaps. Expensive and clean.
- **4-7**: Standard web app spacing.
- **8-10**: Cockpit. Tiny paddings. No card boxes; `border-t` / `divide-y` only. `font-mono` for all numbers.

## Before Generating UI

- For a new surface, choose an archetype (see below) and lock the six style variables before writing component code. An existing UI keeps its own system.
- In a Sigil project only, read `.cursor/rules/taste-enforcement.mdc`.

## Five Archetypes

### 1. Premium AI B2B
Mood: confident, expensive, quiet, precise. Palette: warm white or carbon base, one deep accent, one signal color. Type: strong sans + restrained display + mono for labels. Motion: subtle reveals, one morphing hero motif.

### 2. Editorial Devtool
Mood: intelligent, technical, fast, exact. Palette: paper or off-black, one electrical accent. Type: sharp grotesk + mono for labels. Motion: layout reveals, crossfades, cursor/figure markers.

### 3. Architectural Blueprint
Mood: schematic, conceptual, exacting. Palette: off-white, deep ink, cobalt/cyan. Type: precise sans + mono annotations. Motion: line draws, panel reveals, depth via layering.

### 4. Cinematic 3D
Mood: immersive, sculpted, atmospheric, slower. Palette: shadow-heavy neutrals, two light temps max. Motion: camera drift, pointer parallax, idle loops.

### 5. Neo-Brutalist / Experimental
Mood: blunt, memorable, anti-corporate, loud. Palette: black/white + one aggressive accent. Motion: abrupt, fast transitions, type movement, no syrupy easing.

## Style Variables to Lock First

| Variable | Options |
|----------|---------|
| Contrast level | low / medium / high |
| Depth level | flat / layered / scene-led |
| Type voice | engineered / editorial / luxurious / brutal |
| Surface finish | paper / glass / metal / grain / plastic / shader |
| Motion appetite | restrained / assertive / theatrical |
| Density | open / balanced / packed |

## Banned Patterns (Hard Failures)

`ui-smells` explains why generated pages share these patterns and ships a scan that finds most of them.

### Visual & Layout
- Centered hero + blur blobs (when DESIGN_VARIANCE > 4)
- 3 equal cards in a row for feature sections
- `h-screen` (use `min-h-[100dvh]`)
- Flexbox percentage math — use CSS Grid
- Neon/outer glows via default box-shadow
- Pure `#000000` for backgrounds or text
- Oversaturated accents
- Gradients with no material logic
- Glassmorphism on white for no reason
- Fake 3D from stacking drop shadows
- Pill buttons everywhere with no hierarchy
- Custom mouse cursors (outdated, hurts a11y)
- Excessive gradient text on large headers

### Typography
- Inter / Roboto / Open Sans as primary typeface
- Serif fonts on dashboards or software UI
- Oversized H1s that scream instead of communicating hierarchy
- More than three font families

### Content
- Generic names: "John Doe", "Sarah Chan", "Acme Corp"
- Generic avatars: SVG egg icons, Lucide user placeholders
- Fake round numbers: `99.99%`, `50%`, `1234567`
- Startup slop: "Nexus", "SmartFlow", "SynergyAI"
- AI clichés: "Elevate", "Seamless", "Unleash", "Next-Gen", "Game-changer", "Delve"
- Lorem ipsum in visible UI
- Emojis in code, markup, headings, or alt text
- Unsplash links — use `picsum.photos/seed/{context}/W/H`
- Generic or mixed icon imports with no recorded family/style decision. Preserve
  a coherent incumbent, or admit a challenger through the product coverage,
  license, wrapper, accessibility, and bundle gate below.

## Icon-System Gate

Before implementing or recommending an icon-library change, read the project's
existing icon imports.

1. Name the incumbent failure. "Lucide is common" is not enough; use missing
   concepts, wrong optical voice, weak state grammar, framework mismatch,
   license, or measured bundle cost.
2. Render 20–30 actual product concepts at 16, 20, and 24px, including
   direction, destructive action, status, empty/error, and domain nouns.
3. Select one family and one style. Record exact package/source revision,
   license, grid, size/stroke/fill tokens, missing concepts, and the rollback.
4. Centralize direct named imports behind an `AppIcon` wrapper and semantic map.
   No wildcard imports, runtime package-wide lookup, or cross-pack mixing without
   measured output proof.
5. Verify decorative/meaningful semantics, accessible names, RTL, high contrast,
   and every interaction state at the smallest shipping size.
6. Keep the incumbent and record a no-change receipt when the challenger does
   not materially improve the product.

Use [[thesvg]] for brand/company marks. That is a different job from interface
glyphs.

## Required UI States

Every interactive component must implement:

| State | Rule |
|-------|------|
| Loading | Skeletal loaders matching layout dimensions |
| Empty | Composed empty state explaining how to populate |
| Error | Inline error reporting |
| Active/Pressed | `-translate-y-[1px]` or `scale-[0.98]` tactile feedback |
| Hover | Meaningful change, not just opacity |

## Design Engineering Directives

### Typography
- **Display/Headlines**: `text-4xl md:text-6xl tracking-tighter leading-none`. Use `Geist`, `Outfit`, `Cabinet Grotesk`, or `Satoshi` for premium vibes.
- **Body**: `text-base text-[var(--s-text-secondary)] leading-relaxed max-w-[65ch]`.
- **Color**: Never absolute `#000000`. Use off-black via token `var(--s-text)`. Secondary text via `var(--s-text-muted)`.

### Color
- Max 1 accent color. Saturation < 80%.
- Stick to one palette for the entire output. No warm/cool gray mix within a project.
- In Sigil: all colors via `var(--s-*)` tokens, OKLCH authored.

### Materiality & Shadows
- Cards only when elevation communicates hierarchy. When shadow is used, tint it to background hue.
- For VISUAL_DENSITY > 7: cards banned. Use `border-t`, `divide-y`, or negative space.

### Forms
- Label above input. Helper text optional. Error text below. `gap-2` between input blocks.

## Creative Proactivity (Anti-Slop Implementation)

### Liquid Glass (when glassmorphism IS justified)
Beyond `backdrop-blur`: add `border-white/10` inner border + `shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]` for physical edge refraction.

### Magnetic Hover (MOTION_INTENSITY > 5)
Buttons pull toward cursor. Use Motion `useMotionValue` + `useTransform` outside the React render cycle, not `useState`, which re-renders on every pointer move.

### Signature Motion (MOTION_INTENSITY > 5)
A page gets at most one motion that runs without the person moving, its signature, as `less-is-more-web` allows; everything else moves only in answer to input. Typewriter, float and shimmer loops are not signatures, and status dots or badges that pulse forever read as fake telemetry (`ui-smells`). Interaction feedback uses springs: `type: "spring", stiffness: 100, damping: 20`.

### Layout Transitions
Use Motion `layout` and `layoutId` for smooth reordering, resizing, shared element transitions.

### Staggered Orchestration
Lists and grids appear at once, because a stagger holds back content the person is waiting for. A stagger belongs only to the page's signature entrance, finished within about 300 ms: `staggerChildren` (Motion) or CSS `animation-delay: calc(var(--index) * 30ms)`. Parent variants and children must be in the same Client Component tree.

## Component Sources

Before inventing a component or animation pattern, consult the `animated-component-libraries` skill. Prefer a proven, editable source such as shadcn/ui, Skiper UI, Cult UI, Magic UI, or React Bits when it fits the direction.

## Performance Guardrails

- **Hardware acceleration only.** Animate `transform` and `opacity`. Never `top`, `left`, `width`, `height`.
- **Grain/noise** on `fixed inset-0 pointer-events-none`, never scrolling containers.
- **The signature animation** runs in a `React.memo` `"use client"` leaf component.
- **`will-change: transform`** only on active animations, removed after.
- **Z-index**: systemic layers only (navbar, modal, overlay).
- **useEffect cleanup**: every animation effect returns a cleanup function.
- **Scroll**: `IntersectionObserver`, never `window.addEventListener('scroll')`.
- **Never mix GSAP/Three.js with Motion** in the same component tree. Motion for UI; GSAP/Three for isolated scroll sequences or canvas backgrounds.

## Dependency Verification

Import only packages that are installed (listed in `package.json`). When a package is missing, say so and give the install command with the code.

## RSC Safety

- Default to Server Components.
- Interactive UI extracted as `"use client"` leaf components.
- Check Tailwind version in `package.json` — don't use v4 syntax in v3.
- For v4: `@tailwindcss/postcss` or Vite plugin, never `tailwindcss` in `postcss.config.js`.

## Output Completeness

Write the full implementation: no placeholder stubs (`// ...`, `// rest of code`, `// TODO`, `// implement here`), "for brevity" cuts, or skeletons where a full build was asked for.

## Token Architecture (for Sigil projects)

Three layers: **primitive** (`color.gray.950`, `space.4`), **semantic** (`color.surface.page`, `motion.duration.fast`), **component** (only when needed: `button.primary.bg`).

Transport: Tailwind CSS v4 `@theme` + runtime CSS variables + OKLCH.

All visual properties reference `var(--s-*)` tokens. Hardcoded hex, px, font names, shadow classes, and duration values are banned.

## Frontier Stack 2026

| Layer | Tool |
|-------|------|
| Tokens & styling | Tailwind CSS v4 `@theme`, OKLCH |
| Component motion | Motion (Framer Motion) |
| Scroll storytelling | GSAP + ScrollTrigger |
| 3D scenes | React Three Fiber + drei |
| Shader-first | OGL, custom GLSL/WGSL |
| App transitions | React `startTransition`, `<ViewTransition>` |

## Pre-Flight Taste Check

- [ ] No banned visual patterns
- [ ] No generic names, numbers, or placeholder content
- [ ] No AI copywriting clichés
- [ ] Loading, empty, and error states implemented
- [ ] Spring physics for interactive animations
- [ ] Lists and grids appear at once; a stagger only on the signature entrance
- [ ] Interactive animations isolated in leaf components
- [ ] Mobile collapse for high-variance layouts
- [ ] No `h-screen` — only `min-h-[100dvh]`
- [ ] Token variables used throughout
- [ ] Every import is an installed package
