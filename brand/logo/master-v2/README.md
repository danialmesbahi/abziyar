# Abziyar shrimp mark: master v2 (2026-10-28)

The shrimp mark (S1 wave-antenna etude, round 9) rebuilt as exact geometry.

| File | Use |
|---|---|
| `abziyar-shrimp-mark-master.ai` | Native Illustrator master (built on the Mac by `src/build_abziyar_shrimp_ai.jsx`). 8 layers, 7 artboards, global brand swatches. |
| `abziyar-shrimp-mark-master.pdf` | Same master as layered PDF (OCG). |
| `abziyar-shrimp-mark-master.svg` | Same master as layered SVG (Figma, Inkscape, Affinity). |
| `production/` | Ready artwork: primary, reversed, one colour (ink / white), small version, app icon 1024/512/180, construction sheet. |
| `src/` | Python generator: `clean.py` geometry, `arcfit.py` exact arcs, `master2.py` sheet + production, `ai_build2.py` Illustrator script. |

## Geometry rules
- Every edge is a true circle arc; radii R(n) = 96 · φ^(n/2), integer n only.
- Every gap between parts is g = R(−8) = 14.006; the antenna root clears the nose by 2g.
- Body: crescent of body circle R(1) and bite circle R(−1), cut into 5 plates, each φ^−½ of the one before (plate joints are R(1) arcs).
- Head: lens of head top R(4) and head base R(3) through back (285,292) and nose (550,312); nose fillet R(−6); neck cut R(0)+g.
- Eye R(−7): one gap from the nose circle, centre g/2 outside the head-top line.
- Antenna: S-wave centre line. Arc A radius R(1), length R(5); arc B turns back with radius R(3) = φ·R(1), length R(1) = A/φ². Width R(−7), tapering w·cos(πs/2L); edges are tangent biarcs (6 arcs per side, within 0.03 of the ideal offset).
- Antenna 2: concentric, offset w/2 + g + w₂/2, width R(−10), ends halfway along arc B.
- Legs: width R(−9), arc R(−3), spaced R(−6) = φ·g, middle leg under the eye, each one gap under the head.
- Tail: 3 lens leaves from the tail root (where body and bite circles meet). Middle R(0) long (R(1) arcs), sides R(−1) long (R(−1)/R(−2) arcs), ±40°.
- Clear space X = R(−1). Colour: ink #0B1220; aqua #09B7DC for the eye only.
- Small version (32 px and below): one antenna two steps heavier (R(−5)), eye R(−6), no legs.
