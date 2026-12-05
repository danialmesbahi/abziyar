# Shrimp reference board, round 07: sources

Collected 2026-10-28 for the Abziyar shrimp mark (refining lockup R2).
**Private internal reference only.** Third-party logos are here to study how other marks read as a shrimp. Do not copy any of them into our design.

## R2 (our candidate)

| File | Source |
|---|---|
| codex/R2-input.png | `lockup-R2.png` from Claude artifact https://claude.ai/artifact/R9CFGAZJeqMQfum5DBUjAg (our own work) |

## photos/ (Wikimedia Commons, free licences)

Downloaded as 1280 px-wide Commons thumbnails.

| File | What it shows | Source page | Author | Licence |
|---|---|---|---|---|
| p01.jpg | Two *L. vannamei* specimens, side view, with moults | https://commons.wikimedia.org/wiki/File:Litopenaeus_vannamei_specimen.jpg | Herman Gunawan, Bangka, Indonesia | CC BY-SA 3.0 |
| p02.jpg | Live, translucent *P. vannamei*, side view, long antennae | https://commons.wikimedia.org/wiki/File:Penaeus_vannamei_01.jpg | uploader L.m.k | Public domain |
| p03.jpg | King prawn, clean side view on white (rostrum, legs, tail fan) | https://commons.wikimedia.org/wiki/File:King_prawn_side_view_A_2022-04.jpg | Pelagic | CC BY-SA 4.0 |
| p04.jpg | Two *Penaeus* museum specimens curled into a C, with antennae | https://commons.wikimedia.org/wiki/File:Penaeus_(MNHN-IU-2014-22211).jpeg | Laura Flamme, MNHN | CC BY 4.0 |
| p05.jpg | Cooked shrimp, curled | https://commons.wikimedia.org/wiki/File:Cooked_shrimps.jpg | SungMinSeung | CC BY-SA 4.0 |
| p06.jpg | *Penaeus monodon*, side view, very long antennae | https://commons.wikimedia.org/wiki/File:Penaeus_monodon.jpg | Epipelagic | CC BY-SA 3.0 |
| p07.jpg | Live *Penaeus kerathurus* on sand, swimmerets and tail fan visible | https://commons.wikimedia.org/wiki/File:Penaeus_kerathurus_144319882.jpg | Julien Renoult (via iNaturalist) | CC BY 4.0 |
| p08.jpg | Live tiger prawn, close view of the head, eye, rostrum and legs | https://commons.wikimedia.org/wiki/File:Mike_the_Tiger_Prawn_08.20.2013_041.jpg | Louisiana Sea Grant | CC BY 2.0 |

## logos/ (all rights belong to their owners, for reference only)

| File | Brand or designer | Kind | Source URL |
|---|---|---|---|
| l01.png | Minh Phu Seafood (Vietnam, shrimp producer): company logo | Brand, curled C shrimp | https://minhphu.com/wp-content/uploads/2024/09/MP_LOGO.svg (site: https://minhphu.com/en/) |
| l02.png | Inland Shrimp Company (Ohio, indoor shrimp farm): company logo | Brand, curled shrimp | https://www.inlandshrimp.com/ |
| l03.png | Iwan Yulianto, "Modern Shrimp Logo" | Showcase, curled C, dark ink | https://dribbble.com/shots/24567240-Modern-Shrimp-Logo |
| l04.png | Gert van Duinen (Cresk Design), "Shrimp Logo Mark" | Showcase, minimal, dark ink | https://dribbble.com/shots/5403288-Shrimp-Logo-Mark |
| l05.png | Jan Meeus, "Aperture / Shrimp logo" | Showcase, minimal curled | https://dribbble.com/shots/2508203-Aperture-Shrimp-logo |
| l06.png | Flowgrid, "Prawn Logo" | Showcase, geometric curled | https://dribbble.com/shots/26408549-Prawn-Logo |
| l07.png | Kristian Grljevic, "Shrimp Logomark" | Showcase, minimal | https://dribbble.com/shots/18913444-Shrimp-Logomark |
| l08.png | Lewis France, "S+Shrimp Logo" | Showcase, monoline premium | https://dribbble.com/shots/23049286-S-Shrimp-Logo |
| l09.png | Zalo Estévez, "Prawn" | Showcase, geometric line | https://dribbble.com/shots/25675981-Prawn |
| l10.png | Murad Malik, "Prawn" | Showcase, segmented curl | https://dribbble.com/shots/4942099-Prawn |
| l11.png | Martín Penta, "Shrimp" | Showcase, line plus segmented tail | https://dribbble.com/shots/6081798-Shrimp |
| l12.png | Tamas Zelizi, "Shrimp icon" | Showcase, curled C icon | https://dribbble.com/shots/2786696-Shrimp-icon |

## codex/

`prompts.json` holds the 8 prompts (c01–c08) and `gen.sh` runs them, adapted from `brand/logo/explore/gen.sh`.
**Status 2026-10-28: not generated.** All 8 jobs, plus one retry of c03, failed inside Codex with `image generation failed: network error: error sending request`. The text model ran fine, and the jobs ran from the Terminal panel outside Claude's sandbox. To retry: `zsh brand/logo/reference/round-07/codex/gen.sh c01 c02 c03 c04 c05 c06 c07 c08`.
