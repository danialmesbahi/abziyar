# Abziyar icon set — drawing spec (v2, filled)

Abziyar is a Persian (RTL) app for shrimp-farm workers, owners and consultants. Many users are 40+ and use the
phone outdoors in sun, so every icon must read instantly at 20–28 px.

## Style direction (from the best apps)
v1 was thin outline icons on pale tiles; the owner found them generic and ugly. v2 follows what the best apps do:
- Apple SF Symbols ".fill" variants (Settings, Health, Wallet): solid, heavy, friendly silhouettes with clean cut-out
  details. Apple notes enclosed/filled shapes are the most legible at small sizes.
- Revolut / Monzo / Airbnb: bold solid glyphs, generous rounded corners, very few details, strong recognisable shape,
  often shown white on a solid brand-colour rounded square tile (like iOS Settings rows).
So: every icon is ONE solid silhouette with knocked-out (transparent) details. It must look great both as a
coloured glyph on white and as a white glyph on a solid coloured tile.

## Grid and format (strict)
- One file per icon: `svg/<name>.svg`, `viewBox="0 0 24 24"`, no width/height, no `<g>`, no transforms, no `<defs>`,
  no comments, no colours other than `currentColor`.
- Use ONLY `<path>` elements with `fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"` and no stroke.
  Usually one compound path; details are holes cut with evenodd (e.g. the check inside a filled circle, the screen
  of a phone, the face of a clock). A detail may also be a separate filled path sitting in a hole.
- Live area 2..22 on both axes. Optical sizes: circle ≈ 19–20 diameter; square ≈ 17×17; tall ≈ 15×20; wide ≈ 20×15.
  All icons must have the same visual weight (same amount of ink) side by side.
- Corners: radius 3–4 on outer rectangles, 1.5–2 on small parts. Nothing sharp except where the object is sharp.
- Cut-out details are thick: every hole and every solid bar at least 2 units wide, gaps at least 1.75 units.
  At most 3–4 details per icon. Simple, bold and instantly recognisable beats clever.
- Put straight horizontal and vertical edges on whole or .5 coordinates so they stay sharp on screen.
- Direction: arrows/carets point as named. Do not mirror for RTL.
- No text, letters or digits (only the shapes of "%", "?", "!" and "i" where named).
- Line-type glyphs (check, caret, plus, minus, list lines, waves, arrows) are drawn as solid rounded bars 2.5 units
  thick with round ends, written as filled outlines (not strokes).

## Character
- One family: same corner radius, same bar thickness (2.5), same hole size, same proportions.
- Friendly, rounded, premium and calm, like Apple's own filled symbols. Never cartoonish, never thin.
- Domain icons (waves = pond, drop = water, plant = farm, package/basket = feed, scales = weighing) should feel
  made for aquaculture and be recognisable at a glance.
