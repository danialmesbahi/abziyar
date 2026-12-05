# Color-pair contrast audit

Explicit intended sRGB pairs only; not a whole-product accessibility certification

WCAG relative luminance, sRGB linearization breakpoint 0.04045; unrounded threshold comparison

| Pair | Foreground | Background | Ratio | Target | Result |
|---|---|---|---:|---:|---|
| text on canvas | #172D32 | #F7F6F2 | 13.32:1 | 7:1 | PASS |
| text-secondary on canvas | #3C5056 | #F7F6F2 | 7.85:1 | 7:1 | PASS |
| text on surface | #172D32 | #FFFFFF | 14.40:1 | 7:1 | PASS |
| text-secondary on surface | #3C5056 | #FFFFFF | 8.49:1 | 7:1 | PASS |
| text on surface-subtle | #172D32 | #EEF1ED | 12.65:1 | 7:1 | PASS |
| text-secondary on surface-subtle | #3C5056 | #EEF1ED | 7.45:1 | 7:1 | PASS |
| text on brand-soft | #172D32 | #E5F1EE | 12.45:1 | 7:1 | PASS |
| text-secondary on brand-soft | #3C5056 | #E5F1EE | 7.34:1 | 7:1 | PASS |
| white on brand-primary | #FFFFFF | #124C50 | 9.65:1 | 4.5:1 | PASS |
| white on brand-primary-hover | #FFFFFF | #0F3D40 | 11.92:1 | 4.5:1 | PASS |
| white on brand-primary-pressed | #FFFFFF | #0B2F32 | 14.32:1 | 4.5:1 | PASS |
| white on brand-secondary | #FFFFFF | #A6573E | 5.18:1 | 4.5:1 | PASS |
| white on brand-secondary-hover | #FFFFFF | #894631 | 7.04:1 | 4.5:1 | PASS |
| white on brand-secondary-pressed | #FFFFFF | #6D382A | 9.34:1 | 4.5:1 | PASS |
| dark text on warm accent | #172D32 | #F2B896 | 8.28:1 | 7:1 | PASS |
| selected label on soft brand | #124C50 | #E5F1EE | 8.34:1 | 7:1 | PASS |
| link on white | #124C50 | #FFFFFF | 9.65:1 | 4.5:1 | PASS |
| link on canvas | #124C50 | #F7F6F2 | 8.93:1 | 4.5:1 | PASS |
| disabled label (voluntary legibility target) | #3C5056 | #EEF1ED | 7.45:1 | 4.5:1 | PASS |
| success label on soft background | #21633B | #EAF4ED | 6.41:1 | 4.5:1 | PASS |
| white on solid success | #FFFFFF | #21633B | 7.21:1 | 4.5:1 | PASS |
| success icon on white | #21633B | #FFFFFF | 7.21:1 | 3:1 | PASS |
| warning label on soft background | #805500 | #FFF4D6 | 5.96:1 | 4.5:1 | PASS |
| white on solid warning | #FFFFFF | #805500 | 6.53:1 | 4.5:1 | PASS |
| warning icon on white | #805500 | #FFFFFF | 6.53:1 | 3:1 | PASS |
| danger label on soft background | #A52D36 | #FCEDEF | 6.11:1 | 4.5:1 | PASS |
| white on solid danger | #FFFFFF | #A52D36 | 6.93:1 | 4.5:1 | PASS |
| danger icon on white | #A52D36 | #FFFFFF | 6.93:1 | 3:1 | PASS |
| info label on soft background | #245EA6 | #EAF1FB | 5.73:1 | 4.5:1 | PASS |
| white on solid info | #FFFFFF | #245EA6 | 6.51:1 | 4.5:1 | PASS |
| info icon on white | #245EA6 | #FFFFFF | 6.51:1 | 3:1 | PASS |
| control border against surface | #74858A | #FFFFFF | 3.84:1 | 3:1 | PASS |
| focus outer edge against surface | #124C50 | #FFFFFF | 9.65:1 | 3:1 | PASS |
| control border against canvas | #74858A | #F7F6F2 | 3.55:1 | 3:1 | PASS |
| focus outer edge against canvas | #124C50 | #F7F6F2 | 8.93:1 | 3:1 | PASS |
| focus inner edge against white gap | #124C50 | #FFFFFF | 9.65:1 | 3:1 | PASS |
| chart teal mark against white | #176E73 | #FFFFFF | 5.98:1 | 3:1 | PASS |
| chart blue mark against white | #3464A8 | #FFFFFF | 5.94:1 | 3:1 | PASS |
| chart purple mark against white | #75589C | #FFFFFF | 5.78:1 | 3:1 | PASS |
| chart copper mark against white | #A6573E | #FFFFFF | 5.18:1 | 3:1 | PASS |
| water-field: white on primary | #FFFFFF | #124C50 | 9.65:1 | 4.5:1 | PASS |
| water-field: white on secondary | #FFFFFF | #A6573E | 5.18:1 | 4.5:1 | PASS |
| water-field: ink on accent | #172D32 | #F2B896 | 8.28:1 | 7:1 | PASS |
| water-field: primary on soft | #124C50 | #E5F1EE | 8.34:1 | 7:1 | PASS |
| control-data: white on primary | #FFFFFF | #193B5B | 11.55:1 | 4.5:1 | PASS |
| control-data: white on secondary | #FFFFFF | #25798A | 5.02:1 | 4.5:1 | PASS |
| control-data: ink on accent | #182F43 | #C3E1E8 | 9.99:1 | 7:1 | PASS |
| control-data: primary on soft | #193B5B | #EAF1F7 | 10.13:1 | 7:1 | PASS |
| care-cultivation: white on primary | #FFFFFF | #2B503C | 9.07:1 | 4.5:1 | PASS |
| care-cultivation: white on secondary | #FFFFFF | #876020 | 5.64:1 | 4.5:1 | PASS |
| care-cultivation: ink on accent | #26372B | #E8D6AC | 8.80:1 | 7:1 | PASS |
| care-cultivation: primary on soft | #2B503C | #EAF0E8 | 7.83:1 | 7:1 | PASS |

Disallowed example: white text on peach #F2B896 = 1.74:1. Use ink #172D32 instead.

Chart mark checks are against white only. These results do not establish pairwise category distinguishability.
Use direct labels and different line styles/markers; label statuses in words and with icons.
