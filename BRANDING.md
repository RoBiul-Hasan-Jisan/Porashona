# Porashona brand assets

The website now uses the orange-and-purple Porashona learning robot as its shared mascot and brand mark.

## Palette

- Primary purple: `#4D16C7` (light theme), `#AD91FF` (dark theme)
- Mascot orange: `#F6A900` (light theme), `#FFC04B` (dark theme)
- Deep navy: `#171039`
- Light canvas: `#FBF9FF`

Theme tokens are defined in `app/globals.css`. Use the semantic utilities (`bg-primary`, `text-primary`, `bg-brand-orange-soft`, `text-brand-orange-ink`, `bg-surface`, `text-muted`) instead of hard-coded colors for new UI.

## Assets

- `public/brand/porashona-logo.webp` — horizontal mascot + wordmark lockup
- `public/brand/porashona-mascot.webp` — lightweight static mascot for repeated UI use
- `public/brand/porashona-mascot.gif` — animated mascot used in the homepage hero
- `public/brand/porashona-social.jpg` — social sharing preview
- `app/icon.png`, `app/apple-icon.png`, and `app/favicon.ico` — browser and device icons

## Shared mascot component

Use `Mascot` from `components/shared/mascot.tsx` so the character remains consistent across the website:

```tsx
<Mascot pose="wave" size={48} />
<Mascot pose="rocket" size={120} animated />
```

The `animated` prop uses the GIF. Prefer the static WebP for repeated or small mascot placements to keep page weight low.

## CSE subject mascots

The homepage's “Explore CSE subjects” cards use five distinct, subject-specific illustrations in `public/subjects/`:

- `programming.webp` — coder with code symbols
- `dsa.webp` — graph and algorithm explorer
- `operating-systems.webp` — systems robot with server stack and gear
- `machine-learning.webp` — neural-network lightbulb mascot
- `software-engineering.webp` — developer robot with laptop and tools

These illustrations share the main mascot's orange, purple, and navy palette, but are intentionally not duplicates. Keep the `subjectMascots` mapping in `app/page.tsx` aligned with the `CategoryId` values in `lib/data/courses.ts`.
