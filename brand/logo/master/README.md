# Abziyar mark: master files (locked 2026-10-24)

| File | Use |
|---|---|
| `abziyar-mark-master.pdf` | Layered master. Open it in Illustrator (File > Open) or Acrobat. Layers are PDF layers (OCG). |
| `abziyar-mark-master.svg` | The same master as layered SVG, for Figma, Inkscape, Affinity and Illustrator. |
| `abziyar-mark-master-preview.png` | Preview image of the master sheet. |
| `production/` | Clean artwork ready to use: primary, reversed, one-colour, small-size version, app icon. |
| `src/` | Python generator. `master.py` rebuilds the master files from the geometry in `mark.py`. |

## Layers (top to bottom)
- 06 Annotations: circle numbers, golden-ladder table, rules (locked)
- 05 Clear space: X = R(−1) on every side (hidden by default)
- 04 Key points: tail root (locked)
- 03 Gap offsets: dashed circles that cut the equal gaps g = R(−8) (locked)
- 02 Construction circles: the 12 generating circles and their centres (locked)
- 01 MARK (artwork): sub-layers Antenna, Head, Body segment 1, Body segment 2, Tail fin, Eye (aqua)
- 00 Background (locked)

## Geometry
- Every edge of the mark is a true circle arc. Radii are R(n) = 96 · φ^(n/2).
- The radii used are n ∈ {−8 gap, −7 eye, −1, 0, 1, 3, 4, 5}.
- Every gap equals g = R(−8) = 14.006.
- The tail is two mirror leaves that grow from one root, the point where the body circle meets the bite circle.
- Colours: ink #0B1220. Aqua #09B7DC is used only for the eye.
- Minimum size is 32 px / 10 mm. Below that, use `production/abziyar-mark-small.svg`.
