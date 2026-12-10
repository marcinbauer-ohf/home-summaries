// Home Summaries 0.7.97 (github.com/marcinbauer-ohf/home-summaries). Built file: edit src/, not this.
const HSC_VERSION = "0.7.97";
// ---- src/00-ha-icons-art.js
// Device artwork from ha-icons (github.com/marcinbauer-ohf/ha-icons, devices.js @ 94af117): one two-tints drawing per device on a 48 grid.
// Loaded next to the summary cards; they read window.HAI_ART to draw a device instead of its main entity's icon.
(() => {
const ART_CSS = `
/* ---------- artwork: two tints ----------
   Drawn on a 48 grid, always on a --panel background. Every shape is a body part unless it has a class:
   acc    the main trait: solid, empties when off
   mark   drawn on the accent, in the background colour (ln = open line, thin = no outline)
   light  status lights and pictogram traits: solid, no outline
   ln     open line (cord, bumper)
   detail only at 72px and up (da = sits on the accent, ln = open line) */
.art{--state:var(--ink);--l-line:var(--state);--l-fill:color-mix(in srgb,var(--state) 22%,var(--panel));--l-acc:var(--state);--l-mark:var(--panel);--l-light:var(--state);flex:none;display:block;overflow:visible}
.art :where(rect,circle,path,polygon){fill:var(--l-fill);stroke:var(--l-line);stroke-width:2px;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
.art .ln{fill:none}
.art .acc{fill:var(--l-acc)}
.art .acc.flush{stroke:none}
.art .light{fill:var(--l-light);stroke:none}
.art .slat{fill:var(--l-line);stroke:none}
.art .mark{fill:var(--l-mark);stroke:var(--l-mark);stroke-width:1.5px;vector-effect:none}
.art .mark.thin{stroke:none}
.art .mark.ln{fill:none;stroke-width:2px;vector-effect:non-scaling-stroke}
.art .detail{display:none}
.art.big .detail{display:inline;fill:var(--l-line);stroke:none}
.art.big .detail.ln{fill:none;stroke:var(--l-line);stroke-width:1px}
.art.big .detail.da{fill:var(--l-mark)}
.art.big .detail.da.ln{fill:none;stroke:var(--l-mark)}
/* Off: art() passes the lighter grey as --state; the accent empties. Unavailable: the off drawing at 40%. */
.art.off{--l-acc:var(--panel);--l-mark:var(--l-line);--l-light:var(--l-line)}
.art.unavail{opacity:.4}
@keyframes spin{to{transform:rotate(360deg)}}
/* Style experiment: .sx-line on any ancestor draws the same drawings in Monoline: two tints without the tint.
   Bodies are filled with the background, not left empty, so a shape in front hides the one behind it. */
.sx-line .art{--l-fill:var(--panel)}
`;
const GLYPHS = {"bell":["M6 14L6.13 14Q6 13.51 6 13L6 8Q6 6.81 6.46 5.7Q6.91 4.6 7.76 3.76Q8.6 2.91 9.7 2.46Q10.81 2 12 2Q13.19 2 14.3 2.46Q15.4 2.91 16.24 3.76Q17.09 4.6 17.54 5.7Q18 6.81 18 8L18 13Q18 13.51 17.87 14L18 14Q18.4 14 18.77 14.15Q19.13 14.3 19.41 14.59Q19.7 14.87 19.85 15.23Q20 15.6 20 16Q20 16.4 19.85 16.77Q19.7 17.13 19.41 17.41Q19.13 17.7 18.77 17.85Q18.4 18 18 18L6 18Q5.6 18 5.23 17.85Q4.87 17.7 4.59 17.41Q4.3 17.13 4.15 16.77Q4 16.4 4 16Q4 15.6 4.15 15.23Q4.3 14.87 4.59 14.59Q4.87 14.3 5.23 14.15Q5.6 14 6 14ZM11 20L13 20Q13.41 20 13.71 20.29Q14 20.59 14 21Q14 21.41 13.71 21.71Q13.41 22 13 22L11 22Q10.59 22 10.29 21.71Q10 21.41 10 21Q10 20.59 10.29 20.29Q10.59 20 11 20Z","M5 16L6 16L6 8Q6 5.51 7.76 3.76Q9.51 2 12 2Q14.49 2 16.24 3.76Q18 5.51 18 8L18 16L19 16Q19.41 16 19.71 16.29Q20 16.59 20 17Q20 17.41 19.71 17.71Q19.41 18 19 18L5 18Q4.59 18 4.29 17.71Q4 17.41 4 17Q4 16.59 4.29 16.29Q4.59 16 5 16ZM8 16L16 16L16 8Q16 4 12 4Q8 4 8 8ZM11 20L13 20Q13.41 20 13.71 20.29Q14 20.59 14 21Q14 21.41 13.71 21.71Q13.41 22 13 22L11 22Q10.59 22 10.29 21.71Q10 21.41 10 21Q10 20.59 10.29 20.29Q10.59 20 11 20Z"],"fan":["M9.83 11L4.17 11Q3.77 11 3.41 10.85Q3.04 10.7 2.76 10.41Q2.48 10.13 2.32 9.77Q2.17 9.4 2.17 9Q2.17 8.66 2.29 8.33Q2.33 8.21 2.38 8.09Q2.76 7.17 3.46 6.46Q4.17 5.76 5.09 5.38Q6.01 5 7 5Q7.99 5 8.91 5.38Q9.83 5.76 10.54 6.46Q11.24 7.17 11.62 8.09Q11.67 8.21 11.71 8.33Q11.85 8.71 11.83 9.1Q11.81 9.5 11.63 9.86Q11.59 9.96 11.53 10.06Q11.76 10 12 10Q12.4 10 12.77 10.15Q12.92 10.22 13.06 10.3Q13 10.07 13 9.83L13 4.17Q13 3.77 13.15 3.41Q13.3 3.04 13.59 2.76Q13.87 2.48 14.23 2.32Q14.6 2.17 15 2.17Q15.34 2.17 15.67 2.29Q15.79 2.33 15.91 2.38Q16.83 2.76 17.54 3.46Q18.24 4.17 18.62 5.09Q19 6.01 19 7Q19 7.99 18.62 8.91Q18.24 9.83 17.54 10.54Q16.83 11.24 15.91 11.62Q15.79 11.67 15.67 11.71Q15.29 11.85 14.9 11.83Q14.5 11.81 14.14 11.63Q14.04 11.59 13.94 11.53Q14 11.76 14 12Q14 12.4 13.85 12.77Q13.78 12.92 13.7 13.06Q13.93 13 14.17 13L19.83 13Q20.23 13 20.59 13.15Q20.96 13.3 21.24 13.59Q21.52 13.87 21.68 14.23Q21.83 14.6 21.83 15Q21.83 15.34 21.71 15.67Q21.67 15.79 21.62 15.91Q21.24 16.83 20.54 17.54Q19.83 18.24 18.91 18.62Q17.99 19 17 19Q16.01 19 15.09 18.62Q14.17 18.24 13.46 17.54Q12.76 16.83 12.38 15.91Q12.33 15.79 12.29 15.67Q12.15 15.29 12.17 14.9Q12.19 14.5 12.37 14.14Q12.41 14.04 12.47 13.94Q12.24 14 12 14Q11.6 14 11.23 13.85Q11.08 13.78 10.94 13.7Q11 13.93 11 14.17L11 19.83Q11 20.23 10.85 20.59Q10.7 20.96 10.41 21.24Q10.13 21.52 9.77 21.68Q9.4 21.83 9 21.83Q8.66 21.83 8.33 21.71Q8.21 21.67 8.09 21.62Q7.17 21.24 6.46 20.54Q5.76 19.83 5.38 18.91Q5 17.99 5 17Q5 16.01 5.38 15.09Q5.76 14.17 6.46 13.46Q7.17 12.76 8.09 12.38Q8.21 12.33 8.33 12.29Q8.71 12.15 9.1 12.17Q9.5 12.19 9.86 12.37Q9.96 12.41 10.06 12.47Q10 12.24 10 12Q10 11.6 10.15 11.23Q10.22 11.08 10.3 10.94Q10.07 11 9.83 11Z","M22 14Q22 16.07 20.54 17.54Q19.07 19 17 19Q14.93 19 13.46 17.54Q12 16.07 12 14Q11.41 14 11 13.83L11 21Q11 21.41 10.71 21.71Q10.41 22 10 22Q7.93 22 6.46 20.54Q5 19.07 5 17Q5 14.93 6.46 13.46Q7.93 12 10 12Q10 11.41 10.17 11L3 11Q2.59 11 2.29 10.71Q2 10.41 2 10Q2 7.93 3.46 6.46Q4.93 5 7 5Q9.07 5 10.54 6.46Q12 7.93 12 10Q12.59 10 13 10.17L13 3Q13 2.59 13.29 2.29Q13.59 2 14 2Q16.07 2 17.54 3.46Q19 4.93 19 7Q19 9.07 17.54 10.54Q16.07 12 14 12Q14 12.59 13.83 13L21 13Q21.41 13 21.71 13.29Q22 13.59 22 14ZM15 4.1L15 9.9Q17 9.45 17 7Q17 4.55 15 4.1ZM4.1 9L9.9 9Q9.45 7 7 7Q4.55 7 4.1 9ZM9 19.9L9 14.1Q7 14.55 7 17Q7 19.45 9 19.9ZM19.9 15L14.1 15Q14.55 17 17 17Q19.45 17 19.9 15Z"],"fire":["M13.34 4.86L16.83 10.44Q17.24 10.99 17.51 11.63Q17.79 12.28 17.91 12.98Q18.03 13.69 17.99 14.4Q17.94 15.11 17.73 15.79Q17.51 16.47 17.15 17.08Q16.78 17.69 16.28 18.2Q15.78 18.71 15.18 19.09Q14.57 19.47 13.9 19.69Q13.22 19.92 12.51 19.98Q11.8 20.04 11.1 19.93Q10.39 19.82 9.73 19.55Q9.07 19.28 8.49 18.87Q7.91 18.45 7.45 17.91Q6.98 17.37 6.66 16.73Q6.33 16.1 6.17 15.41Q6.02 14.78 6 14.14Q6 13.92 6.04 13.7L6.65 10.64Q6.73 10.25 6.95 9.92Q7.17 9.58 7.5 9.36Q7.84 9.14 8.23 9.07Q8.62 8.99 9.01 9.07Q9.12 9.09 9.23 9.12L9.66 5.67Q9.71 5.27 9.9 4.93Q10.1 4.58 10.42 4.34Q10.73 4.09 11.11 3.99Q11.5 3.88 11.89 3.93Q12.84 4.05 13.34 4.86ZM14 16Q14 15.6 13.85 15.23Q13.7 14.87 13.41 14.59Q13.13 14.3 12.77 14.15Q12.4 14 12 14Q11.6 14 11.23 14.15Q10.87 14.3 10.59 14.59Q10.3 14.87 10.15 15.23Q10 15.6 10 16Q10 16.4 10.15 16.77Q10.3 17.13 10.59 17.41Q10.87 17.7 11.23 17.85Q11.6 18 12 18Q12.4 18 12.77 17.85Q13.13 17.7 13.41 17.41Q13.7 17.13 13.85 16.77Q14 16.4 14 16Z","M11.85 2.47L16.83 10.44Q18.64 12.88 17.73 15.79Q16.81 18.72 13.9 19.69Q10.98 20.66 8.49 18.87Q6 17.07 6 14Q6 13.9 6.02 13.8L7.02 8.8Q7.1 8.4 7.45 8.17Q7.79 7.94 8.2 8.02Q8.49 8.08 8.71 8.29L9.26 8.85L10.01 2.88Q10.06 2.46 10.39 2.21Q10.71 1.96 11.12 2.01Q11.6 2.07 11.85 2.47ZM11.64 5.92L10.99 11.12Q10.95 11.46 10.71 11.71Q10.41 12 10 12Q9.59 12 9.29 11.71L8.61 11.03L8 14.09Q8.04 16.08 9.66 17.24Q11.32 18.44 13.26 17.79Q15.21 17.15 15.82 15.19Q16.43 13.24 15.2 11.6Q15.17 11.57 15.15 11.53Z"],"hub":["M16 12Q16 12.8 15.7 13.53Q15.59 13.79 15.45 14.03L18.48 17.07Q18.73 17 19 17Q19.4 17 19.77 17.15Q20.13 17.3 20.41 17.59Q20.7 17.87 20.85 18.23Q21 18.6 21 19Q21 19.4 20.85 19.77Q20.7 20.13 20.41 20.41Q20.13 20.7 19.77 20.85Q19.4 21 19 21Q18.6 21 18.23 20.85Q17.87 20.7 17.59 20.41Q17.3 20.13 17.15 19.77Q17 19.4 17 19Q17 18.73 17.07 18.48L14.03 15.45Q13.79 15.59 13.53 15.7Q12.8 16 12 16Q11.2 16 10.47 15.7Q10.21 15.59 9.97 15.45L6.93 18.48Q7 18.73 7 19Q7 19.4 6.85 19.77Q6.7 20.13 6.41 20.41Q6.13 20.7 5.77 20.85Q5.4 21 5 21Q4.6 21 4.23 20.85Q3.87 20.7 3.59 20.41Q3.3 20.13 3.15 19.77Q3 19.4 3 19Q3 18.6 3.15 18.23Q3.3 17.87 3.59 17.59Q3.87 17.3 4.23 17.15Q4.6 17 5 17Q5.27 17 5.52 17.07L8.55 14.03Q8.41 13.79 8.3 13.53Q8 12.8 8 12Q8 11.2 8.3 10.47Q8.41 10.21 8.55 9.97L5.52 6.93Q5.27 7 5 7Q4.6 7 4.23 6.85Q3.87 6.7 3.59 6.41Q3.3 6.13 3.15 5.77Q3 5.4 3 5Q3 4.6 3.15 4.23Q3.3 3.87 3.59 3.59Q3.87 3.3 4.23 3.15Q4.6 3 5 3Q5.4 3 5.77 3.15Q6.13 3.3 6.41 3.59Q6.7 3.87 6.85 4.23Q7 4.6 7 5Q7 5.27 6.93 5.52L9.97 8.55Q10.21 8.41 10.47 8.3Q11.2 8 12 8Q12.8 8 13.53 8.3Q13.79 8.41 14.03 8.55L17.07 5.52Q17 5.27 17 5Q17 4.6 17.15 4.23Q17.3 3.87 17.59 3.59Q17.87 3.3 18.23 3.15Q18.6 3 19 3Q19.4 3 19.77 3.15Q20.13 3.3 20.41 3.59Q20.7 3.87 20.85 4.23Q21 4.6 21 5Q21 5.4 20.85 5.77Q20.7 6.13 20.41 6.41Q20.13 6.7 19.77 6.85Q19.4 7 19 7Q18.73 7 18.48 6.93L15.45 9.97Q15.59 10.21 15.7 10.47Q16 11.2 16 12Z","M16 12Q16 13.3 15.58 14.18Q15.64 14.23 15.71 14.29L18.48 17.07Q18.73 17 19 17Q19.4 17 19.77 17.15Q20.13 17.3 20.41 17.59Q20.7 17.87 20.85 18.23Q21 18.6 21 19Q21 19.4 20.85 19.77Q20.7 20.13 20.41 20.41Q20.13 20.7 19.77 20.85Q19.4 21 19 21Q18.6 21 18.23 20.85Q17.87 20.7 17.59 20.41Q17.3 20.13 17.15 19.77Q17 19.4 17 19Q17 18.73 17.07 18.48L14.29 15.71Q14.23 15.64 14.18 15.58Q13.3 16 12 16Q10.7 16 9.82 15.58Q9.77 15.64 9.71 15.71L6.93 18.48Q7 18.73 7 19Q7 19.4 6.85 19.77Q6.7 20.13 6.41 20.41Q6.13 20.7 5.77 20.85Q5.4 21 5 21Q4.6 21 4.23 20.85Q3.87 20.7 3.59 20.41Q3.3 20.13 3.15 19.77Q3 19.4 3 19Q3 18.6 3.15 18.23Q3.3 17.87 3.59 17.59Q3.87 17.3 4.23 17.15Q4.6 17 5 17Q5.27 17 5.52 17.07L8.29 14.29Q8.36 14.23 8.42 14.18Q8 13.3 8 12Q8 10.7 8.42 9.82Q8.36 9.77 8.29 9.71L5.52 6.93Q5.27 7 5 7Q4.6 7 4.23 6.85Q3.87 6.7 3.59 6.41Q3.3 6.13 3.15 5.77Q3 5.4 3 5Q3 4.6 3.15 4.23Q3.3 3.87 3.59 3.59Q3.87 3.3 4.23 3.15Q4.6 3 5 3Q5.4 3 5.77 3.15Q6.13 3.3 6.41 3.59Q6.7 3.87 6.85 4.23Q7 4.6 7 5Q7 5.27 6.93 5.52L9.71 8.29Q9.77 8.36 9.82 8.42Q10.7 8 12 8Q13.3 8 14.18 8.42Q14.23 8.36 14.29 8.29L17.07 5.52Q17 5.27 17 5Q17 4.6 17.15 4.23Q17.3 3.87 17.59 3.59Q17.87 3.3 18.23 3.15Q18.6 3 19 3Q19.4 3 19.77 3.15Q20.13 3.3 20.41 3.59Q20.7 3.87 20.85 4.23Q21 4.6 21 5Q21 5.4 20.85 5.77Q20.7 6.13 20.41 6.41Q20.13 6.7 19.77 6.85Q19.4 7 19 7Q18.73 7 18.48 6.93L15.71 9.71Q15.64 9.77 15.58 9.82Q16 10.7 16 12ZM14 12Q14 10 12 10Q10 10 10 12Q10 14 12 14Q14 14 14 12Z"],"lightning-bolt":["M12.16 2.46Q12.45 2 13 2Q13.41 2 13.71 2.29Q14 2.59 14 3L14 9L18 9Q18.29 9 18.54 9.16Q18.89 9.38 18.98 9.78Q19.07 10.19 18.84 10.54L11.84 21.54Q11.55 22 11 22Q10.59 22 10.29 21.71Q10 21.41 10 21L10 15L6 15Q5.71 15 5.46 14.84Q5.11 14.62 5.02 14.22Q4.93 13.81 5.16 13.46Z","M12.16 2.46Q12.45 2 13 2Q13.41 2 13.71 2.29Q14 2.59 14 3L14 9L18 9Q18.29 9 18.54 9.16Q18.89 9.38 18.98 9.78Q19.07 10.19 18.84 10.54L11.84 21.54Q11.55 22 11 22Q10.59 22 10.29 21.71Q10 21.41 10 21L10 15L6 15Q5.71 15 5.46 14.84Q5.11 14.62 5.02 14.22Q4.93 13.81 5.16 13.46ZM12 6.43L7.82 13L11 13Q11.41 13 11.71 13.29Q12 13.59 12 14L12 17.57L16.18 11L13 11Q12.59 11 12.29 10.71Q12 10.41 12 10Z"],"molecule-co2":["M8 11L10.27 11Q10.4 10.77 10.59 10.59Q10.87 10.3 11.23 10.15Q11.6 10 12 10Q12.4 10 12.77 10.15Q13.13 10.3 13.41 10.59Q13.6 10.77 13.73 11L16 11Q16.09 11 16.17 11.01Q16.2 10.93 16.23 10.85Q16.46 10.3 16.88 9.88Q17.3 9.46 17.85 9.23Q18.4 9 19 9Q19.6 9 20.15 9.23Q20.7 9.46 21.12 9.88Q21.54 10.3 21.77 10.85Q22 11.4 22 12Q22 12.6 21.77 13.15Q21.54 13.7 21.12 14.12Q20.7 14.54 20.15 14.77Q19.6 15 19 15Q18.4 15 17.85 14.77Q17.3 14.54 16.88 14.12Q16.46 13.7 16.23 13.15Q16.2 13.07 16.17 12.99Q16.09 13 16 13L13.73 13Q13.6 13.23 13.41 13.41Q13.13 13.7 12.77 13.85Q12.4 14 12 14Q11.6 14 11.23 13.85Q10.87 13.7 10.59 13.41Q10.4 13.23 10.27 13L8 13Q7.91 13 7.83 12.99Q7.8 13.07 7.77 13.15Q7.54 13.7 7.12 14.12Q6.7 14.54 6.15 14.77Q5.6 15 5 15Q4.4 15 3.85 14.77Q3.3 14.54 2.88 14.12Q2.46 13.7 2.23 13.15Q2 12.6 2 12Q2 11.4 2.23 10.85Q2.46 10.3 2.88 9.88Q3.3 9.46 3.85 9.23Q4.4 9 5 9Q5.6 9 6.15 9.23Q6.7 9.46 7.12 9.88Q7.54 10.3 7.77 10.85Q7.8 10.93 7.83 11.01Q7.91 11 8 11ZM20 12Q20 11.59 19.71 11.29Q19.41 11 19 11Q18.59 11 18.29 11.29Q18 11.59 18 12Q18 12.41 18.29 12.71Q18.59 13 19 13Q19.41 13 19.71 12.71Q20 12.41 20 12ZM6 12Q6 11.59 5.71 11.29Q5.41 11 5 11Q4.59 11 4.29 11.29Q4 11.59 4 12Q4 12.41 4.29 12.71Q4.59 13 5 13Q5.41 13 5.71 12.71Q6 12.41 6 12Z","M8 11L10.27 11Q10.4 10.77 10.59 10.59Q10.87 10.3 11.23 10.15Q11.6 10 12 10Q12.4 10 12.77 10.15Q13.13 10.3 13.41 10.59Q13.6 10.77 13.73 11L16 11Q16.05 11 16.1 11Q16.55 9 19 9Q22 9 22 12Q22 15 19 15Q16.55 15 16.1 13Q16.05 13 16 13L13.73 13Q13.6 13.23 13.41 13.41Q13.13 13.7 12.77 13.85Q12.4 14 12 14Q11.6 14 11.23 13.85Q10.87 13.7 10.59 13.41Q10.4 13.23 10.27 13L8 13Q7.95 13 7.9 13Q7.45 15 5 15Q2 15 2 12Q2 9 5 9Q7.45 9 7.9 11Q7.95 11 8 11ZM6 12Q6 11 5 11Q4 11 4 12Q4 13 5 13Q6 13 6 12ZM20 12Q20 11 19 11Q18 11 18 12Q18 13 19 13Q20 13 20 12Z"],"play":["M7 6Q7 5.45 7.29 4.97Q7.49 4.63 7.81 4.39Q8.13 4.16 8.51 4.06Q8.9 3.96 9.29 4.02Q9.69 4.08 10.03 4.29L20.03 10.29Q20.46 10.54 20.71 10.97Q20.92 11.31 20.98 11.71Q21.04 12.1 20.94 12.49Q20.84 12.87 20.61 13.19Q20.37 13.51 20.03 13.71L10.03 19.71Q9.55 20 9 20Q8.6 20 8.23 19.85Q7.87 19.7 7.59 19.41Q7.3 19.13 7.15 18.77Q7 18.4 7 18Z","M7 5Q7 4.73 7.14 4.5Q7.34 4.14 7.75 4.03Q8.15 3.93 8.5 4.14L20.5 11.14Q20.73 11.27 20.86 11.5Q21.07 11.85 20.97 12.25Q20.86 12.66 20.5 12.86L8.5 19.86Q8.27 20 8 20Q7.59 20 7.29 19.71Q7 19.41 7 19ZM9 6.74L9 17.26L18.02 12Z"]};
// pictograms not in GLYPHS, as their source shapes: the motion sensor's detection wave stays an open line
const RAW = { 'motion-sensor': `<circle class="mark thin" cx="20" cy="4" r="2"/><path class="mark ln" d="M13 4A7 7 0 0 0 20 11"/><circle class="mark thin" cx="7" cy="11" r="3"/><rect class="mark thin" x="2" y="16" width="10" height="6" rx="2"/>` };
const glyph = (n, x, y, s, cls = 'mark thin', variant = 0) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 24 24">${GLYPHS[n] ? `<path class="${cls}" d="${GLYPHS[n][variant]}"/>` : RAW[n] || ''}</svg>`;
const spin = (cx, cy, g) => `<g class="spin" style="transform-origin:${cx}px ${cy}px">${g}</g>`;
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

// A device takes the colour of its primary entity's domain, so every light is amber and every media player blue:
// the colour says what the device's main entity is, not which device it is. Domains (with a device class where
// it changes the colour) without a colour in Home Assistant yet are placeholders.
const DOMAIN = { light:'#ffb020', switch:'#f0a020', fan:'#12a5bd', climate:'#ff7a1a', cover:'#926bc7', lock:'#43a047',
  media_player:'#3d7be0', vacuum:'#1e9e8e', camera:'#546fd6', 'binary_sensor.motion':'#7e57c2', 'binary_sensor.smoke':'#e53935',
  'event.doorbell':'#7e57c2', 'sensor.co2':'#43a047', 'sensor.energy':'#f0a020', 'sensor.program':'#0b97d6', hub:'#2e9f6b',
  'binary_sensor.opening':'#c0569b', 'binary_sensor.moisture':'#3a9bf0', 'binary_sensor.occupancy':'#7e57c2', 'sensor.temperature':'#d84f6b', 'event.button':'#7e57c2' };
const tone = k => DOMAIN[DEVICES[k].domain];
// Off is a light grey: the text colour mixed into the panel, so it follows the theme.
const OFF = 'color-mix(in srgb,var(--ink) 40%,var(--panel))';
// Each drawing lists its shapes back to front on a 48 grid. Classes are explained in the stylesheet.
const DEVICES = {
  fan: { name:'Fan', domain:'fan', trait:'Blades', rule:'one fan entity', main:['fan','Fan'], ents:[['fan-speed-2','Speed'],['arrow-oscillating','Oscillation'],['thermometer','Temperature'],['air-filter','Filter']], draw: st =>
      `<rect x="22" y="33" width="4" height="9" rx="1"/><rect x="13" y="40" width="22" height="4" rx="2"/>`
    + `<circle cx="24" cy="19" r="16"/>`
    // The blades are the fan pictogram: filled when on, stroked when off.
    + spin(24, 19, glyph('fan', 10, 5, 28, 'light', st.off ? 1 : 0)) },
  air: { name:'Air quality monitor', domain:'sensor.co2', trait:'Display', rule:'CO₂ + temperature + humidity sensors', main:['molecule-co2','CO₂'], ents:[['thermometer','Temperature'],['water-percent','Humidity'],['blur','PM2.5'],['battery-80','Battery']], draw: () =>
      `<rect x="11" y="3" width="26" height="41" rx="7"/>`
    + `<rect class="acc" x="15" y="21" width="18" height="17" rx="3"/>` + glyph('molecule-co2', 18, 22.5, 12)
    + `<rect class="detail da" x="18" y="34.5" width="12" height="1.5" rx=".75" opacity=".3"/><rect class="detail da" x="18" y="34.5" width="4" height="1.5" rx=".75"/>`
    + `<rect class="light" x="19" y="40" width="10" height="1.5" rx=".75"/>` },
  thermostat: { name:'Thermostat', domain:'climate', trait:'Dial', rule:'one climate entity, wall mounted', main:['thermostat','Climate'], ents:[['thermometer','Temperature'],['water-percent','Humidity'],['fire','Heating']], draw: st =>
      `<circle cx="24" cy="24" r="20"/><circle class="acc flush" cx="24" cy="24" r="16"/>`
    + `<path class="detail da ln" d="M14.81 33.19A13 13 0 1 1 33.19 33.19" stroke-opacity=".3"/>`
    + `<path class="mark ln" d="M14.81 33.19A13 13 0 1 1 33.19 33.19" pathLength="100" stroke-dasharray="${st.f ?? 62} 100"/>`
    + glyph('fire', 18, 17, 12) },  // st.f: how far round the arc the target is, 0 to 100
  plug: { name:'Smart plug', domain:'switch', trait:'Socket', rule:'switch + power + energy sensors', main:['power-plug','Switch'], ents:[['flash','Power'],['lightning-bolt','Energy'],['current-ac','Current']], draw: () =>
      `<rect x="6" y="6" width="36" height="36" rx="10"/><circle class="acc" cx="24" cy="24" r="11.5"/>`
    + `<circle class="mark" cx="19.5" cy="24" r="2"/><circle class="mark" cx="28.5" cy="24" r="2"/>`
    + `<rect class="detail da" x="22" y="13.2" width="4" height="1.8" rx=".9"/><rect class="detail da" x="22" y="33" width="4" height="1.8" rx=".9"/>`
    + `<circle class="light" cx="36" cy="12" r="1.5"/>` },
  blind: { name:'Window blind', domain:'cover', trait:'Slats', rule:'one cover entity, device class blind', main:['blinds-horizontal','Cover'], ents:[['battery-80','Battery']], pos:true, draw: st => {
      // st.pos: how far it is open, 0 to 100, as the more info dialog drags it; otherwise open when on
      const p = (st.pos ?? (st.off ? 0 : 100)) / 100, n = Math.round(11 - 6 * p), step = 2.85 - .65 * p, yb = 10 + n * step + .4;
      return `<rect x="5" y="5" width="38" height="39" rx="3"/>`
        + each(n, i => `<rect class="slat" x="9" y="${10 + i * step}" width="30" height="${2.2 - p}" rx=".6"/>`)
        + `<path class="detail ln" d="M15 9V${yb}M33 9V${yb}"/><rect class="light" x="8" y="${yb}" width="32" height="2.4" rx="1.2"/>`
        + `<rect x="6" y="6" width="36" height="4" rx="2"/>`;
    } },
  lock: { name:'Smart lock', domain:'lock', trait:'Thumb turn', rule:'one lock entity + battery', main:['lock','Lock'], ents:[['door-closed','Door'],['battery-80','Battery'],['alert-circle','Jammed']], draw: () =>
      `<rect x="14" y="3" width="20" height="42" rx="5"/><rect class="light" x="21" y="6" width="6" height="1.2" rx=".6"/>`
    + `<rect x="23" y="33.2" width="18" height="3.6" rx="1.8"/><circle class="acc" cx="24" cy="35" r="5"/>` },
  bulb: { name:'Smart bulb', domain:'light', trait:'Glass', rule:'one light entity', main:['lightbulb','Light'], ents:[['palette','Colour'],['wifi-strength-3','Signal']], draw: () =>
      `<path class="acc" d="M24 5A13 13 0 0 1 31 29L30 33H18L17 29A13 13 0 0 1 24 5Z"/><rect x="17" y="32" width="14" height="4" rx="1.5"/>`
    + `<rect class="detail" x="19" y="37" width="10" height="2.5" rx="1.25"/><rect class="detail" x="21" y="41" width="6" height="2.5" rx="1.25"/>` },
  lamp: { name:'Floor lamp', domain:'light', trait:'Shade', rule:'one light entity, floor lamp', main:['lightbulb','Light'], ents:[['flash','Power']], draw: () =>
      `<rect x="15" y="40" width="18" height="4" rx="2"/><rect x="22.75" y="19" width="2.5" height="22" rx="1"/>`
    + `<path class="detail ln" d="M31 19.5V26"/><circle class="detail" cx="31" cy="27" r="1"/>`
    + `<polygon class="acc" points="16,5 32,5 37.5,19.5 10.5,19.5"/>` },
  pendant: { name:'Pendant light', domain:'light', trait:'Bulb', rule:'one light entity, ceiling', main:['lightbulb','Light'], ents:[], draw: () =>
      `<path class="ln" d="M24 4V11"/><rect x="19" y="2" width="10" height="3" rx="1.5"/>`
    + `<circle class="acc" cx="24" cy="33" r="6"/><rect x="21" y="10" width="6" height="4" rx="1"/>`
    + `<polygon points="20,14 28,14 40,31 8,31"/>` },
  motion: { name:'Motion sensor', domain:'binary_sensor.motion', trait:'Lens', rule:'binary sensor, device class motion', main:['motion-sensor','Motion'], ents:[['brightness-6','Illuminance'],['battery-80','Battery']], draw: () =>
      `<rect x="11" y="24" width="26" height="16" rx="5"/><rect x="18" y="39" width="12" height="5" rx="1.5"/>`
    + `<circle class="light" cx="24" cy="34" r="1.3"/><path class="acc" d="M12 26A12 12 0 0 1 36 26Z"/>`
    + `<path class="detail da ln" d="M16 26A8 8 0 0 1 32 26M20 26A4 4 0 0 1 28 26M24 14V26"/>` },
  speaker: { name:'Smart speaker', domain:'media_player', trait:'Driver', rule:'media player, device class speaker', main:['speaker','Media player'], ents:[['volume-high','Volume']], draw: () =>
      `<rect x="12" y="5" width="24" height="39" rx="8"/><rect class="light" x="18" y="10" width="12" height="1.5" rx=".75"/>`
    + `<circle class="detail" cx="24" cy="17" r="1.8"/><circle class="acc" cx="24" cy="30" r="7"/><circle class="detail da" cx="24" cy="30" r="2.2"/>` },
  vacuum: { name:'Robot vacuum', domain:'vacuum', trait:'Turret', rule:'one vacuum entity', main:['robot-vacuum','Vacuum'], ents:[['battery-80','Battery'],['water','Mop intensity']], draw: () =>
      // The side brush sits under the body at the front left: only its bristle tips show past the edge, and it spins while it cleans.
      spin(11, 14, `<path class="ln" d="M11 14V4M11 14L19.66 19M11 14L2.34 19"/>`)
    + `<circle cx="24" cy="24" r="20"/><path class="ln" d="M6.62 17.67A18.5 18.5 0 0 1 41.38 17.67"/>`
    + `<path class="detail ln" d="M11 32H37"/><circle class="acc" cx="24" cy="15" r="4.5"/>` },
  camera: { name:'Security camera', domain:'camera', trait:'Lens', rule:'camera entity', main:['cctv','Camera'], ents:[['motion-sensor','Motion'],['account','Person'],['record-rec','Recording']], draw: () =>
      `<path class="ln" d="M30 27V36H40"/><rect x="38" y="30" width="5" height="12" rx="1.5"/>`
    + `<rect x="9" y="11" width="31" height="16" rx="6"/><path class="detail ln" d="M14 15H36"/>`
    + `<circle class="light" cx="34" cy="22" r="1.3"/><rect class="acc" x="5" y="10" width="9" height="18" rx="3"/>` },
  doorbell: { name:'Video doorbell', domain:'event.doorbell', trait:'Button', rule:'event entity, device class doorbell', main:['doorbell','Doorbell'], ents:[['doorbell-video','Camera'],['motion-sensor','Motion'],['battery-80','Battery']], draw: () =>
      `<rect x="15" y="3" width="18" height="42" rx="9"/><circle cx="24" cy="14" r="5.5"/><circle class="light" cx="24" cy="14" r="2"/>`
    + `<circle class="acc" cx="24" cy="32" r="6.5"/>` + glyph('bell', 19.5, 27.5, 9) },
  smoke: { name:'Smoke alarm', domain:'binary_sensor.smoke', trait:'Vents', rule:'binary sensor, device class smoke', main:['smoke-detector','Smoke'], ents:[['thermometer','Temperature'],['battery-80','Battery'],['alert-circle','Fault']], draw: () =>
      `<rect x="7" y="5" width="34" height="5" rx="2"/><path d="M9 10H39V28A8 8 0 0 1 31 36H17A8 8 0 0 1 9 28Z"/>`
    + `<rect class="acc flush" x="10.25" y="15" width="27.5" height="8" rx="1"/>`
    + each(6, i => `<rect class="mark thin" x="${13.6 + i * 4}" y="17" width="1.6" height="4" rx=".8"/>`)
    + `<circle class="light" cx="24" cy="29.5" r="1.4"/>` },
  tv: { name:'TV', domain:'media_player', trait:'Screen', rule:'media player, device class tv', main:['television','Media player'], ents:[['volume-high','Volume'],['remote-tv','Remote']], draw: st =>
      `<rect x="21" y="34" width="6" height="5" rx="1"/><rect x="14" y="38" width="20" height="4" rx="2"/>`
    + `<rect x="3" y="7" width="42" height="28" rx="4"/><rect class="acc flush" x="6.25" y="10.25" width="35.5" height="21.5" rx="1.5"/>`
    + (st.off ? '' : glyph('play', 18, 15, 12)) + `<circle class="detail" cx="24" cy="33.2" r=".7"/>` },
  washer: { name:'Washing machine', domain:'sensor.program', trait:'Door', rule:'program + time left sensors', main:['washing-machine','Program'], ents:[['timer-sand','Time left'],['lock','Door lock'],['flash','Power']], draw: () =>
      `<rect x="8" y="3" width="32" height="42" rx="5"/><path class="ln" d="M8 12H40"/>`
    + `<rect class="light" x="12" y="6.5" width="10" height="2.5" rx="1.25"/>`
    + `<circle class="acc" cx="24" cy="28" r="11"/><circle class="mark ln" cx="24" cy="28" r="6.5"/>` },
  purifier: { name:'Air purifier', domain:'fan', trait:'Fan', rule:'fan entity + PM2.5 sensor', main:['air-purifier','Fan'], ents:[['blur','PM2.5'],['air-filter','Filter'],['fan-speed-2','Speed']], draw: st =>
      `<rect x="11" y="3" width="26" height="42" rx="7"/>`
    + `<rect class="light" x="19" y="9" width="10" height="1.5" rx=".75"/>`
    + `<circle class="acc" cx="24" cy="29" r="10"/>` + spin(24, 29, glyph('fan', 15, 20, 18, 'mark thin', st.off ? 1 : 0)) },
  meter: { name:'Energy meter', domain:'sensor.energy', trait:'Bolt', rule:'energy + power sensors, no switch', main:['lightning-bolt','Energy'], ents:[['flash','Power'],['current-ac','Current'],['sine-wave','Voltage']], noOff:true, draw: () =>
      `<rect x="13" y="36" width="5" height="8" rx="1.5"/><rect x="30" y="36" width="5" height="8" rx="1.5"/>`
    + `<circle cx="24" cy="21" r="18"/><rect class="detail ln" x="18" y="30.5" width="12" height="3.5" rx="1"/>`
    + glyph('lightning-bolt', 14, 8, 20, 'acc') },
  hub: { name:'Hub', domain:'hub', trait:'Radio', rule:'parent of other devices (via_device)', main:['hub','Hub'], ents:[['zigbee','Zigbee'],['wifi','Network'],['update','Firmware']], noOff:true, draw: () =>
      `<path class="ln" d="M36 22V9"/><circle class="light" cx="36" cy="8" r="2"/>`
    + `<rect x="4" y="22" width="40" height="18" rx="6"/><rect x="9" y="39" width="6" height="3" rx="1"/><rect x="33" y="39" width="6" height="3" rx="1"/>`
    + `<circle class="acc" cx="15" cy="31" r="6"/>` + glyph('hub', 10.5, 26.5, 9) },
  // ---------- batch 1 ----------
  // pos: the drawing follows st.pos, the level the more info dialog's slider sets, 0 to 100
  contact: { name:'Door sensor', domain:'binary_sensor.opening', trait:'Magnet', rule:'binary sensor, device class door or window', main:['door','Door'], ents:[['battery-80','Battery'],['thermometer','Temperature']], draw: st =>
      // the magnet moves away from the sensor as the door opens
      `<rect x="8" y="4" width="17" height="40" rx="5"/><circle class="light" cx="16.5" cy="10" r="1.5"/><path class="detail ln" d="M12.5 38H20.5"/>`
    + `<rect class="acc" x="${st.off ? 28 : 32}" y="12" width="8" height="24" rx="3"/>` },
  leak: { name:'Leak sensor', domain:'binary_sensor.moisture', trait:'Drop', rule:'binary sensor, device class moisture', main:['water','Moisture'], ents:[['battery-80','Battery'],['thermometer','Temperature']], draw: st =>
      `<circle cx="24" cy="24" r="20"/><path class="acc" d="M24 8C24 8 15 18.5 15 25A9 9 0 0 0 33 25C33 18.5 24 8 24 8Z"/>`
    + `<circle class="detail da" cx="20" cy="26" r="1.6"/>`
    + (st.off ? '' : `<path class="ln" d="M12 37.5Q24 42 36 37.5"/>`) },  // a ripple under the drop when it is wet
  thermo: { name:'Temperature sensor', domain:'sensor.temperature', trait:'Display', rule:'temperature + humidity sensors, no climate entity', main:['thermometer','Temperature'], ents:[['water-percent','Humidity'],['battery-80','Battery']], noOff:true, draw: () =>
      `<rect x="6" y="6" width="36" height="36" rx="8"/><rect class="acc" x="11" y="11" width="26" height="20" rx="3"/>`
    // the display shows what it measures, a thermometer and a drop, never the number
    + `<rect class="mark thin" x="17" y="14" width="3" height="9" rx="1.5"/><circle class="mark thin" cx="18.5" cy="24.5" r="3"/>`
    + `<path class="mark thin" d="M29.5 15.5C29.5 15.5 26 19.8 26 22.3A3.5 3.5 0 0 0 33 22.3C33 19.8 29.5 15.5 29.5 15.5Z"/>`
    + `<path class="detail ln" d="M12 36.5H21"/><circle class="light" cx="35" cy="36.5" r="1.5"/>` },
  wallswitch: { name:'Wall switch', domain:'switch', trait:'Rocker', rule:'switch entity, wall mounted', main:['light-switch','Switch'], ents:[['flash','Power']], draw: st =>
      `<rect x="6" y="6" width="36" height="36" rx="6"/><circle class="detail" cx="11" cy="24" r="1"/><circle class="detail" cx="37" cy="24" r="1"/>`
    + `<rect class="acc" x="16" y="11" width="16" height="26" rx="3"/>`
    + `<rect class="mark thin" x="20" y="${st.off ? 31 : 14}" width="8" height="3" rx="1.5"/>` },  // the half that is pressed in
  dimmer: { name:'Wall dimmer', domain:'light', trait:'Knob', rule:'light entity, wall mounted', main:['lightbulb','Light'], ents:[['flash','Power']], pos:true, draw: st =>
      `<rect x="6" y="6" width="36" height="36" rx="6"/><circle class="acc" cx="24" cy="24" r="11.5"/>`
      // the ring round the knob fills to the brightness
    + (st.off ? '' : `<path class="mark ln" d="M17.64 30.36A9 9 0 1 1 30.36 30.36" pathLength="100" stroke-dasharray="${st.pos ?? 70} 100"/>`) },
  ceiling: { name:'Ceiling light', domain:'light', trait:'Diffuser', rule:'one light entity, ceiling mounted', main:['lightbulb','Light'], ents:[['palette','Colour']], draw: () =>
      // a shallow dome under its ceiling plate, seen from the side
      `<path class="acc" d="M5 17A19 16 0 0 0 43 17Z"/><path class="detail da ln" d="M11 22Q15 28.5 21 30"/>`
    + `<rect x="4" y="13" width="40" height="5" rx="2.5"/>` },
  strip: { name:'Light strip', domain:'light', trait:'LEDs', rule:'one light entity, strip', main:['led-strip-variant','Light'], ents:[['palette','Colour'],['flash','Power']], pos:true, draw: st => {
      // the LEDs light along the strip up to the brightness
      const n = st.off ? 0 : Math.max(1, Math.round((st.pos ?? 100) / 100 * 6));
      return `<path class="ln" d="M24 26V31"/><rect x="17" y="31" width="14" height="9" rx="2.5"/><circle class="light" cx="24" cy="35.5" r="1.3"/>`
        + `<rect class="acc" x="4" y="14" width="40" height="12" rx="6"/>`
        + each(6, i => `<circle class="mark thin" cx="${9.5 + i * 5.8}" cy="20" r="2"${i < n ? '' : ' opacity=".35"'}/>`);
    } },
  remote: { name:'Remote', domain:'event.button', trait:'Button', rule:'event entity, device class button', main:['remote','Button'], ents:[['battery-80','Battery']], draw: () =>
      `<rect x="14" y="4" width="20" height="40" rx="7"/>`
    + `<rect class="acc" x="18" y="9" width="12" height="13" rx="3"/><rect class="mark thin" x="23" y="12.5" width="2" height="6" rx="1"/>`
    + `<rect x="18" y="25" width="12" height="5" rx="2"/><rect x="18" y="32" width="12" height="5" rx="2"/><circle class="light" cx="24" cy="40.5" r="1"/>` },
  trv: { name:'Radiator valve', domain:'climate', trait:'Dial', rule:'climate entity on a radiator', main:['radiator','Climate'], ents:[['thermometer','Temperature'],['valve','Valve'],['battery-80','Battery']], draw: st =>
      `<rect x="6" y="37" width="36" height="5" rx="2.5"/><rect x="19" y="30" width="10" height="9" rx="1.5"/>`
    + `<rect x="11" y="4" width="26" height="28" rx="8"/><circle class="acc" cx="24" cy="17" r="9"/>`
    + `<path class="mark ln" d="M19.4 21.6A6.5 6.5 0 1 1 28.6 21.6" pathLength="100" stroke-dasharray="${st.f ?? 62} 100"/>` },  // st.f as on the thermostat
  curtain: { name:'Curtains', domain:'cover', trait:'Panels', rule:'one cover entity, device class curtain', main:['curtains','Cover'], ents:[['battery-80','Battery']], pos:true, draw: st => {
      // the panels draw back to the sides as it opens
      const p = (st.pos ?? (st.off ? 0 : 100)) / 100, w = 17 - 11 * p;
      return `<rect x="8" y="9" width="32" height="33" rx="2"/><path class="detail ln" d="M24 9V42M8 25.5H40"/>`
        + `<rect class="acc" x="7" y="8" width="${w}" height="35" rx="2"/><rect class="acc" x="${41 - w}" y="8" width="${w}" height="35" rx="2"/>`
        + `<rect x="5" y="5" width="38" height="4" rx="2"/>`;
    } },
  garage: { name:'Garage door', domain:'cover', trait:'Door', rule:'one cover entity, device class garage', main:['garage','Cover'], ents:[['motion-sensor','Obstruction']], pos:true, draw: st => {
      // the door rolls up into the top of the opening
      const p = (st.pos ?? (st.off ? 0 : 100)) / 100, h = 2.5 + 16.5 * (1 - p);
      return `<path d="M4 40V19L24 8L44 19V40Z"/><rect class="ln" x="10" y="21" width="28" height="19" rx="1"/>`
        + `<rect class="acc" x="10" y="21" width="28" height="${h}" rx="1"/>`
        + each(Math.max(0, Math.floor((h - 2) / 5)), i => `<rect class="mark thin" x="13" y="${25 + i * 5}" width="22" height="1.2" rx=".6"/>`);
    } },
  presence: { name:'Presence sensor', domain:'binary_sensor.occupancy', trait:'Window', rule:'binary sensor, device class occupancy or presence', main:['motion-sensor','Presence'], ents:[['brightness-6','Illuminance'],['account-multiple','People']], draw: () =>
      // a flat wall module: its window carries the motion pictogram, which it senses with radar rather than a lens
      `<rect x="6" y="6" width="36" height="36" rx="10"/><rect class="acc" x="11" y="10" width="26" height="25" rx="6"/>`
    + glyph('motion-sensor', 14, 12.5, 20) + `<circle class="light" cx="24" cy="38.5" r="1.3"/>` },
};

// size 48+: the drawing; color: the state colour (Home Assistant's); st: { off, unavail, pos, f }
const art = (k, size = 48, st = {}, color) => `<svg class="art${st.off ? ' off' : ''}${size >= 72 ? ' big' : ''}${st.unavail ? ' unavail' : ''}" width="${size}" height="${size}" viewBox="0 0 48 48" style="--state:${st.off ? OFF : (color || DOMAIN[DEVICES[k].domain])}" aria-hidden="true">${DEVICES[k].draw(st)}</svg>`;
window.HAI_ART = { css: ART_CSS, devices: DEVICES, art };
window.dispatchEvent(new Event("hai-art-ready"));
})();

// ---- src/01-shared.js
// Prototype font: Geist, loaded once into the page so every card and dialog here can use it.
const HSC_FONT = "'Geist', var(--ha-font-family-body, Roboto), sans-serif";
if (!document.getElementById("hsc-geist")) {
  const l = document.createElement("link");
  l.id = "hsc-geist"; l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Geist:wght@300..700&display=swap";
  document.head.appendChild(l);
}
// Home summary + area summary cards (prototype, OHF UX exploration)
// home-summary-card: the Home summary bar (category over value)
// area-summary-card: an area with its share of the summaries (state over count)

const ICON = {
  lights: "mdi:lightbulb", climate: "mdi:thermostat", security: "mdi:shield-check",
  securityAlert: "mdi:shield-alert", media: "mdi:speaker", maintenance: "mdi:wrench",
  energy: "mdi:flash", open: "mdi:door-open", unlocked: "mdi:lock-open-variant",
  heating: "mdi:fire", cooling: "mdi:snowflake",
};
const COLOR = {
  lights: "var(--state-light-active-color, #ffc107)",
  climate: "var(--state-climate-heat-color, #ff8100)",
  heating: "var(--state-climate-heat-color, #ff8100)",
  cooling: "var(--state-climate-cool-color, #2b9af9)",
  security: "var(--primary-color, #009ac7)",
  open: "var(--primary-color, #009ac7)",
  unlocked: "var(--state-lock-unlocked-color, #e45e65)",
  media: "var(--state-media_player-active-color, #4da6ff)",
  maintenance: "var(--secondary-text-color, #727272)",
  energy: "var(--state-light-active-color, #ffc107)",
};

const domainOf = (id) => id.split(".", 1)[0];

function entityArea(hass, entityId) {
  const e = hass.entities && hass.entities[entityId];
  if (!e) return null;
  if (e.area_id) return e.area_id;
  if (e.device_id && hass.devices && hass.devices[e.device_id]) return hass.devices[e.device_id].area_id || null;
  return null;
}

// What is going on, per entity. Returns a summary key or null.
function classify(hass, st) {
  const id = st.entity_id;
  const reg = hass.entities && hass.entities[id];
  if (reg && reg.hidden) return null;
  const domain = domainOf(id);
  const cat = reg && reg.entity_category;
  const dc = st.attributes.device_class;
  if (domain === "light") {
    if (cat) return null;
    if (Array.isArray(st.attributes.entity_id)) return null; // light groups would double count
    return st.state === "on" ? "lights" : null;
  }
  if (domain === "media_player") return !cat && st.state === "playing" ? "media" : null;
  if (domain === "climate") {
    const a = st.attributes.hvac_action;
    if (a === "heating" || a === "preheating") return "heating";
    if (a === "cooling") return "cooling";
    return null;
  }
  if (domain === "lock") return ["unlocked", "open", "opening", "unlocking"].includes(st.state) ? "unlocked" : null;
  if (domain === "binary_sensor") {
    if (dc === "problem") return st.state === "on" ? "problem" : null;
    if (cat) return null;
    if (["door", "window", "garage_door", "opening"].includes(dc)) return st.state === "on" ? "open" : null;
  }
  return null;
}

function tally(hass) {
  const home = {}, areas = {}, homeIds = {}, areaIds = {};
  for (const st of Object.values(hass.states)) {
    const k = classify(hass, st);
    if (!k) continue;
    home[k] = (home[k] || 0) + 1;
    (homeIds[k] = homeIds[k] || []).push(st.entity_id);
    const a = entityArea(hass, st.entity_id);
    if (a) {
      areas[a] = areas[a] || {}; areas[a][k] = (areas[a][k] || 0) + 1;
      areaIds[a] = areaIds[a] || {}; (areaIds[a][k] = areaIds[a][k] || []).push(st.entity_id);
    }
  }
  return { home, areas, homeIds, areaIds };
}

// Home Assistant's own more-info dialog for one entity. The summary sheet is in 43-summary-sheet.js.
function openMoreInfo(host, entityId) {
  host.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
}
const num = (hass, id) => {
  const s = id && hass.states[id];
  if (!s) return null;
  const v = parseFloat(s.state);
  return Number.isFinite(v) ? v : null;
};
const fmt = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString(undefined, { maximumFractionDigits: d });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// The main entity a person picked for a device (device settings > Entities). Home Assistant has no place for it, so it is
// kept in their user data on the server ("home-summaries"), and every card puts it first. Cards redraw on "hsc-prefs".
const HSC_PREFS = { main: {}, size: {}, loaded: false, loading: false };  // size: device id -> "narrow" | "normal" | "wide" | "tall" | "big"
function hscPrefsLoad(hass) {
  if (HSC_PREFS.loaded || HSC_PREFS.loading || !hass || !hass.callWS) return;
  HSC_PREFS.loading = true;
  hass.callWS({ type: "frontend/get_user_data", key: "home-summaries" })
    .then((r) => { const v = (r && r.value) || {}; HSC_PREFS.main = v.main || {}; HSC_PREFS.size = v.size || {}; })
    .catch(() => {})
    .finally(() => { HSC_PREFS.loaded = true; window.dispatchEvent(new Event("hsc-prefs")); });
}
function hscPrefsSave(hass) {
  window.dispatchEvent(new Event("hsc-prefs"));
  return hass.callWS({ type: "frontend/set_user_data", key: "home-summaries", value: { main: HSC_PREFS.main, size: HSC_PREFS.size } })
    .catch((err) => console.warn("home-summaries: could not save the main entity", err));
}
// the picked main entity of a device, while it still shows
function hscMain(hass, key) {
  hscPrefsLoad(hass);
  const id = HSC_PREFS.main[key], reg = id && hass.entities[id];
  return id && hass.states[id] && !(reg && reg.hidden) ? id : null;
}
// a device card two columns wide: as the person set it, or on its own for a camera (its picture needs the room)
function hscWide(hass, key, mainId) {
  hscPrefsLoad(hass);
  const v = HSC_PREFS.size[key]; if (v) return v === "wide" || v === "big";  // narrow, normal and tall say no
  if (!hass.devices || !hass.devices[key]) return false;
  return Object.values(hass.entities).some((e) => e.device_id === key && !e.hidden && e.entity_id.startsWith("camera.") && hass.states[e.entity_id] && hass.states[e.entity_id].state !== "unavailable");
}
// The automatic size, from what the card has to show; it never changes with the device's state:
//  wide   a live picture: a camera
//  narrow one read-only feature with two states (a window, a leak, a contact, a vibration) or a wall button
//  normal everything else
const HSC_NARROW_DOMAINS = new Set(["binary_sensor", "event"]);
function hscAutoSize(hass, key) {
  if (hscWide(hass, key)) return "wide";
  if (!hass.devices || !hass.devices[key]) return "normal";
  const ents = Object.values(hass.entities).filter((e) => e.device_id === key && !e.hidden && !e.entity_category && hass.states[e.entity_id]);
  if (ents.length === 1 && HSC_NARROW_DOMAINS.has(ents[0].entity_id.split(".")[0])) return "narrow";
  return "normal";
}
function hscSize(hass, key) {
  hscPrefsLoad(hass);
  const v = HSC_PREFS.size[key];
  return ["narrow", "normal", "wide", "tall", "big"].includes(v) ? v : hscAutoSize(hass, key);
}
// sts sorted by rank: the picked main entity moves to the front
function hscPickFirst(hass, key, sts) {
  const m = hscMain(hass, key); if (!m) return;
  const i = sts.findIndex((s) => s.entity_id === m);
  if (i > 0) sts.unshift(sts.splice(i, 1)[0]);
}

// how long an area card keeps its last summary after the room goes quiet
const AREA_LINGER_MS = 1800;

// temperature and humidity as compactly as they read: 21.4° · 48%
const climText = (t, hu) => [t !== null && t !== undefined ? `${fmt(t)}°` : null, hu !== null && hu !== undefined ? `${Math.round(hu)}%` : null].filter(Boolean).join(" · ") || "No sensors";

// Cards or a list: one choice per kind of page (home, a room, a device type, the device dialog), kept per browser.
// Every grid on such a page follows it, and changes as soon as the toggle is pressed anywhere.
const HSC_LAYOUT_KEY = "hsc-layout:";
function hscLayout(scope) { if (scope !== "dialog") return "grid";  // dashboards are cards; the dialog can be a list
  try { return localStorage.getItem(HSC_LAYOUT_KEY + scope) === "list" ? "list" : "grid"; } catch (e) { return "grid"; } }
function hscSetLayout(scope, v) {
  try { localStorage.setItem(HSC_LAYOUT_KEY + scope, v); } catch (e) {}
  window.dispatchEvent(new CustomEvent("hsc-layout", { detail: { scope, layout: v } }));
}
// the toggle: two icons in one pill, the chosen one raised, like a segmented control
const HSC_LT_CSS = `
  .hsc-lt { display:inline-flex; align-items:center; gap:2px; height:36px; padding:2px; box-sizing:border-box; border-radius:18px;
            background: rgba(var(--rgb-primary-text-color, 0,0,0), .06); flex:none; }
  .hsc-lt button { all:unset; box-sizing:border-box; cursor:pointer; display:grid; place-items:center; width:40px; height:32px; border-radius:16px;
                   color: var(--secondary-text-color); --mdc-icon-size:20px; transition: background-color .15s, color .15s; }
  .hsc-lt button:hover { color: var(--primary-text-color); }
  .hsc-lt button[aria-checked=true] { background: var(--ha-card-background, var(--card-background-color, #fff)); color: var(--primary-text-color); box-shadow: 0 1px 3px rgba(0,0,0,.14); }
  .hsc-lt button:focus-visible { outline:2px solid var(--primary-color, #03a9f4); outline-offset:1px; }
  .hsc-lt.sm { height:32px; } .hsc-lt.sm button { width:36px; height:28px; border-radius:14px; --mdc-icon-size:18px; }`;
function hscLayoutToggle(scope, small) {
  const v = hscLayout(scope);
  return `<div class="hsc-lt${small ? " sm" : ""}" role="radiogroup" aria-label="Show as">${[["grid", "mdi:view-grid-outline", "Cards"], ["list", "mdi:format-list-bulleted", "List"]]
    .map(([k, i, l]) => `<button role="radio" data-lay="${k}" data-scope="${scope}" aria-checked="${v === k}" aria-label="${l}" title="${l}"><ha-icon icon="${i}"></ha-icon></button>`).join("")}</div>`;
}
// clicks on any toggle inside root (delegated, so a re-rendered toggle keeps working)
function hscLayoutWire(root) {
  if (root.__hscLt) return; root.__hscLt = true;
  const closeAll = () => root.querySelectorAll(".hsc-vmenu:not([hidden])").forEach((m) => { m.hidden = true; const o = m.parentNode.querySelector("[data-vm-open]"); if (o) o.setAttribute("aria-expanded", "false"); });
  root.addEventListener("click", (e) => {
    const path = e.composedPath();
    const open = path.find((x) => x.dataset && x.dataset.vmOpen !== undefined);
    if (open) {
      e.stopPropagation();
      const m = open.parentNode.querySelector(".hsc-vmenu"), was = !m.hidden;
      closeAll(); if (was) return;
      m.hidden = false; open.setAttribute("aria-expanded", "true");
      const off = (ev) => { if (!ev.composedPath().includes(m) && !ev.composedPath().includes(open)) { closeAll(); window.removeEventListener("click", off, true); } };
      setTimeout(() => window.addEventListener("click", off, true));
      return;
    }
    const tg = path.find((x) => x.dataset && x.dataset.vmToggle !== undefined);
    if (tg) { e.stopPropagation(); const sc = tg.dataset.scope; hscSetGroup(sc, hscGroup(sc) === "none" ? "group" : "none"); return; }
    if (path.find((x) => x.dataset && x.dataset.vmClose !== undefined)) { e.stopPropagation(); closeAll(); return; }
    if (path.find((x) => x.getAttribute && x.getAttribute("aria-disabled") === "true" && x.closest && x.closest(".hsc-vmenu"))) { e.stopPropagation(); return; }
    const g = path.find((x) => x.dataset && x.dataset.vmG);
    if (g) { e.stopPropagation(); closeAll(); if (g.getAttribute("aria-checked") !== "true") hscSetGroup(g.dataset.scope, g.dataset.vmG); return; }
    const b = path.find((x) => x.dataset && x.dataset.lay); if (!b) return;
    e.stopPropagation(); closeAll();
    if (b.getAttribute("aria-checked") !== "true") hscSetLayout(b.dataset.scope, b.dataset.lay);
  });
}
// a component re-renders when its page's choice changes
function hscOnLayout(el, scope, fn) {
  if (el.__hscLo) window.removeEventListener("hsc-layout", el.__hscLo);
  el.__hscLo = (e) => { if (e.detail.scope === scope()) fn(); };
  window.addEventListener("hsc-layout", el.__hscLo);
}

// How a dashboard page is grouped: rooms by floor on Home; a room's devices by type; a type's devices by room. Or by
// whether they are on, or not at all. One choice per kind of page, kept per browser, like cards or a list.
// a room by type and a type by room, or not grouped; on Home "none" means devices instead of the room cards
const HSC_GROUP_OPTS = [["group", "Group", "mdi:format-list-group"], ["none", "No group", "mdi:view-grid-outline"]];
const HSC_GROUPS = { home: HSC_GROUP_OPTS, area: HSC_GROUP_OPTS, kind: HSC_GROUP_OPTS };
function hscGroup(scope) {
  const all = (HSC_GROUPS[scope] || []).map(([k]) => k);
  try { const v = localStorage.getItem("hsc-group:" + scope); if (all.includes(v)) return v; } catch (e) {}
  return all[0];
}
function hscSetGroup(scope, v) {
  try { localStorage.setItem("hsc-group:" + scope, v); } catch (e) {}
  window.dispatchEvent(new CustomEvent("hsc-layout", { detail: { scope, group: v } }));
}
// iOS-style glass: a round button (or a pill with a label) on the page, 44 tall, and its menu
const HSC_GLASS_CSS = `
  .hsc-gl { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:8px; height:44px; min-width:44px; border-radius:22px;
            color: var(--primary-text-color); --mdc-icon-size:22px; white-space:nowrap; -webkit-tap-highlight-color:transparent;
            background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #fff)) 72%, transparent);
            -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%);
            box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color, #000) 9%, transparent), inset 0 1px 0 rgba(255,255,255,.3), 0 4px 14px rgba(0,0,0,.08);
            transition: transform .25s cubic-bezier(.32,.72,0,1), background-color .15s; }
  .hsc-gl:hover, .hsc-gl[aria-expanded=true] { background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #fff)) 92%, transparent); }
  .hsc-gl:active { transform: scale(.94); }
  .hsc-gl:focus-visible { outline:2px solid var(--primary-color, #03a9f4); outline-offset:2px; }
  .hsc-gl.txt { padding:0 18px 0 14px; font-size:16px; font-weight:600; letter-spacing:-.1px; }
  .hsc-vm { position:relative; flex:none; display:inline-flex; }
  .hsc-vmenu { position:absolute; right:0; top:calc(100% + 8px); z-index:20; min-width:240px; padding:6px; border-radius:24px; box-sizing:border-box; display:grid;
               background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #fff)) 84%, transparent);
               -webkit-backdrop-filter: blur(30px) saturate(180%); backdrop-filter: blur(30px) saturate(180%);
               box-shadow: 0 18px 50px rgba(0,0,0,.22), inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color, #000) 8%, transparent);
               transform-origin: top right; animation: hsc-pop .24s cubic-bezier(.32,.72,0,1); }
  .hsc-vmenu[hidden] { display:none; }
  @keyframes hsc-pop { from { opacity:0; transform: scale(.9); } }
  .hsc-vmenu p { margin:8px 12px 4px; font-size:13px; font-weight:500; color: var(--secondary-text-color); }
  .hsc-vmenu hr { border:0; height:1px; margin:6px 8px; background: color-mix(in srgb, var(--primary-text-color, #000) 10%, transparent); }
  .hsc-vmenu button { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; height:44px; padding:0 14px 0 10px; border-radius:16px;
                      font-size:16px; color: var(--primary-text-color); --mdc-icon-size:20px; }
  .hsc-vmenu button:hover, .hsc-vmenu button:focus-visible { background: color-mix(in srgb, var(--primary-text-color, #000) 7%, transparent); outline:none; }
  .hsc-vmenu .ck { width:20px; flex:none; visibility:hidden; --mdc-icon-size:18px; }
  .hsc-vmenu [aria-checked=true] .ck { visibility:visible; }
  .hsc-vmenu button > span { flex:1; }
  .hsc-vmenu button > ha-icon:last-child { color: var(--secondary-text-color); }
  @media (prefers-reduced-motion: reduce) { .hsc-vmenu { animation:none; } .hsc-gl { transition:none; } }`;
// the group button: one tap groups the page (Home by floor, a room by type, a type by room), the next shows it all in one grid
function hscViewMenu(scope) {
  const on = hscGroup(scope) !== "none";
  // Home: rooms (the room cards) or devices (every room's devices, under the floors)
  if (scope === "home") return `<button class="hsc-gl" data-vm-toggle data-scope="home" aria-pressed="${!on}" aria-label="Show devices" title="${on ? "Rooms: show every room's devices" : "Devices: show the rooms"}"><ha-icon icon="${on ? "mdi:texture-box" : "mdi:devices"}"></ha-icon></button>`;
  return `<button class="hsc-gl" data-vm-toggle data-scope="${scope}" aria-pressed="${on}" aria-label="Group" title="${on ? "Grouped: show everything together" : "Not grouped: group"}"><ha-icon icon="${on ? "mdi:format-list-group" : "mdi:view-grid-outline"}"></ha-icon></button>`;
}

// ---- src/02-design-01.js
// Design 01 (github.com/mbb365/design-01): when its plugin is on the page, these cards follow the rules switched on there.
// The plugin writes its active rules as variables into <style id="design-01">; each card gets d01="cards colours …" to match.
const D01_KEYS = { cards: "--ha-card-border-radius:", colours: "--ha-icon-rest-fill:", grid: "--ha-section-grid-column-gap:",
  tiles: "--ha-tile-border-radius:", icons: "--ha-tile-icon-border-radius:" };
const d01Hosts = new Set();
const d01Read = () => { const st = document.getElementById("design-01"); const t = (st && st.textContent) || "";
  return Object.keys(D01_KEYS).filter((k) => t.includes(D01_KEYS[k])).join(" "); };
let d01On = d01Read();
const d01Mark = (h) => { if ((h.getAttribute("d01") || "") !== d01On) { if (d01On) h.setAttribute("d01", d01On); else h.removeAttribute("d01"); } };
new MutationObserver(() => {
  const k = d01Read(); if (k === d01On) return;
  d01On = k;
  for (const h of d01Hosts) { if (h.isConnected) d01Mark(h); else d01Hosts.delete(h); }
}).observe(document.head, { childList: true, subtree: true, characterData: true });
function d01Patch(C) {
  const orig = C.prototype.connectedCallback;
  C.prototype.connectedCallback = function () {
    d01Hosts.add(this); d01Mark(this);
    // a card fades in when its page opens (going into a room or back home); one inside another card fades with it
    const outer = this.getRootNode() && this.getRootNode().host;
    if (!(outer && d01Hosts.has(outer)) && this.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      this.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
    // a new main entity for a device: draw again
    if (!this._hscPrefs) this._hscPrefs = () => { if (this._hass) { this._sig = null; this.hass = this._hass; } };
    window.addEventListener("hsc-prefs", this._hscPrefs);
    if (orig) return orig.call(this);
  };
  const origOff = C.prototype.disconnectedCallback;
  C.prototype.disconnectedCallback = function () {
    if (this._hscPrefs) window.removeEventListener("hsc-prefs", this._hscPrefs);
    if (origOff) return origOff.call(this);
  };
  return C;
}
const D01_CSS = `
  /* Cards: corner 36, hairline edge. Area cards pad 12 so the 24 well nests in the 36 corner. */
  :host([d01~="cards"]) ha-card { border-radius: var(--ha-card-border-radius, 36px); border-width: var(--ha-card-border-width, 0.4px); }
  :host([d01~="cards"]) ha-card:has(> .body) { padding:12px; }
  :host([d01~="cards"]) .fade { border-radius: 0 var(--ha-card-border-radius, 36px) var(--ha-card-border-radius, 36px) 0; }
  /* Colours: summaries get the grey chip with the icon in its colour, darkened toward the text so it reads */
  :host([d01~="colours"]) .sum .chip, :host([d01~="colours"]) .item .chip { width:32px; height:32px; border-radius:12px; background: var(--ha-icon-rest-fill); --mdc-icon-size:20px; }
  :host([d01~="colours"]) .chip ha-icon { color: color-mix(in srgb, currentColor 72%, var(--primary-text-color)); }
  :host([d01~="colours"]) .sum { padding:6px 12px 6px 6px; gap:8px; }
  /* Grid: 16 between cards */
  :host([d01~="grid"]) .grid, :host([d01~="grid"]) .dgrid { gap: var(--ha-section-grid-column-gap, 16px); }
  /* Icon buttons: icon boxes 40, corner 16 */
  :host([d01~="icons"]) .ic, :host([d01~="icons"]) .dic { width:40px; height:40px; border-radius: var(--ha-tile-icon-border-radius, 16px); }
  /* Tile layout: one-row tiles corner 24, padding 8; device tiles with controls corner 28, padding 16; no edge line */
  :host([d01~="tiles"]) .tile { border-radius: var(--ha-tile-border-radius, 24px); padding:8px; border-color: transparent; }
  :host([d01~="tiles"]) .dcard { border-radius: var(--ha-tile-border-radius-tall, 28px); padding:16px; border-color: transparent; }
`;

// ---- src/03-chrome.js
// ---------------------------------------------------------------------------
// The page around the cards.
//
// The top bar: a card with hide_header hides Home Assistant's bar on its dashboard (not in edit mode, not on a phone,
// where the bar holds the menu). Every card asking for it keeps it hidden; it comes back when the last one leaves the page.
// The version: when the dashboard resource points to a newer build than this page runs, a pill at the top says so.

const HSC_HEADER = new Set();
let hscHeaderRoot = null, hscHeaderT = 0;
const HSC_HEADER_CSS = `
  :host { --ha-section-grid-row-gap:12px; --ha-section-grid-column-gap:12px; }  /* 12 between the cards of a section, as in the cards' own grids */
  div:not(.edit-mode) > .header { display:none !important; }
  div:not(.edit-mode) > hui-view-container:not(.has-tab-bar) { padding-top: calc(var(--safe-area-inset-top, 0px) + var(--view-container-padding-top, 0px)) !important; }
  @media (max-width:870px) { div:not(.edit-mode) > hui-view-container { padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 80px) !important; } }`;
function hscHuiRoot(el) {
  let n = el;
  for (let i = 0; i < 40 && n; i++) {
    if (n.tagName === "HUI-ROOT") return n;
    n = n.parentNode || (n.getRootNode && n.getRootNode().host) || null;
    if (n && n.nodeType === 11) n = n.host;
  }
  return null;
}
function hscHeader(el, hide) {
  if (hide && HSC_HEADER.has(el) && hscHeaderRoot && hscHeaderRoot.isConnected) return;  // already hidden
  if (hide) HSC_HEADER.add(el); else HSC_HEADER.delete(el);
  clearTimeout(hscHeaderT);
  // a short wait: going to another view of the same dashboard swaps the cards, and the bar should not flash in between
  hscHeaderT = setTimeout(() => {
    const want = [...HSC_HEADER].find((c) => c.isConnected);
    const root = want && hscHuiRoot(want);
    if (hscHeaderRoot && hscHeaderRoot !== root) { const s = hscHeaderRoot.shadowRoot && hscHeaderRoot.shadowRoot.getElementById("hsc-hide-header"); if (s) s.remove(); hscHeaderRoot = null; }
    if (root && root.shadowRoot && !root.shadowRoot.getElementById("hsc-hide-header")) {
      const s = document.createElement("style"); s.id = "hsc-hide-header"; s.textContent = HSC_HEADER_CSS; root.shadowRoot.appendChild(s);
    }
    if (root) hscHeaderRoot = root;
    hscTabbar(root || null);
  }, hide ? 0 : 400);
}

// ---------------------------------------------------------------------------
// The bottom bar on a phone, in place of Home Assistant's top bar, after ha-next's mobile nav: one pill with a grab
// handle and four tabs, icons only: Home, Search, Notifications, and you (your picture: profile and settings). Each of the last three (and Home, when you
// are already home) pulls the pill up into a sheet with its surface, the tabs staying along its foot; tapping the same
// tab again, the scrim, or dragging the handle down closes it. Add rides above the bar in the right corner.
let hscBar = null;
const HSC_BAR_CSS = `
  :host { position:fixed; left:0; right:0; bottom:0; z-index:8; display:none; pointer-events:none; padding:0 12px calc(env(safe-area-inset-bottom, 0px) + 8px);
          font-family: -apple-system, BlinkMacSystemFont, var(--ha-font-family-body, Roboto, sans-serif); -webkit-tap-highlight-color: transparent;
          --t: var(--primary-text-color, #1c1c1e); --s: var(--secondary-text-color, #8e8e93); --acc: var(--primary-color, #007aff);
          --edge: color-mix(in srgb, var(--t) 10%, transparent); --well: color-mix(in srgb, var(--t) 6%, transparent); --sh: max(320px, calc(100svh - 17rem)); }
  @media (max-width:870px) { :host(:not([editing])) { display:block; } }
  button, input { all:unset; box-sizing:border-box; }
  button { cursor:pointer; }
  :focus-visible { outline:2px solid var(--acc); outline-offset:2px; }
  .scrim { position:fixed; inset:0; background: rgba(0,0,0,.5); opacity:0; pointer-events:none; transition: opacity .3s; }
  :host([open]) .scrim { opacity:1; pointer-events:auto; }
  .bar { position:relative; max-width:480px; margin:0 auto; }
  .glass { pointer-events:auto; box-sizing:border-box; color: var(--t);
           background: color-mix(in srgb, var(--card-background-color, #fff) 72%, transparent);
           -webkit-backdrop-filter: blur(24px) saturate(190%); backdrop-filter: blur(24px) saturate(190%);
           border: .5px solid color-mix(in srgb, #fff 55%, transparent);
           box-shadow: 0 10px 30px -10px rgba(0,0,0,.4), 0 1px 2px rgba(0,0,0,.06), inset 0 1px 0 color-mix(in srgb, #fff 45%, transparent); }
  /* the page's floating action, riding on the bar's top edge in the right corner */
  .fabs { position:absolute; right:0; bottom:100%; margin-bottom:10px; display:flex; gap:8px; transition: opacity .2s; }
  :host([open]) .fabs { opacity:0; pointer-events:none; }
  .fab { display:grid; place-items:center; width:48px; height:48px; border-radius:50%; --mdc-icon-size:24px; }
  .fab:active { transform: scale(.94); }
  /* the pill; open, it grows tall and its glass thickens */
  .pill { position:relative; display:flex; flex-direction:column; padding:0 6px 5px; border-radius:26px; overflow:hidden; transition: background-color .42s; }
  :host([open]) .pill { background: color-mix(in srgb, var(--card-background-color, #fff) 92%, transparent); }
  /* the handle: a thin band on the top edge, its hit area taller than it looks */
  .grab { position:relative; display:grid; place-items:center; width:128px; height:9px; margin:0 auto; touch-action:none; }
  .grab::after { content:""; position:absolute; left:0; right:0; top:-8px; bottom:-6px; }
  .grab::before { content:""; width:28px; height:3px; margin-top:2px; border-radius:2px; background: color-mix(in srgb, var(--t) 22%, transparent); }
  .sheet { height:0; overflow:hidden; opacity:0; transition: height .42s cubic-bezier(.22,1,.36,1), opacity .3s; }
  :host([open]) .sheet { height: var(--sh); opacity:1; }
  .surface { height: var(--sh); display:flex; flex-direction:column; min-height:0; }
  .head { flex:none; padding:6px 6px 10px; }
  .scroll { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:0 4px 12px; -webkit-mask-image: linear-gradient(transparent, #000 10px, #000 calc(100% - 16px), transparent); mask-image: linear-gradient(transparent, #000 10px, #000 calc(100% - 16px), transparent); }
  h3 { margin:14px 6px 8px; font-size:13px; font-weight:600; color: var(--s); text-transform:uppercase; letter-spacing:.04em; }
  h3:first-child { margin-top:4px; }
  .search { display:flex; align-items:center; gap:8px; height:44px; padding:0 14px; border-radius:22px; background: var(--well); color: var(--s); --mdc-icon-size:20px; }
  .search input { flex:1; min-width:0; font-size:16px; color: var(--t); }
  .search input::placeholder { color: var(--s); }
  .list { display:grid; gap:2px; }
  .row { display:flex; align-items:center; gap:12px; width:100%; min-height:52px; padding:6px 8px; border-radius:16px; font-size:15px; --mdc-icon-size:22px; }
  .row:hover, .row:active { background: var(--well); }
  .row .ic { flex:none; display:grid; place-items:center; width:38px; height:38px; border-radius:50%; background: var(--well); color: var(--s); }
  .row .ic.acc { background: color-mix(in srgb, var(--acc) 14%, transparent); color: var(--acc); }
  .row .lb { flex:1; min-width:0; } .row .lb b { display:block; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .row .lb small { display:block; font-size:13px; color: var(--s); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .row > ha-icon:last-child { flex:none; color: var(--s); --mdc-icon-size:18px; }
  .places { display:grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap:8px; }
  .place { display:flex; flex-direction:column; align-items:flex-start; justify-content:space-between; gap:10px; min-height:84px; padding:12px; border-radius:18px; background: var(--well); font-size:13px; font-weight:500; --mdc-icon-size:24px; min-width:0; }
  .place span { max-width:100%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .place ha-icon { color: var(--s); }
  .place[aria-current=page] { background: color-mix(in srgb, var(--acc) 14%, transparent); } .place[aria-current=page] ha-icon { color: var(--acc); }
  .note { position:relative; padding:12px 40px 12px 14px; border-radius:18px; background: var(--well); margin-bottom:8px; }
  .note b { display:block; font-size:15px; font-weight:600; } .note p { margin:4px 0 0; font-size:14px; line-height:19px; color: var(--t); display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden; }
  .note small { display:block; margin-top:6px; font-size:12px; color: var(--s); }
  .note .x { position:absolute; top:8px; right:8px; display:grid; place-items:center; width:28px; height:28px; border-radius:50%; color: var(--s); --mdc-icon-size:16px; }
  .note .x:active { background: var(--well); }
  .empty { padding:28px 12px; text-align:center; color: var(--s); font-size:15px; } .empty ha-icon { display:block; margin:0 auto 8px; --mdc-icon-size:36px; }
  .link { display:block; margin:6px auto 0; padding:8px 14px; border-radius:14px; font-size:14px; font-weight:600; color: var(--acc); }
  /* the tabs: icons only, evenly spread */
  .tabs { display:flex; height:40px; touch-action:none; }
  .tab { position:relative; flex:1; display:grid; place-items:center; border-radius:20px; color: var(--s); --mdc-icon-size:24px; transition: color .2s, background-color .2s; }
  .tab[aria-current=page], .tab[aria-expanded=true] { color: var(--acc); }
  .tab[aria-expanded=true] { background: color-mix(in srgb, var(--acc) 12%, transparent); }
  .tab:active { transform: scale(.94); }
  .tab .badge { position:absolute; top:1px; left:calc(50% + 6px); min-width:18px; height:18px; padding:0 5px; box-sizing:border-box; border-radius:9px; display:grid; place-items:center;
                font-size:11px; font-weight:700; background: var(--error-color, #ff3b30); color:#fff; }
  /* you, as the last tab */
  .me { width:28px; height:28px; border-radius:50%; display:grid; place-items:center; font-size:11px; font-weight:700; letter-spacing:.02em; background-size:cover; background-position:center;
        background-color: color-mix(in srgb, var(--t) 12%, transparent); color: var(--t); box-shadow: 0 0 0 2px transparent; transition: box-shadow .2s; }
  .tab[aria-expanded=true] .me { box-shadow: 0 0 0 2px var(--acc); }
  @media (prefers-reduced-motion: reduce) { .sheet, .scrim, .pill { transition:none; } }`;
function hscTabbar(root) {
  if (!root) { if (hscBar) { hscBar.el.remove(); hscBar.off(); hscBar = null; } return; }
  if (hscBar && hscBar.root === root && hscBar.el.isConnected) return hscBar.draw();
  if (hscBar) { hscBar.el.remove(); hscBar.off(); }
  const el = document.createElement("hsc-tabbar"), sh = el.attachShadow({ mode: "open" });
  sh.innerHTML = `<style>${HSC_BAR_CSS}</style><div class="scrim" data-act="close"></div>
    <nav class="bar" aria-label="Dashboard"><div class="fabs"><button class="fab glass" data-act="add" aria-label="Add device or service" title="Add device or service"><ha-icon icon="mdi:plus"></ha-icon></button></div>
      <div class="pill glass"><button class="grab" data-act="grab" aria-label="Open panel"></button><div class="sheet"><div class="surface"></div></div><div class="tabs" role="tablist"></div></div></nav>`;
  document.body.appendChild(el);
  const $ = (q) => sh.querySelector(q);
  const H = () => root.hass;
  const host = { get _hass() { return root.hass; }, dispatchEvent: (e) => root.dispatchEvent(e), isConnected: true };
  const go = (path) => { history.pushState(null, "", path); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); };
  const fire = (name) => root.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true }));
  const base = () => (root.route && root.route.prefix) || "/" + location.pathname.split("/")[1];
  const views = () => ((root.lovelace && root.lovelace.config && root.lovelace.config.views) || []);
  const homePath = () => { const v = views().find((x) => !x.subview); return v ? v.path || "0" : ""; };
  const seg = () => location.pathname.split("/")[2] || homePath();
  const headerBtn = (re) => [...(root.shadowRoot ? root.shadowRoot.querySelectorAll(".header ha-icon-button, .header ha-menu-button, .header ha-button") : [])].find((b) => re.test(b.label || b.getAttribute("label") || b.textContent || ""));
  const press = (re) => { const b = headerBtn(re); if (b) b.click(); return !!b; };
  // notifications, kept up to date from Home Assistant
  let notes = {}, unsub = null;
  try { const c = H() && H().connection; if (c && c.subscribeMessage) c.subscribeMessage((ev) => { if (ev.type === "current") notes = { ...ev.notifications }; else if (ev.type === "added" || ev.type === "updated") notes = { ...notes, ...ev.notifications }; else if (ev.type === "removed") { notes = { ...notes }; for (const k of Object.keys(ev.notifications || {})) delete notes[k]; } draw(); }, { type: "persistent_notification/subscribe" }).then((u) => { unsub = u; }).catch(() => {}); } catch (e) {}
  const updates = () => { const h = H(); return h ? Object.values(h.states).filter((s) => s.entity_id.startsWith("update.") && s.state === "on") : []; };
  let open = "", q = "";
  const plain = (m) => String(m || "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`#>]/g, "").trim();
  // what each tab pulls up
  function surface(tab) {
    const h = H(); if (!h) return "";
    if (tab === "home") {
      const here = seg(), vs = views(), area = (v) => { const id = v.path && v.path.startsWith("area-") ? v.path.slice(5) : null; return id && h.areas && h.areas[id]; };
      const place = (path, title, icon) => `<button class="place" data-go="${esc(path)}"${path === here ? ' aria-current="page"' : ""}><ha-icon icon="${esc(icon)}"></ha-icon><span>${esc(title)}</span></button>`;
      const top = vs.filter((v) => !v.subview).map((v, i) => place(v.path || String(i), v.title || "Home", v.icon || "mdi:home-outline")).join("");
      const rooms = vs.filter((v) => v.subview && area(v)).map((v) => place(v.path, v.title || area(v).name, area(v).icon || "mdi:texture-box")).join("");
      return `<div class="scroll"><h3>This dashboard</h3><div class="places">${top}</div>${rooms ? `<h3>Rooms</h3><div class="places">${rooms}</div>` : ""}
        <h3>More</h3><div class="list"><button class="row" data-act="sidebar"><span class="ic"><ha-icon icon="mdi:view-dashboard-outline"></ha-icon></span><span class="lb"><b>Other dashboards</b><small>Energy, map, logbook and the rest</small></span><ha-icon icon="mdi:chevron-right"></ha-icon></button>
        ${headerBtn(/edit dashboard/i) ? `<button class="row" data-act="edit"><span class="ic"><ha-icon icon="mdi:pencil-outline"></ha-icon></span><span class="lb"><b>Edit dashboard</b></span><ha-icon icon="mdi:chevron-right"></ha-icon></button>` : ""}</div></div>`;
    }
    if (tab === "search") return `<div class="head"><label class="search"><ha-icon icon="mdi:magnify"></ha-icon><input type="search" enterkeyhint="search" placeholder="Search or ask anything…" value="${esc(q)}" aria-label="Search or ask anything"></label></div><div class="scroll results"></div>`;
    if (tab === "notes") {
      const ns = Object.values(notes).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))), ups = updates();
      const nh = ns.map((n) => `<div class="note"><b>${esc(n.title || "Notification")}</b>${n.message ? `<p>${esc(plain(n.message))}</p>` : ""}<small>${typeof miAgo === "function" && n.created_at ? esc(miAgo(n.created_at)) : ""}</small>
        <button class="x" data-dismiss="${esc(n.notification_id)}" aria-label="Dismiss"><ha-icon icon="mdi:close"></ha-icon></button></div>`).join("");
      const uh = ups.map((u) => `<button class="row" data-more="${esc(u.entity_id)}"><span class="ic acc"><ha-icon icon="mdi:arrow-up-bold"></ha-icon></span><span class="lb"><b>${esc(u.attributes.friendly_name || u.entity_id)}</b><small>${esc([u.attributes.installed_version, u.attributes.latest_version].filter(Boolean).join(" → "))}</small></span><ha-icon icon="mdi:chevron-right"></ha-icon></button>`).join("");
      if (!ns.length && !ups.length) return `<div class="scroll"><div class="empty"><ha-icon icon="mdi:bell-check-outline"></ha-icon>You're all caught up</div></div>`;
      return `<div class="scroll">${ns.length ? `<h3>Notifications</h3>${nh}${ns.length > 1 ? `<button class="link" data-act="dismiss-all">Dismiss all</button>` : ""}` : ""}${ups.length ? `<h3>Updates</h3><div class="list">${uh}</div>` : ""}</div>`;
    }
    if (tab === "settings") {
      const row = (act, icon, title, sub) => `<button class="row" data-act="${act}"><span class="ic"><ha-icon icon="${icon}"></ha-icon></span><span class="lb"><b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</span><ha-icon icon="mdi:chevron-right"></ha-icon></button>`;
      return `<div class="scroll"><div class="list">${h.user && h.user.is_admin ? row("config", "mdi:cog-outline", "Settings", "Devices, automations, areas, system") : ""}
        ${row("profile", "mdi:account-circle-outline", "Profile", esc((h.user && h.user.name) || ""))}
        ${headerBtn(/assist/i) ? row("assist", "mdi:microphone-outline", "Assist", "Talk to your home") : ""}
        ${row("sidebar", "mdi:menu", "Home Assistant menu", "Every dashboard and app")}</div></div>`;
    }
    return "";
  }
  // search: devices, rooms, and what stands on its own (scenes, scripts, automations…)
  function results() {
    const box = $(".results"); if (!box) return;
    const h = H(), t = q.trim().toLowerCase();
    if (!t) { box.innerHTML = `<div class="empty"><ha-icon icon="mdi:text-search"></ha-icon>Find a device, a room or anything else in your home${headerBtn(/assist/i) ? `<button class="link" data-act="assist">Or ask Assist</button>` : ""}</div>`; return; }
    const hit = (s) => s && s.toLowerCase().includes(t);
    const out = [];
    for (const d of Object.values(h.devices || {})) { const n = d.name_by_user || d.name; if (d.entry_type !== "service" && hit(n) && devEntities(h, d.id).length) out.push(["dev", d.id, n, (d.area_id && h.areas[d.area_id] && h.areas[d.area_id].name) || "Device", "mdi:devices"]); }
    for (const a of Object.values(h.areas || {})) if (hit(a.name)) out.push(["area", a.area_id, a.name, "Room", a.icon || "mdi:texture-box"]);
    for (const s of Object.values(h.states)) { const reg = h.entities[s.entity_id]; if (reg && reg.device_id) continue; const n = s.attributes.friendly_name || s.entity_id; if (hit(n)) out.push(["ent", s.entity_id, n, s.entity_id.split(".")[0].replace(/_/g, " "), s.attributes.icon || "mdi:shape-outline"]); }
    box.innerHTML = (headerBtn(/assist/i) ? `<div class="list"><button class="row" data-act="assist"><span class="ic acc"><ha-icon icon="mdi:creation"></ha-icon></span><span class="lb"><b>Ask “${esc(q.trim())}”</b><small>Assist</small></span></button></div>` : "")
      + (out.length ? `<h3>In your home</h3><div class="list">${out.slice(0, 40).map(([k, id, n, sub, ic]) => `<button class="row" data-hit="${k}:${esc(id)}"><span class="ic"><ha-icon icon="${esc(ic)}"></ha-icon></span><span class="lb"><b>${esc(n)}</b><small>${esc(sub)}</small></span><ha-icon icon="mdi:chevron-right"></ha-icon></button>`).join("")}</div>`
        : `<div class="empty">Nothing called “${esc(q.trim())}”</div>`);
  }
  // your picture from your person, or your initials
  const me = () => {
    const h = H(), u = h && h.user; if (!u) return `<span class="me">?</span>`;
    const p = Object.values(h.states).find((x) => x.entity_id.startsWith("person.") && x.attributes.user_id === u.id), pic = p && p.attributes.entity_picture;
    const ini = (u.name || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
    return pic ? `<span class="me" style="background-image:url('${esc(pic)}')"></span>` : `<span class="me">${esc(ini)}</span>`;
  };
  let drawnOpen = null;
  function draw() {
    const h = H();
    el.toggleAttribute("editing", !!(root.lovelace && root.lovelace.editMode));
    el.toggleAttribute("open", !!open);
    const onHome = seg() === homePath(), n = Object.keys(notes).length + updates().length;
    const tab = (key, icon, label, extra = "") => `<button class="tab" data-tab="${key}" aria-label="${esc(label)}"${key === "home" && !open ? ` aria-current="page"` : ""} aria-expanded="${open === key}">${extra}${icon ? `<ha-icon icon="${icon}"></ha-icon>` : ""}</button>`;
    const tabs = tab("home", onHome ? "mdi:home" : "mdi:home-outline", onHome ? "Browse this dashboard" : "Home") + tab("search", "mdi:magnify", "Search or ask anything")
      + tab("notes", "mdi:bell-outline", `Notifications${n ? `, ${n}` : ""}`, n ? `<span class="badge">${n > 99 ? "99+" : n}</span>` : "") + tab("settings", "", `${(h && h.user && h.user.name) || "You"}: profile and settings`, me());
    if ($(".tabs").innerHTML !== tabs) $(".tabs").innerHTML = tabs;
    $(".grab").setAttribute("aria-label", open ? "Close panel" : "Open panel");
    // the open surface: redrawn when it changes, except search, whose field keeps its focus and only its results move
    if (open !== drawnOpen) { drawnOpen = open; $(".surface").innerHTML = open ? surface(open) : ""; if (open === "search") { results(); setTimeout(() => { const i = $(".search input"); if (i) i.focus(); }, 300); } }
    else if (open && open !== "search") { const html = surface(open); if ($(".surface").dataset.h !== html) { const sc = $(".scroll"), top = sc ? sc.scrollTop : 0; $(".surface").innerHTML = html; const s2 = $(".scroll"); if (s2) s2.scrollTop = top; } $(".surface").dataset.h = html; }
  }
  const setOpen = (v) => { open = v; if (!v) q = ""; draw(); };
  sh.addEventListener("input", (e) => { if (e.target.matches(".search input")) { q = e.target.value; results(); } });
  sh.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act], [data-go], [data-tab], [data-hit], [data-more], [data-dismiss]"); if (!t) return;
    const h = H(), a = t.dataset.act;
    if (t.dataset.tab) {
      const k = t.dataset.tab;
      if (open === k) return setOpen("");
      if (k === "home" && !open && seg() !== homePath()) return go(`${base()}/${homePath()}`);
      return setOpen(k);
    }
    if (a === "grab") return setOpen(open ? "" : "home");
    if (a === "close") return setOpen("");
    if (t.dataset.dismiss) return h.callService("persistent_notification", "dismiss", { notification_id: t.dataset.dismiss });
    if (a === "dismiss-all") return h.callService("persistent_notification", "dismiss_all", {});
    setOpen("");
    if (t.dataset.go) { const path = `${base()}/${t.dataset.go}`; if (location.pathname !== path) go(path); return; }
    if (t.dataset.more) return root.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: t.dataset.more }, bubbles: true, composed: true }));
    if (t.dataset.hit) {
      const [k, id] = [t.dataset.hit.slice(0, t.dataset.hit.indexOf(":")), t.dataset.hit.slice(t.dataset.hit.indexOf(":") + 1)];
      if (k === "dev") { const sts = devEntities(h, id).map((x) => h.states[x]).filter(Boolean).sort((x, y) => DOMAIN_RANK.indexOf(domainOf(x.entity_id)) - DOMAIN_RANK.indexOf(domainOf(y.entity_id))); hscPickFirst(h, id, sts); if (sts[0]) openDeviceDialog(host, id, sts[0].entity_id); return; }
      if (k === "area") { const v = views().find((x) => x.path === `area-${id}`); return go(v ? `${base()}/${v.path}` : `/config/areas/area/${id}`); }
      return root.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true }));
    }
    if (a === "add" && !press(/add to home assistant|^add/i)) go("/config/integrations/dashboard");
    if (a === "assist") press(/assist/i);
    if (a === "edit") { press(/edit dashboard/i); setTimeout(draw, 300); }
    if (a === "sidebar") fire("hass-toggle-menu");
    if (a === "config") go("/config/dashboard");
    if (a === "profile") go("/profile/general");
  });
  sh.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches(".search input")) { const f = sh.querySelector(".results [data-hit]"); if (f) f.click(); } });
  // a swipe up on the tabs pulls up Home's surface, as the handle does
  let gy = null, gx = 0, swallow = false;
  const tabsEl = $(".tabs");
  tabsEl.addEventListener("pointerdown", (e) => { if (!open) { gy = e.clientY; gx = e.clientX; } });
  tabsEl.addEventListener("pointermove", (e) => { if (gy === null) return; const dy = e.clientY - gy, dx = e.clientX - gx; if (dy < -22 && Math.abs(dy) > Math.abs(dx)) { gy = null; swallow = true; setOpen("home"); } });
  const endG = () => { gy = null; };
  tabsEl.addEventListener("pointerup", endG); tabsEl.addEventListener("pointercancel", endG);
  tabsEl.addEventListener("click", (e) => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
  if (typeof hscSheetDrag === "function") hscSheetDrag($(".pill"), [$(".grab")], (how, ms) => setTimeout(() => { $(".pill").style.transform = ""; $(".pill").style.transition = ""; $(".pill").style.willChange = ""; setOpen(""); }, ms || 0));
  const onKey = (e) => { if (open && e.key === "Escape") setOpen(""); };
  const onLoc = () => { open = ""; setTimeout(draw, 0); };
  window.addEventListener("location-changed", onLoc); window.addEventListener("popstate", onLoc); document.addEventListener("keydown", onKey);
  const tick = setInterval(draw, 1000);  // edit mode, the views and the counts can change under us
  hscBar = { root, el, draw, off: () => { clearInterval(tick); if (unsub) try { unsub(); } catch (e) {} window.removeEventListener("location-changed", onLoc); window.removeEventListener("popstate", onLoc); document.removeEventListener("keydown", onKey); } };
  draw();
}

const HSC_UPD = { started: false, url: "", latest: "", dismissed: "" };
const hscNewer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
async function hscUpdCheck(hass) {
  try {
    const res = await hass.callWS({ type: "lovelace/resources" });
    const r = (res || []).find((x) => /home-summaries(\.js)?(\?|$)/.test(x.url.split("#")[0]) || /home-summaries/.test(x.url));
    if (!r) return;
    if (r.url !== HSC_UPD.url) {
      HSC_UPD.url = r.url;
      const head = (await (await fetch(r.url, { cache: "no-store" })).text()).slice(0, 200);
      const m = head.match(/Home Summaries (\d+\.\d+\.\d+)/);
      HSC_UPD.latest = m ? m[1] : "";
    }
    hscUpdPill();
  } catch (e) { /* offline or not allowed: say nothing */ }
}
function hscUpdStart(hass) {
  if (HSC_UPD.started || !hass || !hass.callWS) return;
  HSC_UPD.started = true;
  const run = () => hscUpdCheck(window.__hscHass || hass);
  setTimeout(run, 4000);
  setInterval(run, 10 * 60 * 1000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") run(); });
}
function hscUpdPill() {
  const old = document.getElementById("hsc-update");
  const show = HSC_UPD.latest && hscNewer(HSC_UPD.latest, HSC_VERSION) && HSC_UPD.dismissed !== HSC_UPD.latest;
  if (!show) { if (old) old.remove(); return; }
  if (old) return;
  const el = document.createElement("div"); el.id = "hsc-update";
  const sh = el.attachShadow({ mode: "open" });
  sh.innerHTML = `<style>
      :host { position:fixed; top:calc(12px + env(safe-area-inset-top, 0px)); left:50%; transform:translateX(-50%); z-index:9; font-family: var(--ha-font-family-body, Roboto, sans-serif); }
      .p { display:flex; align-items:center; gap:4px; padding:6px 6px 6px 16px; border-radius:999px; background: var(--primary-text-color, #212121); color: var(--card-background-color, #fff);
           box-shadow:0 8px 24px rgba(0,0,0,.25); font-size:13px; line-height:18px; white-space:nowrap; animation: in .3s cubic-bezier(.2,.8,.2,1); }
      @keyframes in { from { transform: translateY(-16px); opacity:0 } }
      @media (prefers-reduced-motion: reduce) { .p { animation:none } }
      button { all:unset; cursor:pointer; padding:6px 12px; border-radius:999px; font-weight:600; }
      button.go { background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); margin-left:8px; }
      button.x { padding:6px 8px; opacity:.7; }
      button:focus-visible { outline:2px solid currentColor; outline-offset:2px; }
    </style>
    <div class="p" role="status"><span></span><button class="go">Reload</button><button class="x" aria-label="Not now" title="Not now">&#x2715;</button></div>`;
  sh.querySelector("span").textContent = `Home Summaries ${HSC_UPD.latest} is out (this page runs ${HSC_VERSION})`;
  sh.querySelector(".go").addEventListener("click", () => location.reload());
  sh.querySelector(".x").addEventListener("click", () => { HSC_UPD.dismissed = HSC_UPD.latest; el.remove(); });
  document.body.appendChild(el);
}

// Touch and scroll: while a finger is on the page or it scrolls, a grid of cards holds its redraws (replacing the card under
// a finger cancels the swipe on a phone) and catches up a moment after
let HSC_QUIET = 0;
for (const ev of ["touchstart", "touchmove", "scroll", "wheel"]) window.addEventListener(ev, () => { HSC_QUIET = Date.now() + 700; }, { passive: true, capture: true });
window.addEventListener("touchend", () => { HSC_QUIET = Date.now() + 400; }, { passive: true, capture: true });
// true when the card should wait; it is called again once the page is still
function hscHold(card) {
  if (Date.now() >= HSC_QUIET || !card.shadowRoot) return false;
  clearTimeout(card._hscLater);
  card._hscLater = setTimeout(() => { if (card._hass) card.hass = card._hass; }, HSC_QUIET - Date.now() + 50);
  return true;
}

// A bottom sheet on a phone: a handle at the top, and dragging it (or the header) down far or fast enough dismisses the
// sheet; a short drag springs back. Buttons in the header keep their taps.
const HSC_GRAB_CSS = `
  .hsc-grab { display:none; position:absolute; top:0; left:50%; transform:translateX(-50%); width:72px; height:22px; z-index:2; touch-action:none; cursor:grab; }
  .hsc-grab::before { content:""; position:absolute; top:8px; left:18px; width:36px; height:4px; border-radius:2px; background: var(--secondary-text-color, #727272); opacity:.45; }
  @media (max-width:600px) { .hsc-grab { display:block; } .hsc-dragzone { touch-action:none; } }`;
function hscSheetDrag(sheet, handles, close, scrollers = []) {
  // A bottom sheet on a phone follows the finger 1:1 (drawn once a frame), resists being pulled up, dims the page less as it
  // goes down, and on release either settles back or leaves at the speed it was thrown. While it moves, the sheet's content
  // holds still (sheet.dataset.drag: the sheet's own redraws wait for "hsc-drag-end").
  const phone = () => matchMedia("(max-width:600px)").matches;
  const ov = sheet.parentElement;
  let y0 = null, dy = 0, raf = 0, samples = [];
  const paint = () => { raf = 0;
    const y = dy < 0 ? -Math.min(24, Math.sqrt(-dy) * 2.4) : dy;  // upwards: a little give, then no more
    sheet.style.transform = `translate3d(0, ${y}px, 0)`;
    if (ov) ov.style.setProperty("--dim", String(Math.max(0, 1 - Math.max(0, y) / (sheet.offsetHeight || 600))));
  };
  const set = (v) => { dy = v; const t = performance.now(); samples.push([t, v]); while (samples.length > 2 && t - samples[0][0] > 90) samples.shift(); if (!raf) raf = requestAnimationFrame(paint); };
  const start = () => {
    samples = []; sheet.dataset.drag = "1"; sheet.style.transition = "none"; sheet.style.willChange = "transform";
    sheet.getAnimations && sheet.getAnimations().forEach((a) => a.finish());  // an opening still running hands over to the finger
  };
  const finish = () => {
    if (raf) { cancelAnimationFrame(raf); raf = 0; paint(); }
    const [a, z] = [samples[0], samples[samples.length - 1]];
    const v = a && z && z[0] > a[0] ? (z[1] - a[1]) / (z[0] - a[0]) : 0;  // px per ms, the last tenth of a second
    const h = sheet.offsetHeight || 600;
    delete sheet.dataset.drag; samples = [];
    if (dy > h * 0.33 || (dy > 24 && v > 0.45)) {
      const ms = Math.round(Math.max(140, Math.min(280, (h - dy) / Math.max(v, 1.4))));
      sheet.style.transition = `transform ${ms}ms cubic-bezier(.2,.8,.3,1)`;
      sheet.style.transform = "translate3d(0, 100%, 0)";
      close("drag", ms);
    } else {
      sheet.style.transition = "transform .42s cubic-bezier(.32,.72,0,1)";  // back into place, unhurried, no bounce
      sheet.style.transform = "";
      if (ov) ov.style.removeProperty("--dim");
      setTimeout(() => { if (!sheet.dataset.drag) { sheet.style.willChange = ""; sheet.style.transition = ""; } }, 440);
    }
    sheet.dispatchEvent(new Event("hsc-drag-end"));
  };
  let armed = false;
  const down = (e) => {
    if (!phone() || e.button > 0 || (e.target.closest && e.target.closest("button, input, select, a"))) return;
    y0 = e.clientY; armed = false;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
  };
  const move = (e) => {
    if (y0 === null) return;
    if (!armed) { if (Math.abs(e.clientY - y0) < 6) return; armed = true; y0 = e.clientY; start(); }  // a tap stays a tap
    set(e.clientY - y0);
  };
  const up = () => { if (y0 === null) return; y0 = null; if (armed) { armed = false; finish(); } };
  for (const hd of handles) {
    if (!hd) continue;
    hd.classList.add("hsc-dragzone");
    hd.addEventListener("pointerdown", down); hd.addEventListener("pointermove", move);
    hd.addEventListener("pointerup", up); hd.addEventListener("pointercancel", up);
  }
  // the content too: pulling down while it is scrolled to the top drags the sheet instead of scrolling. The very first
  // move down at the top is taken, before the browser starts its own scroll or bounce (it would not let go of it later).
  for (const sc of scrollers) {
    if (!sc) continue;
    let sy = null, sx = 0, pulling = false, riding = false;
    sc.addEventListener("touchstart", (e) => {
      const t = e.target;
      sy = phone() && e.touches.length === 1 && !(t.closest && t.closest("input, select, textarea, .mi-graph, .mi-pop, .es-menu, .cx-range")) ? e.touches[0].clientY : null;
      sx = e.touches[0].clientX; pulling = riding = false;
    }, { passive: true });
    sc.addEventListener("touchmove", (e) => {
      if (sy === null) return;
      const y = e.touches[0].clientY, x = e.touches[0].clientX;
      if (!pulling) {
        if (riding) {  // scrolling the content back up with this same finger: once it reaches its top, the sheet follows on
          if (sc.scrollTop <= 0 && y > sy) { pulling = true; sy = y; start(); } else { sy = Math.min(sy, y); return; }
        } else {
          const ddy = y - sy, ddx = x - sx;
          if (Math.hypot(ddx, ddy) < 8) return;  // not yet clear which way
          // sideways (a swipe between features) or upwards: this gesture is not ours
          if (ddy <= 0 || Math.abs(ddx) * 1.2 > ddy) { sy = null; return; }
          if (sc.scrollTop > 0) { riding = true; sy = y; return; }
          pulling = true; sy = y; start();
        }
      }
      if (e.cancelable) e.preventDefault();
      set(y - sy);
    }, { passive: false });
    const end = () => { if (pulling) { pulling = false; finish(); } sy = null; riding = false; };
    sc.addEventListener("touchend", end); sc.addEventListener("touchcancel", end);
  }
}
// A sheet's way out, shared: on a phone down off the screen (or, pulled down, just the dim fading), on a wide screen a short
// drop and fade toward where it came from. The dim fades with it. done() once it is gone.
function hscSheetOut(mi, sheet, how, done, ms) {
  if (!sheet.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
  const dragged = how === "drag", phone = matchMedia("(max-width:600px)").matches;
  mi.classList.remove("in"); mi.style.pointerEvents = "none"; sheet.style.animation = "none";
  const D = dragged ? (ms || 220) : phone ? 300 : 200;
  const from = getComputedStyle(mi).backgroundColor;
  mi.animate(phone ? [{ backgroundColor: from }, { backgroundColor: "rgba(0,0,0,0)" }]
    : [{ backgroundColor: from, backdropFilter: "blur(4px)" }, { backgroundColor: "rgba(0,0,0,0)", backdropFilter: "blur(0px)" }],
    { duration: D, easing: "ease-out", fill: "forwards" });
  if (!dragged) {
    const lift = parseFloat(getComputedStyle(sheet).getPropertyValue("--lift")) || 28;
    sheet.style.willChange = "transform";
    sheet.animate(phone ? [{ transform: getComputedStyle(sheet).transform === "none" ? "translate3d(0,0,0)" : getComputedStyle(sheet).transform }, { transform: "translate3d(0, 100%, 0)" }]
      : [{ transform: "none", opacity: 1 }, { transform: `translateY(${lift < 0 ? -16 : 16}px)`, opacity: 0 }],
      { duration: D, easing: phone ? "cubic-bezier(.32,.72,0,1)" : "cubic-bezier(.4,0,1,1)", fill: "forwards" });
  }
  setTimeout(done, D);
}
// Bring an element's children in line with another's without rebuilding what didn't change, so icons, drawings and
// graphs don't flash when one value updates
function hscMorph(from, to) {
  const a = [...from.childNodes], b = [...to.childNodes];
  b.forEach((nw, i) => {
    const old = a[i];
    if (!old) return from.appendChild(nw);
    if (old.nodeType !== nw.nodeType || old.nodeName !== nw.nodeName) return from.replaceChild(nw, old);
    if (old.nodeType !== 1) { if (old.nodeValue !== nw.nodeValue) old.nodeValue = nw.nodeValue; return; }
    for (const at of [...old.attributes]) if (!nw.hasAttribute(at.name)) old.removeAttribute(at.name);
    for (const at of [...nw.attributes]) if (old.getAttribute(at.name) !== at.value) old.setAttribute(at.name, at.value);
    if (!old.localName.includes("-")) hscMorph(old, nw);  // a custom element (ha-icon…) draws its own insides
    if ((old.nodeName === "INPUT" || old.nodeName === "SELECT") && old !== (old.getRootNode().activeElement) && old.value !== nw.value) old.value = nw.value;
  });
  for (let i = b.length; i < a.length; i++) a[i].remove();
}

// ---- src/10-home-summary-card.js
const BASE_CSS = `
  :host { display:block; height:100%; font-family: ${HSC_FONT}; }
  ha-card { height:100%; box-sizing:border-box; border-radius:28px; overflow:hidden; }
  .chip { width:28px; height:40px; flex:none; display:flex; align-items:center; justify-content:center; background:none; --mdc-icon-size:24px; }
  .lab { font-size:14px; font-weight:500; line-height:18px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .val { font-size:16px; line-height:20px; margin-top:4px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .txt2 { display:flex; flex-direction:column; min-width:0; }
${D01_CSS}`;

class HomeSummaryCard extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._sig = null; if (this._config.navigation_base) HSC_NAV = this._config.navigation_base; }
  static getStubConfig() { return { title: "Home" }; }
  disconnectedCallback() { hscHeader(this, false); }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  set hass(hass) {
    window.__hscHass = hass; hscUpdStart(hass);
    if (this._config.hide_header) hscHeader(this, true);
    this._hass = hass;
    const m = this._model(hass);
    const sig = JSON.stringify(m);
    if (sig === this._sig) return;
    this._sig = sig;
    this._render(m);
  }
  _model(hass) {
    if (this._config.area) return this._areaModel(hass);
    const { home } = tally(hass);
    const c = this._config;
    // Climate: temperature and humidity, as an area card shows them, averaged over the areas' own sensors: 20.1° · 48%
    const avgOf = (key) => { const v = [...new Set(Object.values(hass.areas || {}).map((a) => a[key]).filter(Boolean))].map((id) => num(hass, id)).filter((x) => x !== null);
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const climate = climText(avgOf("temperature_entity_id"), avgOf("humidity_entity_id"));
    const sec = [];
    if (home.open) sec.push(`${home.open} open`);
    if (home.unlocked) sec.push(`${home.unlocked} unlocked`);
    const updates = Object.values(hass.states).filter((s) => domainOf(s.entity_id) === "update" && s.state === "on").length;
    const maint = [];
    if (home.problem) maint.push(`${home.problem} problem${home.problem > 1 ? "s" : ""}`);
    if (updates) maint.push(`${updates} update${updates > 1 ? "s" : ""}`);
    let energy = null;
    if (Array.isArray(c.energy_entities) && c.energy_entities.length) {
      const w = c.energy_entities.map((id) => num(hass, id)).filter((v) => v !== null).reduce((a, b) => a + b, 0);
      energy = w >= 1000 ? `${fmt(w / 1000, 2)} kW now` : `${Math.round(w)} W now`;
    }
    const h = new Date().getHours();
    const greet = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    const { homeIds } = tally(hass);
    const tempIds = [...new Set(Object.values(hass.areas || {}).map((a) => a.temperature_entity_id).filter(Boolean))];
    const updIds = Object.values(hass.states).filter((s) => domainOf(s.entity_id) === "update" && s.state === "on").map((s) => s.entity_id);
    const items = [
      { k: "lights", icon: ICON.lights, label: "Lights", value: home.lights ? `${home.lights} on` : "All off", ids: homeIds.lights || [], title: "Lights on" },
      { k: "climate", icon: ICON.climate, label: "Climate", value: climate + (home.heating ? ` · ${home.heating} heating` : ""), ids: [...(homeIds.heating || []), ...(homeIds.cooling || []), ...tempIds], title: "Climate" },
      { k: "security", icon: sec.length ? ICON.securityAlert : ICON.security, label: "Security", value: sec.length ? sec.join(", ") : "All secure", ids: [...(homeIds.open || []), ...(homeIds.unlocked || [])], title: "Security" },
      { k: "media", icon: ICON.media, label: "Media players", value: home.media ? `${home.media} playing` : "Nothing playing", ids: homeIds.media || [], title: "Playing" },
      { k: "maintenance", icon: ICON.maintenance, label: "Maintenance", value: maint.length ? maint.join(", ") : "All good", ids: [...(homeIds.problem || []), ...updIds], title: "Maintenance" },
    ];
    if (energy) items.push({ k: "energy", icon: ICON.energy, label: "Energy", value: energy, ids: c.energy_entities, title: "Energy" });
    return { greet, title: c.title || hass.config.location_name || "Home", items, showHeader: c.show_header !== false, scope: "Whole home", rows2: c.mobile_rows === 2 };
  }
  _areaModel(hass) {
    const c = this._config;
    const area = (hass.areas && hass.areas[c.area]) || {};
    const tl = tally(hass);
    const n = tl.areas[c.area] || {}, ids = tl.areaIds[c.area] || {};
    const tId = c.temperature_entity || area.temperature_entity_id, hId = c.humidity_entity || area.humidity_entity_id;
    const t = num(hass, tId), hu = num(hass, hId);
    const clim = climText(t, hu);
    const sec = [];
    if (n.open) sec.push(`${n.open} open`);
    if (n.unlocked) sec.push(`${n.unlocked} unlocked`);
    const powerIds = Object.values(hass.states).filter((s) => domainOf(s.entity_id) === "sensor" && s.attributes.device_class === "power"
      && s.attributes.unit_of_measurement === "W" && entityArea(hass, s.entity_id) === c.area
      && !(hass.entities[s.entity_id] && (hass.entities[s.entity_id].hidden || hass.entities[s.entity_id].entity_category))).map((s) => s.entity_id);
    const w = powerIds.map((id) => num(hass, id)).filter((v) => v !== null).reduce((a, b) => a + b, 0);
    const floor = area.floor_id && hass.floors && hass.floors[area.floor_id] ? hass.floors[area.floor_id].name : "Area";
    // only what the room has: lights if it has lights, security if it has locks, doors or covers, media if it has players, maintenance when something is wrong
    const here = Object.keys(hass.states).filter((id) => entityArea(hass, id) === c.area && !(hass.entities[id] && (hass.entities[id].hidden || hass.entities[id].entity_category)));
    const has = (d, classes) => here.some((id) => domainOf(id) === d && (!classes || classes.includes(hass.states[id].attributes.device_class)));
    const show = { lights: has("light"), climate: true, security: has("lock") || has("cover") || has("binary_sensor", ["door", "window", "opening", "garage_door", "lock"]),
      media: has("media_player"), maintenance: !!n.problem };
    const items = [
      { k: "lights", icon: ICON.lights, label: "Lights", value: n.lights ? `${n.lights} on` : "All off", ids: ids.lights || [], title: "Lights on" },
      { k: "climate", icon: ICON.climate, label: "Climate", value: clim + (n.heating ? ` · heating` : ""), ids: [...(ids.heating || []), ...(ids.cooling || []), tId, hId].filter(Boolean), title: "Climate" },
      { k: "security", icon: sec.length ? ICON.securityAlert : ICON.security, label: "Security", value: sec.length ? sec.join(", ") : "All secure", ids: [...(ids.open || []), ...(ids.unlocked || [])], title: "Security" },
      { k: "media", icon: ICON.media, label: "Media players", value: n.media ? `${n.media} playing` : "Nothing playing", ids: ids.media || [], title: "Playing" },
      { k: "maintenance", icon: ICON.maintenance, label: "Maintenance", value: n.problem ? `${n.problem} problem${n.problem > 1 ? "s" : ""}` : "All good", ids: ids.problem || [], title: "Maintenance" },
    ];
    const shown = items.filter((i) => show[i.k]);
    if (powerIds.length) shown.push({ k: "energy", icon: ICON.energy, label: "Energy", value: w >= 1000 ? `${fmt(w / 1000, 2)} kW now` : `${Math.round(w)} W now`, ids: powerIds, title: "Power" });
    return { greet: floor, back: c.back !== false, title: c.title || area.name || c.area, items: shown, showHeader: c.show_header !== false, scope: area.name || c.area, rows2: c.mobile_rows === 2 };
  }
  _render(m) {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>${BASE_CSS}
        :host { height:auto; container-type:inline-size; }
        @container (max-width: 599px) {
          ha-card.rows2 { display:grid; grid-auto-flow:column; grid-template-rows:repeat(2, auto); grid-auto-columns: calc((100% - 20px) / 2.25);
                          gap:4px 8px; overflow-x:auto; overflow-y:hidden; scroll-snap-type:x mandatory; scroll-padding-left:12px;
                          scrollbar-width:none; overscroll-behavior-x:contain; padding:10px 0 10px 12px; }
          ha-card.rows2::-webkit-scrollbar { display:none; }
          ha-card.rows2 .item { margin:0; scroll-snap-align:start; }
        }
        ${HSC_GLASS_CSS}
        .hact { display:flex; align-items:center; gap:8px; margin-bottom:0; }
        .hdr { padding: 4px 4px 16px; display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:end; gap:12px; position:relative; }
        /* Edit home (Edit room on a room's page): on the heading's line, scrolling with it */
        /* the same glass as the view button, 44 tall, with its label */
        .emenu { position:absolute; right:4px; top:calc(100% - 8px); z-index:5; display:grid; min-width:250px; padding:6px; border-radius:24px;
                 background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #fff)) 84%, transparent); -webkit-backdrop-filter: blur(30px) saturate(180%); backdrop-filter: blur(30px) saturate(180%);
                 box-shadow: 0 18px 50px rgba(0,0,0,.22), inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color, #000) 8%, transparent); animation: hsc-pop .24s cubic-bezier(.32,.72,0,1); transform-origin: top right; }
        .emenu button { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:12px; height:44px; padding:0 12px; border-radius:16px; font-size:16px; color: var(--primary-text-color); --mdc-icon-size:20px; }
        .emenu button ha-icon { color: var(--secondary-text-color); }
        .emenu button:hover, .emenu button:focus-visible { background: rgba(var(--rgb-primary-text-color, 0,0,0), 0.06); }
        .emenu hr { border:0; height:1px; margin:4px 10px; background: var(--divider-color, rgba(0,0,0,.12)); }
        @keyframes epop { from { opacity:0; transform: scale(.94); } }
        .greet { font-size:16px; color: var(--secondary-text-color); }
        /* the home switcher, left of the greeting and the title: one home for now, more to come */
        .hl { display:flex; align-items:center; gap:12px; min-width:0; } .ht { min-width:0; }
        .hl .hsc-vmenu { left:0; right:auto; transform-origin: top left; }
        .hl .hsc-vmenu .soon { cursor:default; height:auto; min-height:52px; padding-top:6px; padding-bottom:6px; color: var(--primary-text-color); } .hl .hsc-vmenu .soon:hover { background:none; }
        .hl .hsc-vmenu small { display:block; font-size:13px; line-height:16px; color: var(--secondary-text-color); }
        .title { font-size:clamp(28px, 6cqi, 40px); font-weight:700; letter-spacing:-1px; line-height:1.1; color: var(--primary-text-color); }
        /* an area page goes back to its floor */
        .back { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:6px; margin:-6px 0 8px -6px; padding:6px 10px 6px 6px;
                border-radius:999px; font-size:14px; color: var(--secondary-text-color); --mdc-icon-size:20px; }
        .back:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), 0.05); }
        .back:focus-visible { outline:2px solid var(--primary-color); }
        ha-card { height:auto; padding:16px; display:flex; flex-wrap:wrap; gap:4px 24px; }
        .item { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; padding:6px 12px 6px 10px; margin:0 -8px; border-radius:16px; min-width:0; }
        .item:hover, .item:focus-visible { background: rgba(var(--rgb-primary-text-color, 0,0,0), 0.05); }
        .wrap { position:relative; }
        .fade { position:absolute; top:0; right:0; bottom:0; width:56px; pointer-events:none; border-radius:0 28px 28px 0; opacity:0; transition: opacity .2s ease;
                background: linear-gradient(to right, transparent, var(--ha-card-background, var(--card-background-color, #fff)) 85%); }
        .wrap.more .fade { opacity:1; } .wrap.more.end .fade { opacity:0; }
      </style>
      ${m.showHeader ? `<div class="hdr"><div class="hl">${m.back ? "" : this._homeSel(m.title)}<div class="ht">${m.back ? `<button class="back"><ha-icon icon="mdi:arrow-left"></ha-icon>${esc(m.greet)}</button>` : `<div class="greet">${esc(m.greet)}</div>`}<div class="title">${esc(m.title)}</div></div></div><div class="hact">${hscViewMenu(this._config.area ? "area" : "home")}${this._editBtn()}</div></div>` : ""}
      <div class="wrap"><ha-card class="${m.rows2 ? "rows2" : ""}">
        ${m.items.map((i, n) => `
          <button class="item" data-i="${n}">
            <div class="chip" style="color:${COLOR[i.k]}"><ha-icon icon="${i.icon}"></ha-icon></div>
            <div class="txt2"><div class="lab">${esc(i.label)}</div><div class="val">${esc(i.value)}</div></div>
          </button>`).join("")}
      </ha-card><div class="fade"></div></div>`;
    // Fade on the right edge while the two-row strip has more to scroll to
    const wrap = this.shadowRoot.querySelector(".wrap"), sc = wrap.querySelector("ha-card");
    const fit = () => { wrap.classList.toggle("more", sc.scrollWidth > sc.clientWidth + 2); wrap.classList.toggle("end", sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 2); };
    sc.addEventListener("scroll", fit, { passive: true });
    if (this._fro) this._fro.disconnect();
    this._fro = new ResizeObserver(fit); this._fro.observe(sc);
    requestAnimationFrame(fit);
    this._editWire();
    hscLayoutWire(this.shadowRoot);
    hscOnLayout(this, () => (this._config.area ? "area" : "home"), () => { this._sig = null; if (this._hass) this.hass = this._hass; });
    const back = this.shadowRoot.querySelector(".back");
    if (back) back.addEventListener("click", () => {
      const to = this._config.back_path;
      if (!to) return history.back();
      history.pushState(null, "", to); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    });
    this.shadowRoot.querySelectorAll("button.item").forEach((b) => b.addEventListener("click", () => {
      const i = m.items[+b.dataset.i];
      openKindDialog(this, i.k, this._config.area || null, i.ids, b);
    }));
  }
  // Edit home: the home itself (rooms, name and place, people, zones, devices) and this dashboard; on a room's page, the room
  _editItems() {
    const a = this._config.area;
    const dash = !!(hscHuiRoot(this) && [...(hscHuiRoot(this).shadowRoot || document).querySelectorAll(".header ha-icon-button")].some((b) => /edit dashboard/i.test(b.label || b.getAttribute("label") || "")));
    return [dash && ["dash", "mdi:view-dashboard-edit-outline", "Edit this dashboard"], dash && ["-"],
      ...(a ? [["/config/areas/area/" + a, "mdi:texture-box", "Room settings"], ["/config/areas/dashboard", "mdi:floor-plan", "Rooms and floors"]]
        : [["/config/areas/dashboard", "mdi:floor-plan", "Rooms and floors"], ["/config/general", "mdi:home-edit-outline", "Name, location and units"],
           ["/config/person", "mdi:account-multiple-outline", "People"], ["/config/zone", "mdi:map-marker-radius-outline", "Zones"], ["/config/devices/dashboard", "mdi:devices", "Devices"]])].filter(Boolean);
  }
  _editBtn() {
    const h = this._hass;
    if (!h || !h.user || !h.user.is_admin || this._config.edit_button === false) return "";
    const label = this._config.area ? "Edit room" : "Edit home";
    return `<button class="edit hsc-gl" aria-haspopup="menu" aria-expanded="${!!this._editOpen}" aria-label="${label}" title="${label}"><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
      ${this._editOpen ? `<div class="emenu" role="menu">${this._editItems().map(([k, i, l]) => k === "-" ? "<hr>" : `<button role="menuitem" data-edit="${esc(k)}"><ha-icon icon="${i}"></ha-icon>${esc(l)}</button>`).join("")}</div>` : ""}`;
  }
  // Homes: this one, ticked, and a way to add another (not there yet)
  _homeSel(name) {
    return `<div class="hsc-vm"><button class="hsc-gl" data-vm-open aria-haspopup="menu" aria-expanded="false" aria-label="Switch home" title="Switch home"><ha-icon icon="mdi:home-outline"></ha-icon></button>
      <div class="hsc-vmenu" role="menu" hidden><p>Homes</p>
        <button role="menuitemradio" aria-checked="true" data-vm-close><ha-icon class="ck" icon="mdi:check"></ha-icon><span>${esc(name)}</span><ha-icon icon="mdi:home-outline"></ha-icon></button>
        <hr><button role="menuitem" class="soon" aria-disabled="true"><ha-icon class="ck" icon="mdi:check"></ha-icon><span>Add a home<small>Not available yet</small></span><ha-icon icon="mdi:plus"></ha-icon></button></div></div>`;
  }
  _editWire() {
    const b = this.shadowRoot.querySelector(".edit"); if (!b) return;
    const redraw = () => { this._sig = null; if (this._hass) this.hass = this._hass; };
    b.addEventListener("click", (e) => { e.stopPropagation(); this._editOpen = !this._editOpen; redraw(); });
    this.shadowRoot.querySelectorAll("[data-edit]").forEach((x) => x.addEventListener("click", () => {
      this._editOpen = false; redraw();
      const k = x.dataset.edit;
      if (k === "dash") { const r = hscHuiRoot(this), eb = r && [...r.shadowRoot.querySelectorAll(".header ha-icon-button")].find((y) => /edit dashboard/i.test(y.label || y.getAttribute("label") || "")); if (eb) eb.click(); return; }
      history.pushState(null, "", k); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    }));
    if (!this._editOut) { this._editOut = (e) => { if (this._editOpen && !e.composedPath().includes(this)) { this._editOpen = false; redraw(); } }; document.addEventListener("click", this._editOut, true); }
  }
}

// What you would notice standing in a room where nothing is going on:
// is it dark, is anything moving, is it shut, and for how long has it been like that.
function ago(ts) {
  const m = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 60000));
  if (m < 1) return "a moment";
  if (m < 60) return `${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "a day" : `${d} days`;
}
function roomAtRest(hass, areaId) {
  const lights = [], motion = [], openings = [], all = [];
  for (const st of Object.values(hass.states)) {
    const reg = hass.entities[st.entity_id];
    if (!reg || reg.hidden || reg.entity_category) continue;
    if (entityArea(hass, st.entity_id) !== areaId) continue;
    if (["unavailable", "unknown"].includes(st.state)) continue;
    all.push(st);
    const d = domainOf(st.entity_id), dc = st.attributes.device_class;
    if (d === "light") lights.push(st);
    if (d === "binary_sensor" && ["motion", "occupancy", "presence"].includes(dc)) motion.push(st);
    if ((d === "binary_sensor" && ["door", "window", "garage_door", "opening"].includes(dc))) openings.push(st);
  }
  const latest = (list) => list.reduce((a, s) => (!a || s.last_changed > a ? s.last_changed : a), null);
  if (lights.length) {
    const sub = motion.length ? `No movement for ${ago(latest(motion))}` : `Lights off for ${ago(latest(lights))}`;
    return { big: "Dark", sub };
  }
  if (motion.length) return { big: "Still", sub: `No movement for ${ago(latest(motion))}` };
  if (openings.length) return { big: "Closed", sub: `Shut for ${ago(latest(openings))}` };
  if (all.length) return { big: "Calm", sub: `Nothing changed for ${ago(latest(all))}` };
  return { big: "Empty", sub: "No devices here yet" };
}

// Generated room illustrations for area cards (flat style, 240x96 banner). No external files.
const R = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const C = (cx, cy, r, f) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"/>`;
const P = (d, f, extra = "") => `<path d="${d}" fill="${f}" ${extra}/>`;
const room = (wall, floor, body, floorY = 74) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 96" preserveAspectRatio="xMidYMid slice">${R(0, 0, 240, 96, wall)}${R(0, floorY, 240, 96 - floorY, floor)}${body}</svg>`;
const plant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${P("M0 -6 C-10 -16 -12 -28 -4 -34 C-2 -24 2 -16 0 -6Z", "#6e9f6a")}${P("M0 -6 C8 -14 14 -26 8 -32 C4 -24 0 -16 0 -6Z", "#87b780")}${P("M-7 -6 h14 l-2 12 h-10Z", "#c98a5e")}</g>`;
const frame = (x, y, w, h, a, b) => R(x - 2, y - 2, w + 4, h + 4, "#ffffff") + R(x, y, w, h, a) + P(`M${x} ${y + h} L${x + w * 0.4} ${y + h * 0.45} L${x + w * 0.65} ${y + h * 0.75} L${x + w * 0.8} ${y + h * 0.55} L${x + w} ${y + h}Z`, b);
const lamp = (x, y, h, shade) => R(x - 1, y - h, 2, h, "#7a6a5a") + P(`M${x - 9} ${y - h} h18 l-4 -12 h-10Z`, shade) + R(x - 6, y - 2, 12, 3, "#7a6a5a", 1.5);

const ROOM_ART = {
  living_room: room("#efe4d6", "#d9c3a8",
    frame(40, 18, 34, 24, "#a9c6d9", "#7fa58a") + lamp(200, 74, 34, "#f2c46b") +
    R(88, 48, 86, 22, "#7d95a8", 8) + R(84, 40, 94, 16, "#93aabb", 8) + R(84, 52, 14, 18, "#6d8597", 6) + R(164, 52, 14, 18, "#6d8597", 6) +
    R(100, 44, 18, 10, "#e9c98f", 3) + R(144, 44, 16, 10, "#d99a83", 3) + R(92, 70, 4, 6, "#5c4a3c") + R(166, 70, 4, 6, "#5c4a3c") + plant(26, 74, 1.1)),
  kitchen: room("#e7eee9", "#c9b9a5",
    R(20, 14, 200, 22, "#ffffff", 3) + [0, 1, 2, 3, 4].map((i) => R(24 + i * 39, 17, 36, 16, "#dfe6e2", 2) + R(40 + i * 39, 30, 4, 1.5, "#8a9a92")).join("") +
    R(20, 50, 200, 26, "#9db7a6", 3) + R(18, 46, 204, 6, "#f4f1ea", 2) + [0, 1, 2, 3].map((i) => R(30 + i * 48, 60, 14, 2, "#e8efe9", 1)).join("") +
    R(118, 38, 22, 8, "#55606a", 3) + R(122, 34, 14, 5, "#6c7883", 2) + P("M60 46 q6 -14 12 0Z", "#d98b6b") + C(66, 40, 2, "#f2c46b") + plant(196, 46, 0.7)),
  office: room("#e4e8f0", "#b9a894",
    frame(26, 16, 30, 22, "#c8d4e8", "#8fa3c9") + R(70, 50, 120, 5, "#8a6e55", 2) + R(76, 55, 4, 20, "#7a604a") + R(180, 55, 4, 20, "#7a604a") +
    R(108, 22, 48, 28, "#3d4654", 3) + R(111, 25, 42, 22, "#7fb2e0", 1) + R(128, 50, 8, 2, "#3d4654") + R(150, 44, 14, 6, "#e8d5b5", 1) +
    R(196, 40, 22, 30, "#4f5d75", 6) + R(204, 70, 6, 6, "#3a4558") + lamp(84, 50, 16, "#f2c46b") + plant(220, 74, 0.8)),
  bedroom: room("#e9e2ee", "#cbb9a6",
    frame(100, 12, 40, 20, "#d7c6e6", "#a891c4") + R(60, 34, 120, 24, "#8d7aa6", 6) + R(66, 46, 108, 22, "#f3eef7", 6) + R(66, 56, 108, 14, "#b9a7d2", 4) +
    R(74, 40, 28, 12, "#ffffff", 5) + R(138, 40, 28, 12, "#ffffff", 5) + R(30, 52, 22, 22, "#a48b73", 3) + lamp(41, 52, 12, "#f2c46b") +
    R(188, 52, 22, 22, "#a48b73", 3) + C(199, 47, 4, "#87b780")),
  kids_room: room("#e2f0f2", "#d6c7a4",
    [[30, 18], [62, 10], [180, 14], [212, 24], [150, 8]].map(([x, y]) => P(`M${x} ${y - 4} l1.2 3 3.2 0.3 -2.4 2 0.8 3.2 -2.8 -1.8 -2.8 1.8 0.8 -3.2 -2.4 -2 3.2 -0.3Z`, "#f2c46b")).join("") +
    R(40, 36, 70, 8, "#e5866f", 3) + R(40, 58, 70, 8, "#e5866f", 3) + R(36, 30, 5, 44, "#c9705b") + R(110, 30, 5, 44, "#c9705b") + R(44, 31, 62, 6, "#ffffff", 3) + R(44, 53, 62, 6, "#ffffff", 3) +
    R(150, 62, 14, 12, "#6cb4d9", 2) + R(166, 66, 10, 8, "#f2c46b", 2) + R(156, 52, 12, 10, "#87b780", 2) + C(196, 68, 7, "#e5866f") + R(186, 40, 30, 4, "#a48b73") + C(194, 36, 4, "#6cb4d9") + C(206, 36, 4, "#e5866f")),
  bathroom: room("#e3eef3", "#c4d3da",
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => R(i * 20, 44, 19, 30, i % 2 ? "#d6e6ee" : "#dcebf2")).join("") +
    R(36, 50, 100, 22, "#ffffff", 10) + R(30, 48, 112, 6, "#f5f8fa", 3) + R(130, 30, 3, 20, "#9fb3bf") + R(124, 30, 12, 3, "#9fb3bf", 1.5) +
    C(70, 46, 5, "#ffffff") + C(80, 44, 4, "#ffffff") + C(88, 47, 3, "#ffffff") + R(166, 14, 30, 36, "#bcd6e3", 15) + R(168, 16, 26, 32, "#e9f4f9", 13) +
    R(160, 54, 42, 6, "#ffffff", 2) + R(170, 60, 22, 14, "#9fb3bf", 2) + plant(216, 74, 0.7)),
  balcony: room("#cfe5f2", "#b7a58f",
    C(196, 22, 11, "#f6d27a") + P("M0 52 C40 40 70 48 110 42 C150 36 190 46 240 40 V60 H0Z", "#a9cfa2") + P("M0 58 C50 50 100 56 150 50 C190 46 220 52 240 50 V62 H0Z", "#8fbf88") +
    R(0, 60, 240, 4, "#6e6a66") + Array.from({ length: 24 }, (_, i) => R(4 + i * 10, 64, 3, 10, "#6e6a66")).join("") +
    plant(30, 74, 1) + plant(56, 74, 0.8) + R(150, 54, 30, 4, "#c98a5e", 2) + R(154, 58, 3, 16, "#a46e4a") + R(173, 58, 3, 16, "#a46e4a") + R(190, 48, 20, 26, "#e9e1d4", 4)),
  hallway: room("#ece6dc", "#bfa98f",
    R(30, 14, 34, 60, "#c7b199", 2) + C(58, 46, 2, "#7a6a5a") + R(176, 14, 34, 60, "#c7b199", 2) + C(182, 46, 2, "#7a6a5a") +
    R(84, 22, 72, 3, "#7a6a5a") + [96, 116, 136].map((x) => R(x, 25, 2, 6, "#7a6a5a")).join("") +
    P("M92 31 h12 l2 22 h-16Z", "#8fa3b5") + P("M130 31 h12 l2 18 h-16Z", "#d9a37f") + R(92, 64, 56, 10, "#a48b73", 2) + R(70, 80, 100, 8, "#b8735c", 3) + R(76, 82, 88, 4, "#c98a6e", 2)),
  entry: room("#e8e3da", "#b49d84",
    R(90, 10, 60, 64, "#6f8a9c", 3) + R(96, 16, 48, 22, "#9cb3c2", 2) + R(96, 42, 48, 26, "#647e90", 2) + C(140, 48, 2.5, "#f2c46b") +
    R(84, 8, 72, 4, "#ffffff", 1) + R(94, 76, 52, 6, "#7a6a5a", 2) + R(40, 24, 26, 3, "#7a6a5a") + C(46, 30, 3, "#e5866f") + C(58, 30, 3, "#87b780") +
    R(44, 33, 8, 18, "#8fa3b5", 3) + plant(186, 74, 1.1) + R(200, 64, 14, 10, "#c98a5e", 2)),
  mirror: room("#f1e8e6", "#cdb8b0",
    R(82, 8, 76, 52, "#c9a96e", 6) + R(86, 12, 68, 44, "#dfeaf0", 4) + P("M96 50 L118 20 L124 28 L110 50Z", "#ffffff", 'opacity=".6"') +
    [0, 1, 2, 3, 4].map((i) => C(92 + i * 14, 8, 3, "#f6d27a")).join("") + R(70, 60, 100, 6, "#ffffff", 2) + R(74, 66, 92, 10, "#d7bfb6", 2) +
    R(90, 54, 6, 6, "#e5866f", 1) + R(100, 52, 4, 8, "#8fa3b5", 1) + C(146, 56, 4, "#f3eef7") + plant(196, 74, 0.8)),
  server: room("#dfe3e8", "#a9aeb5",
    [44, 104, 164].map((x) => R(x, 10, 40, 64, "#38404b", 3) + [0, 1, 2, 3, 4, 5].map((i) => R(x + 4, 14 + i * 10, 32, 8, "#4a5361", 1) + C(x + 8, 18 + i * 10, 1.4, i % 3 ? "#59d18c" : "#f2c46b") + C(x + 12, 18 + i * 10, 1.4, "#59d18c") + R(x + 18, 17 + i * 10, 14, 2, "#2c333c")).join("")).join("") +
    P("M84 30 C92 30 96 40 104 40", "none", 'stroke="#6cb4d9" stroke-width="2"') + P("M144 50 C152 50 156 34 164 34", "none", 'stroke="#e5866f" stroke-width="2"')),
  basement: room("#dcd6cc", "#9e9384",
    [0, 1, 2, 3, 4, 5].map((i) => R(20 + i * 12, 74 - (i + 1) * 9, 12 + (5 - i) * 0, 9, "#8a7563") + R(20 + i * 12, 74 - (i + 1) * 9, 12, 2, "#a48b73")).join("") +
    R(120, 40, 40, 34, "#f1f1ef", 3) + C(140, 59, 10, "#9fb3bf") + C(140, 59, 7, "#c9dbe4") + R(124, 43, 20, 4, "#d6d6d2", 1) +
    R(176, 52, 26, 22, "#c9a77f", 2) + R(184, 36, 22, 18, "#b8956c", 2) + R(176, 62, 26, 2, "#a48b73") + C(210, 16, 4, "#f6d27a") + R(209, 6, 2, 6, "#7a6a5a")),
};

// Areas without their own drawing borrow the closest one
const ROOM_ART_ALIAS = { terrace: "balcony", garden: "balcony", guest_room: "bedroom", walk_in_closet: "mirror", workshop: "basement", storage: "basement",
  garage: "basement", server_room: "server", home_gym: "office", dining_room: "kitchen", laundry: "bathroom", attic_studio: "living_room", bath: "bathroom" };
const artFor = (a) => ROOM_ART[a] || ROOM_ART[ROOM_ART_ALIAS[a]] || "";
const AREA_ORDER = [
  ["lights", "On", ICON.lights], ["media", "Playing", ICON.media], ["heating", "Heating", ICON.heating],
  ["cooling", "Cooling", ICON.cooling], ["open", "Open", ICON.open], ["unlocked", "Unlocked", ICON.unlocked],
  ["problem", "Problem", ICON.maintenance],
];

// ---- src/20-area-summary-card.js
class AreaSummaryCard extends HTMLElement {
  setConfig(config) {
    if (!config || !config.area) throw new Error("Set area: <area_id>");
    this._config = config; this._sig = null;
  }
  static getStubConfig(hass) { return { area: Object.keys((hass && hass.areas) || {})[0] || "" }; }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: 6, rows: "auto", min_columns: 4 }; }
  set hass(hass) {
    this._hass = hass;
    const m = this._model(hass);
    const sig = JSON.stringify(m);
    if (sig === this._sig) return;
    this._sig = sig;
    this._render(m);
  }
  _model(hass) {
    const c = this._config;
    const area = (hass.areas && hass.areas[c.area]) || {};
    const t = num(hass, c.temperature_entity || area.temperature_entity_id);
    const hu = num(hass, c.humidity_entity || area.humidity_entity_id);
    const tl = tally(hass);
    const counts = tl.areas[c.area] || {};
    const idsOf = tl.areaIds[c.area] || {};
    let sums = AREA_ORDER.filter(([k]) => counts[k]).map(([k, label, icon]) => ({ k: k === "problem" ? "maintenance" : k, label, icon, n: counts[k], ids: idsOf[k] }));
    // The last summary lingers: when the room goes quiet, what was on stays a moment (faded) before the card turns to its
    // reading, so a light switched off and on again, or a track skipped, does not flip the card back and forth
    let linger = false;
    if (sums.length) { this._lastSums = sums; this._lingerUntil = 0; clearTimeout(this._lingerT); }
    else if (this._lastSums) {
      const now = Date.now();
      if (!this._lingerUntil) this._lingerUntil = now + AREA_LINGER_MS;
      if (now < this._lingerUntil) {
        sums = this._lastSums; linger = true;
        clearTimeout(this._lingerT);
        this._lingerT = setTimeout(() => { if (this._hass) this.hass = this._hass; }, this._lingerUntil - now + 20);
      } else { this._lastSums = null; this._lingerUntil = 0; }
    }
    this._bigIds = [c.temperature_entity || area.temperature_entity_id, c.humidity_entity || area.humidity_entity_id].filter(Boolean);
    const status = t !== null || hu !== null ? climText(t, hu) : "";
    let big, sub;
    if (t !== null) { big = `${fmt(t)}°`; sub = hu !== null ? `Humidity ${Math.round(hu)} %` : "Temperature"; }
    else if (hu !== null) { big = `${Math.round(hu)} %`; sub = "Humidity"; }
    else ({ big, sub } = roomAtRest(hass, c.area));
    return { name: c.name || area.name || c.area, icon: c.icon || area.icon || "mdi:texture-box", status, big, sub, sums, active: sums.length > 0, linger, nav: c.navigation_path || null };
  }
  _render(m) {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML = `
        <style>${BASE_CSS}
          ha-card { padding:16px; display:flex; flex-direction:column; gap:12px; cursor:default; }
          ha-card.nav { cursor:pointer; transition: background-color .15s ease; }
          /* the same hover as a device card: a light tint of the card, only when it goes somewhere */
          ha-card.nav:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 5%, var(--ha-card-background, var(--card-background-color, #fff))); }
          ha-card.nav:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
          ha-card.haspic.nav:hover { background: var(--ha-card-background, var(--card-background-color, #fff)); filter: brightness(.97); }
          .pic { display:none; overflow:hidden; background-size:cover; background-position:center;
                 position:absolute; top:0; left:0; right:0; height:64px; margin:0; }
          /* banner (default): the picture is a band behind the header, washed with the card colour so the text reads */
          .pic::after { content:""; position:absolute; inset:0;
            background: linear-gradient(to right, color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent) 0%, color-mix(in srgb, var(--card-background-color, #fff) 35%, transparent) 70%, transparent 100%); }
          ha-card.haspic:not(.lay-cover):not(.lay-fade):not(.lay-thumb) .pic { opacity:.45;
            -webkit-mask-image: linear-gradient(to bottom, #000 45%, transparent); mask-image: linear-gradient(to bottom, #000 45%, transparent); }
          .pic svg { display:block; width:100%; height:100%; }
          ha-card.haspic .pic { display:block; }
          ha-card.haspic .aicon { display:none; }
          ha-card.haspic .chev { margin-left:0; }
          /* Picture layouts, picked with layout: banner (default) | cover | side | thumb | tall */
          ha-card.haspic { position:relative; }
          ha-card.haspic .head, ha-card.haspic .body { position:relative; z-index:1; }
          /* cover: the picture is the card, text sits on a dark scrim */
          ha-card.haspic.lay-fade .pic::after, ha-card.haspic.lay-thumb .pic::after { display:none; }
          ha-card.haspic.lay-cover { justify-content:space-between; }
          ha-card.haspic.lay-cover .pic { position:absolute; inset:0; margin:0; height:auto; opacity:.85; }
          ha-card.haspic.lay-cover .pic::after { content:""; position:absolute; inset:0;
            background: linear-gradient(to top, rgba(0,0,0,.82) 0%, rgba(0,0,0,.6) 55%, rgba(0,0,0,.62) 100%); }
          ha-card.haspic.lay-cover .name, ha-card.haspic.lay-cover .bigv { color:#fff; }
          ha-card.haspic.lay-cover .status, ha-card.haspic.lay-cover .bigs { color: rgba(255,255,255,.85); }
          ha-card.haspic.lay-cover .well { background: rgba(0,0,0,.35); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
          ha-card.haspic.lay-cover .well .lab { color:#fff; } ha-card.haspic.lay-cover .well .val { color:#fff; } ha-card.haspic.lay-cover .well .sum.lbl .val { color: rgba(255,255,255,.8); }
          ha-card.haspic.lay-cover .sum:hover { background: rgba(255,255,255,.12); }
          /* fade: half of the picture sits where the icon was, fading out toward the text */
          ha-card.haspic.lay-fade .pic { position:absolute; top:0; left:auto; right:0; width:45%; height:80px; margin:0; opacity:.6;
            -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 55%), linear-gradient(to top, transparent 0%, #000 45%);
            -webkit-mask-composite: source-in; mask-image: linear-gradient(to right, transparent 0%, #000 55%), linear-gradient(to top, transparent 0%, #000 45%); mask-composite: intersect; }
          /* thumb: a small rounded picture takes the place of the area icon */
          ha-card.haspic.lay-thumb .pic { position:absolute; top:16px; left:auto; right:16px; width:48px; height:48px; margin:0; border-radius:18px; }
          ha-card.haspic.lay-thumb .head { padding-right:56px; }
          .head { display:flex; align-items:center; gap:12px; padding:2px 4px 0; }
          /* list: one row per room: its icon, name and status, then what is on in it */
          :host([list]) ha-card { flex-direction:row; align-items:center; gap:12px; min-height:68px; padding:10px 12px 10px 14px; }
          :host([list]) .head { flex:1; min-width:0; padding:0; flex-direction:row-reverse; justify-content:flex-end; }
          :host([list]) .body { flex:0 1 auto; max-width:58%; height:auto; }
          :host([list]) .big, :host([list]) .pic { display:none !important; }
          :host([list]) .well { opacity:1 !important; transform:none !important; pointer-events:auto !important; }
          :host([list]) ha-card.haspic .aicon { display:block; }
          :host([list]) .well:not(:has(.sum)) { display:none; }  /* nothing on in the room: no empty well */
          .ht { flex:1; min-width:0; }
          .name { font-size:20px; font-weight:700; line-height:26px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
          .status { font-size:14px; line-height:18px; min-height:18px; color: var(--secondary-text-color); margin-top:2px;
                    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; transition: opacity .35s ease; }
          .aicon { --mdc-icon-size:32px; color: var(--secondary-text-color); opacity:.7; flex:none; }
          .chev { display:none; flex:none; --mdc-icon-size:18px; color: var(--secondary-text-color); opacity:.6; margin-left:-8px; }
          /* On a picture the chevron sits in a small translucent disc so it stays visible */
          ha-card.haspic .chev { box-sizing:content-box; padding:3px; border-radius:50%; opacity:1; color: var(--primary-text-color);
            background: color-mix(in srgb, var(--card-background-color, #fff) 70%, transparent); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
          ha-card.haspic.lay-cover .chev { background: rgba(0,0,0,.35); color:#fff; }
          /* The body is as tall as what it shows: the big reading when quiet, the summary well when something is going on */
          /* One fixed body height for both states, so a quiet room's reading and an active room's summaries take the same space */
          ha-card { --body-h:56px; } ha-card.labels { --body-h:64px; }
          .body { display:grid; grid-template-columns: minmax(0, 1fr); min-width:0; position:relative; height:var(--body-h); }
          .big, .well { grid-area: 1 / 1; align-self:end; transition: opacity .4s ease, transform .4s ease; }
          .big { align-self:stretch; display:flex; flex-direction:column; justify-content:center; box-sizing:border-box;
                 padding:0 4px; margin:0; height:var(--body-h); overflow:hidden; }
          .sum { cursor:pointer; } .sum:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), 0.06); }
          /* a quiet room's reading: secondary, like the status line of an active room, so the area name stays the strongest text */
          .bigv { font-size:30px; font-weight:400; line-height:36px; letter-spacing:-.5px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
          .bigs { font-size:14px; line-height:18px; color: var(--secondary-text-color); margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
          ha-card { border-radius:28px; }
          /* The well keeps its rounded shape; the summaries scroll inside it on their own track */
          .well { display:flex; padding:6px; height:var(--body-h); box-sizing:border-box; border-radius:18px; min-width:0; overflow:hidden; background: rgba(var(--rgb-primary-text-color, 0,0,0), 0.05); }
          .track { display:flex; flex:1; flex-wrap:nowrap; gap:4px; min-width:0; border-radius:12px;
                  overflow-x:auto; overflow-y:hidden; scrollbar-width:none; scroll-snap-type:x proximity; overscroll-behavior-x:contain; }
          .track::-webkit-scrollbar { display:none; }
          /* Overflow: only the summaries fade out, into the well's own tone, so the well's edge stays crisp */
          .well.more .track { -webkit-mask-image: linear-gradient(to right, #000 62%, rgba(0,0,0,.25) 88%, transparent); mask-image: linear-gradient(to right, #000 62%, rgba(0,0,0,.25) 88%, transparent); }
          .well.more.end .track { -webkit-mask-image:none; mask-image:none; }
          .sum { display:flex; align-items:center; gap:8px; padding:6px 14px 6px 8px; border-radius:12px; flex:none; scroll-snap-align:start;
                 box-sizing:border-box; min-width:0; overflow:hidden; white-space:nowrap; }
          /* Compact summaries: icon and number on one line, no category label (set show_labels: true to bring it back) */
          .sum { gap:4px; } .sum .chip { height:24px; width:24px; }
          .sum .val { margin-top:0; font-weight:500; color: var(--primary-text-color); }
          .sum.lbl { gap:8px; } .sum.lbl .chip { height:40px; width:28px; } .sum.lbl .val { margin-top:4px; font-weight:400; color: var(--secondary-text-color); }
          /* a single summary stays its own size: the rest of the strip opens the room, like the card around it */
          .quiet .well { opacity:0; transform: translateY(24px); pointer-events:none; }
          /* what was on, lingering a moment after it went off */
          .linger .well .sum { opacity:.45; transition: opacity .3s ease; }
          ha-card.quiet .status { opacity:0 !important; }
          .active .big { opacity:0; transform: translateY(-16px); pointer-events:none; position:absolute; left:0; right:0; top:0; }
          @media (prefers-reduced-motion: reduce) { .big, .well, .status { transition:none; } }
        </style>
        <ha-card>
          <div class="pic" aria-hidden="true"></div>
          <div class="head">
            <div class="ht"><div class="name"></div><div class="status"></div></div>
            <ha-icon class="aicon"></ha-icon>
          </div>
          <div class="body"><div class="big"><div class="bigv"></div><div class="bigs"></div></div><div class="well"><div class="track"></div></div></div>
        </ha-card>`;
      const wl = this.shadowRoot.querySelector(".well");
      wl.addEventListener("click", (e) => {
        const b = e.target.closest(".sum"); if (!b) return;
        e.stopPropagation();
        const s = this._sums.find((x) => x.k === b.dataset.k); if (!s) return;
        openKindDialog(this, s.k, this._config.area, s.ids, b);
      });
      const tr = wl.querySelector(".track");
      tr.addEventListener("scroll", () => wl.classList.toggle("end", tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 2), { passive: true });
      this._ro = new ResizeObserver(() => this._fit());
      this._ro.observe(tr);
      this.shadowRoot.querySelector("ha-card").addEventListener("click", () => {
        if (!this._nav) return;
        history.pushState(null, "", this._nav);
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      });
    }
    this._nav = m.nav; this._sums = m.sums; this._name = m.name;
    const r = this.shadowRoot;
    const card = r.querySelector("ha-card");
    const body = r.querySelector(".body");
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wasActive = card.classList.contains("active");
    const h0 = this._drawn ? body.offsetHeight : 0;
    card.classList.toggle("active", m.active);
    card.classList.toggle("quiet", !m.active);
    card.classList.toggle("linger", !!m.linger);
    card.classList.toggle("nav", !!m.nav);
    card.classList.toggle("labels", !!this._config.show_labels);
    r.querySelector(".name").textContent = m.name;
    r.querySelector(".status").textContent = m.status;
    r.querySelector(".aicon").setAttribute("icon", m.icon);
    for (const l of ["cover", "thumb", "fade"]) card.classList.toggle("lay-" + l, this._config.layout === l);
    // Area picture: the one set in Home Assistant wins, otherwise the generated illustration (when images are on).
    const areaReg = this._hass.areas && this._hass.areas[this._config.area];
    const picUrl = this._config.image || (areaReg && areaReg.picture) || "";
    const picKey = picUrl || (this._config.images ? "art:" + this._config.area : "");
    if (picKey !== this._picKey) {
      this._picKey = picKey;
      const pic = r.querySelector(".pic");
      pic.innerHTML = ""; pic.style.backgroundImage = "";
      if (picUrl) pic.style.backgroundImage = `url("${picUrl.replace(/"/g, "%22")}")`;
      else if (picKey && artFor(this._config.area)) pic.innerHTML = artFor(this._config.area);
      card.classList.toggle("haspic", !!(picUrl || (picKey && artFor(this._config.area))));
    }
    r.querySelector(".bigv").textContent = m.big;
    r.querySelector(".bigs").textContent = m.sub;
    // When the card goes quiet the old summaries stay put and fade out with the well
    if (m.sums.length) this._updateWell(r.querySelector(".track"), m.sums, motion && wasActive);
    // Ease the card to its new height instead of jumping
    const h1 = body.offsetHeight;
    if (this._drawn && motion && h0 && h0 !== h1) {
      if (this._hAnim) this._hAnim.cancel();
      this._hAnim = body.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 400, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
    this._drawn = true;
    requestAnimationFrame(() => this._fit());
  }
  // Update the summaries in place: new ones grow in, gone ones shrink out, the rest slide over, and a changed number rolls in.
  _updateWell(well, sums, animate) {
    const lbl = !!this._config.show_labels;
    const order = AREA_ORDER.map(([k]) => (k === "problem" ? "maintenance" : k));
    well.querySelectorAll(".sum").forEach((e) => { if (e._leaving) e.remove(); });
    const old = new Map([...well.querySelectorAll(".sum")].map((e) => [e.dataset.k, e]));
    const oldW = new Map([...old].map(([k, e]) => [k, e.offsetWidth]));
    const keep = new Set(sums.map((s) => s.k));
    const leaving = [...old].filter(([k]) => !keep.has(k)).map(([, e]) => e);
    const entering = new Set();
    const T = { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" };
    const els = sums.map((s) => {
      let el = old.get(s.k);
      if (!el) {
        el = document.createElement("div"); el.dataset.k = s.k; el.setAttribute("role", "button"); el.tabIndex = 0;
        el.innerHTML = `<div class="chip"><ha-icon></ha-icon></div><div class="txt2"><div class="lab"></div><div class="val"></div></div>`;
        entering.add(el);
      }
      el.className = "sum" + (sums.length === 1 ? " only" : "") + (lbl ? " lbl" : "");
      el.title = s.label; el.setAttribute("aria-label", `${s.label}: ${s.n}`);
      el.querySelector(".chip").style.color = COLOR[s.k];
      el.querySelector("ha-icon").setAttribute("icon", s.icon);
      const lab = el.querySelector(".lab"); lab.textContent = s.label; lab.hidden = !lbl;
      const val = el.querySelector(".val"), n = String(s.n);
      if (val.textContent !== n) {
        const had = val.textContent !== "";
        val.textContent = n;
        if (had && animate) val.animate([{ transform: "translateY(8px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 280, easing: T.easing });
      }
      return el;
    });
    [...els, ...leaving].sort((a, b) => order.indexOf(a.dataset.k) - order.indexOf(b.dataset.k)).forEach((e) => well.appendChild(e));
    if (!animate) { leaving.forEach((e) => e.remove()); return; }
    const leaveW = new Map(leaving.map((e) => [e, e.offsetWidth]));
    leaving.forEach((e) => { e.style.display = "none"; });
    const newW = new Map(els.map((e) => [e, e.offsetWidth]));
    leaving.forEach((e) => { e.style.display = ""; });
    for (const e of els) {
      const to = newW.get(e) + "px";
      const gap = e.previousElementSibling ? "-4px" : "0px";
      if (entering.has(e)) {
        e.animate([{ width: "0px", marginLeft: gap, opacity: 0, transform: "scale(.85)", flexGrow: 0 },
                   { width: to, marginLeft: "0px", opacity: 1, transform: "none", flexGrow: 0 }], T);
      } else if (oldW.get(e.dataset.k) !== newW.get(e)) {
        e.animate([{ width: oldW.get(e.dataset.k) + "px", flexGrow: 0 }, { width: to, flexGrow: 0 }], T);
      }
    }
    for (const e of leaving) {
      e._leaving = true; e.style.pointerEvents = "none"; e.removeAttribute("tabindex");
      const gap = e.previousElementSibling ? "-4px" : "0px";
      const a = e.animate([{ width: leaveW.get(e) + "px", marginLeft: "0px", opacity: 1, flexGrow: 0 },
                           { width: "0px", marginLeft: gap, opacity: 0, transform: "scale(.85)", flexGrow: 0 }], { ...T, fill: "forwards" });
      a.onfinish = () => e.remove();
    }
  }
  _fit() {
    const wl = this.shadowRoot && this.shadowRoot.querySelector(".well");
    if (!wl) return;
    const tr = wl.querySelector(".track");
    wl.classList.toggle("more", tr.scrollWidth > tr.clientWidth + 2);
    wl.classList.toggle("end", tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 2);
  }
}

// ---- src/21-area-summary-grid.js
const AREA_GRIDS = new Set();
// A grid of area cards: 2 across on a phone, up to 4 on a wide screen
class AreaSummaryGrid extends HTMLElement {
  setConfig(config) {
    if (!config || !Array.isArray(config.areas)) throw new Error("Set areas: [area_id, ...]");
    this._config = config; this._cards = null;
    if (config.navigation_base) HSC_NAV = config.navigation_base;
  }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  set hass(hass) {
    this._hass = hass;
    hscOnLayout(this, () => "home", () => { if (this._hass) this.hass = this._hass; });
    // Home shows rooms (the cards) or devices: under each floor's own heading, every room's name and its device cards
    if (hscGroup("home") === "none") return this._devices(hass);
    if (this._devs) { this._devs = null; this._cards = null; }
    if (!this._cards) this._build();
    // cards or a list, as chosen on the home page
    const list = hscLayout("home") === "list", grid = this.shadowRoot.querySelector(".grid");
    if (grid && grid.classList.contains("list") !== list) {
      grid.classList.toggle("list", list); grid.classList.toggle("rows2", !list && this._config.mobile_rows === 2);
      for (const c of this._cards) c.toggleAttribute("list", list);
    }
    for (const c of this._cards) c.hass = hass;
  }
  _devices(hass) {
    if (!this._devs) {
      this._cards = null;
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      const base = this._config.navigation_base || "";
      this.shadowRoot.innerHTML = `<style>
          :host { display:block; }
          .room + .room { margin-top:20px; }
          .rh { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:8px; margin:0 0 10px 4px; font-size:18px; font-weight:600;
                color: var(--primary-text-color); --mdc-icon-size:20px; border-radius:10px; }
          .rh > ha-icon:first-child { color: var(--secondary-text-color); } .rh > ha-icon:last-child { color: var(--secondary-text-color); --mdc-icon-size:18px; }
          .rh:hover { text-decoration:underline; } .rh:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
        </style>`;
      this._devs = this._config.areas.map((a) => {
        const id = typeof a === "string" ? a : a.area, ar = hass.areas[id];
        const wrap = document.createElement("div"); wrap.className = "room";
        wrap.innerHTML = `<button class="rh"><ha-icon icon="${esc((ar && ar.icon) || "mdi:texture-box")}"></ha-icon><span></span><ha-icon icon="mdi:chevron-right"></ha-icon></button>`;
        wrap.querySelector("span").textContent = ar ? ar.name : id;
        wrap.querySelector(".rh").addEventListener("click", () => hscNavigate(base + id));
        const g = document.createElement("area-device-grid");
        g.setConfig({ area: id, flat: true, automations: false, navigation_base: base });
        wrap.appendChild(g); this.shadowRoot.appendChild(wrap);
        return g;
      });
    }
    for (const g of this._devs) g.hass = hass;
  }
  _build() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>${D01_CSS}
        :host { display:block; container-type:inline-size; }
        .grid { display:grid; gap:12px; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items:stretch; }
        @container (min-width: 600px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @container (min-width: 860px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
        .grid.list { grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)) !important; gap:8px 12px; }
        @container (max-width: 599px) {
          .grid.rows2 { grid-template-columns:none; grid-template-rows:repeat(2, auto); grid-auto-flow:column; grid-auto-columns: calc((100% - 8px) / 2.2);
                        overflow-x:auto; overflow-y:hidden; scroll-snap-type:x mandatory; scrollbar-width:none; overscroll-behavior-x:contain; }
          .grid.rows2::-webkit-scrollbar { display:none; }
          .grid.rows2 > * { scroll-snap-align:start; }
        }
        /* Hidden layout switcher: press L (Shift+L backwards) or open the page with ?area_layout=cover. A short note says which design is on. */
        :host { position:relative; }
        .toast { position:absolute; left:50%; top:8px; transform:translate(-50%, -6px); z-index:5; pointer-events:none; opacity:0;
                 padding:8px 16px; border-radius:18px; background: rgba(0,0,0,.78); color:#fff; font: 500 14px ${HSC_FONT};
                 transition: opacity .2s ease, transform .2s ease; }
        .toast.on { opacity:1; transform:translate(-50%, 0); }
      </style>
      <div class="grid${this._config.mobile_rows === 2 ? " rows2" : ""}"></div>`;
    const grid = this.shadowRoot.querySelector(".grid");
    // Live switcher for trying picture layouts. The choice is kept per browser.
    const LAYOUTS = [["none", "No picture"], ["banner", "Banner"], ["cover", "Cover"], ["thumb", "Thumbnail"], ["fade", "Fade"]];
    const KEYS = LAYOUTS.map(([k]) => k);
    const STORE = "hsc-area-layout";
    let pick = null;
    if (this._config.layout_switcher) {
      try { pick = localStorage.getItem(STORE); } catch (e) {}
      const q = new URLSearchParams(location.search).get("area_layout");
      if (KEYS.includes(q)) { pick = q; try { localStorage.setItem(STORE, q); } catch (e) {} }
      if (!KEYS.includes(pick)) pick = null;
    }
    const apply = (choice) => {
      for (const el of this._cards || []) {
        const base = el._baseConfig;
        el.setConfig(choice === "none" ? { ...base, images: false } : { ...base, images: true, layout: choice });
        el._picKey = undefined;
        if (this._hass) el.hass = this._hass;
      }
    };
    // One L key for every area grid on the page (a grid per floor), one note at the bottom of the screen
    if (this._config.layout_switcher) {
      this._layoutNow = pick || (this._config.images ? this._config.layout || "banner" : "none");
      this._applyLayout = apply;
      AREA_GRIDS.add(this);
      if (!AREA_GRIDS.key) {
        AREA_GRIDS.key = (e) => {
          if (e.key.toLowerCase() !== "l" || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
          const t = e.composedPath()[0];
          if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
          for (const g of AREA_GRIDS) if (!g.isConnected) AREA_GRIDS.delete(g);
          const grids = [...AREA_GRIDS];
          if (!grids.length) return;
          const next = KEYS[(KEYS.indexOf(grids[0]._layoutNow) + (e.shiftKey ? -1 : 1) + KEYS.length) % KEYS.length];
          try { localStorage.setItem(STORE, next); } catch (err) {}
          for (const g of grids) { g._layoutNow = next; g._applyLayout(next); }
          let note = document.getElementById("hsc-layout-note");
          if (!note) {
            note = document.createElement("div"); note.id = "hsc-layout-note"; note.setAttribute("role", "status");
            note.style.cssText = `position:fixed; left:50%; bottom:88px; transform:translate(-50%, 6px); z-index:9999; pointer-events:none; opacity:0;
              padding:8px 16px; border-radius:18px; background:rgba(0,0,0,.78); color:#fff; font:500 14px ${HSC_FONT}; transition:opacity .2s ease, transform .2s ease;`;
            document.body.appendChild(note);
          }
          note.textContent = `Area cards: ${LAYOUTS[KEYS.indexOf(next)][1]}`;
          note.style.opacity = "1"; note.style.transform = "translate(-50%, 0)";
          clearTimeout(AREA_GRIDS.t); AREA_GRIDS.t = setTimeout(() => { note.style.opacity = "0"; note.style.transform = "translate(-50%, 6px)"; }, 1400);
        };
        window.addEventListener("keydown", AREA_GRIDS.key);
      }
    }
    this._cards = this._config.areas.map((a) => {
      const el = document.createElement("area-summary-card");
      const cfg = typeof a === "string" ? { area: a } : { ...a };
      if (!cfg.navigation_path && this._config.navigation_base) cfg.navigation_path = this._config.navigation_base + cfg.area;
      if (this._config.images && cfg.images === undefined) cfg.images = true;
      if (this._config.layout && cfg.layout === undefined) cfg.layout = this._config.layout;
      el._baseConfig = { ...cfg };
      if (pick) { if (pick === "none") cfg.images = false; else { cfg.images = true; cfg.layout = pick; } }
      el.setConfig(cfg);
      grid.appendChild(el);
      return el;
    });
  }
}

// Devices of an area, one tile per device, grouped by what the device is for
// The main entity of a device is what the device is: a thermostat or a speaker with a status light leads with the thermostat
// or the speaker (a voice assistant's LED rings are lights, but it is a speaker), a lamp with its light
const DOMAIN_RANK = ["climate", "media_player", "light", "cover", "fan", "lock", "vacuum", "humidifier", "water_heater", "switch", "camera", "binary_sensor", "sensor"];
const GROUPS = [
  ["Lights", ["light"]], ["Climate", ["climate", "humidifier", "water_heater", "fan"]], ["Media", ["media_player", "camera"]],
  ["Covers and locks", ["cover", "lock"]], ["Switches and plugs", ["switch", "vacuum"]], ["Sensors", ["binary_sensor", "sensor"]],
];
const TOGGLE = new Set(["light", "switch", "fan", "input_boolean"]);
function activeColor(st) {
  const d = domainOf(st.entity_id), s = st.state, a = st.attributes;
  if (d === "light" && s === "on") return COLOR.lights;
  if (d === "climate") return a.hvac_action === "heating" ? COLOR.heating : a.hvac_action === "cooling" ? COLOR.cooling : null;
  if (d === "media_player" && ["playing", "on", "paused", "idle"].includes(s)) return COLOR.media;
  if (d === "cover" && s === "open") return "var(--state-cover-active-color, #9c27b0)";
  if (d === "lock") return s === "locked" ? "var(--state-lock-locked-color, #43a047)" : COLOR.unlocked;
  if ((d === "switch" || d === "fan") && s === "on") return "var(--state-switch-active-color, #ffc107)";
  if (d === "binary_sensor" && s === "on") return COLOR.security;
  if (d === "vacuum" && s === "cleaning") return "var(--state-vacuum-active-color, #009ac7)";
  return null;
}

// ---- src/30-area-device-grid.js
class AreaDeviceGrid extends HTMLElement {
  setConfig(config) {
    if (!config || (!config.area && !config.unassigned)) throw new Error("Set area: <area_id> or unassigned: true");
    this._config = config; this._sig = null;
    if (config.navigation_base) HSC_NAV = config.navigation_base;
  }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  set hass(hass) {
    this._hass = hass;
    // the area's automations, at the foot: an element of its own that keeps its state across redraws of the devices
    // moved to the device dialog's Automations tab; a room page can still show its own with automations: true
    if (this._config.area && this._config.automations === true) {
      if (!this._autos) this._autos = document.createElement("hsc-area-automations");
      this._autos.area = this._config.area; this._autos.hass = hass;
    }
    const scope = this._config.area ? "area" : "home";
    hscOnLayout(this, () => (this._config.area ? "area" : "home"), () => { this._sig = null; if (this._hass) this.hass = this._hass; });
    const m = this._model(hass);
    const sig = JSON.stringify([hscLayout(scope), m]);
    if (sig === this._sig) return;
    if (hscHold(this)) return;  // a finger on the page: draw once it lifts
    this._sig = sig;
    this._render(m);
  }
  _model(hass) {
    const area = this._config.area;
    const groups = new Map();
    for (const st of Object.values(hass.states)) {
      const id = st.entity_id, reg = hass.entities[id];
      if (!reg || reg.hidden || reg.entity_category) continue;
      if (this._config.unassigned) {
        if (entityArea(hass, id) || !reg.device_id) continue;
        const dv = hass.devices[reg.device_id];
        if (!dv || dv.entry_type === "service") continue;
      } else if (entityArea(hass, id) !== area) continue;
      const d = domainOf(id);
      if (!DOMAIN_RANK.includes(d)) continue;
      const key = reg.device_id || id;
      (groups.get(key) || groups.set(key, []).get(key)).push(st);
    }
    const tiles = [];
    for (const [key, sts] of groups) {
      sts.sort((a, b) => DOMAIN_RANK.indexOf(domainOf(a.entity_id)) - DOMAIN_RANK.indexOf(domainOf(b.entity_id))
        || Number(a.state === "unavailable") - Number(b.state === "unavailable"));
      hscPickFirst(hass, key, sts);
      const p = sts[0];
      const dev = hass.devices[key];
      const devName = dev ? dev.name_by_user || dev.name : null;
      const pName = hass.formatEntityName ? hass.formatEntityName(p) : p.attributes.friendly_name || p.entity_id;
      const power = sts.find((s) => s !== p && s.attributes.device_class === "power" && num(hass, s.entity_id) !== null);
      let state = hass.formatEntityState ? hass.formatEntityState(p) : p.state;
      if (power) state += ` · ${hass.formatEntityState ? hass.formatEntityState(power) : power.state}`;
      const d = domainOf(p.entity_id);
      const group = (GROUPS.find(([, ds]) => ds.includes(d)) || ["Other"])[0];
      tiles.push({ id: p.entity_id, key, name: devName || pName, state, more: sts.length - 1, group, color: activeColor(p), toggle: TOGGLE.has(d), off: p.state === "unavailable", m: deviceModel(hass, key, p.entity_id) });
    }
    tiles.sort((a, b) => a.name.localeCompare(b.name));
    const by = this._config.area ? hscGroup("area") : "type";
    if (this._config.flat || by === "none") return tiles.length ? [{ g: "", tiles }] : [];
    const order = [...GROUPS.map(([g]) => g), "Other"];
    return order.map((g) => ({ g, tiles: tiles.filter((t) => t.group === g) })).filter((x) => x.tiles.length);
  }
  _render(m) {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const hideEmpty = this._config.hide_when_empty;
    this.style.display = hideEmpty && !m.length ? "none" : "";
    const count = m.reduce((a, g) => a + g.tiles.length, 0);
    const list = hscLayout(this._config.area ? "area" : "home") === "list";
    this.shadowRoot.innerHTML = `
      <style>${DEVICE_CSS}${SHORTCUT_CSS}${COLLAPSE_CSS}
        :host { display:block; container-type:inline-size; }
        .title { display:flex; align-items:baseline; gap:8px; margin:0 4px 10px; font-size:16px; color: var(--primary-text-color); }
        .title .c { font-size:14px; color: var(--secondary-text-color); }
        .hint { margin:-6px 4px 12px; font-size:14px; color: var(--secondary-text-color); }
        h2 { font-size:20px; font-weight:700; line-height:26px; margin:20px 4px 10px; color: var(--primary-text-color); }
        .group:first-child h2 { margin-top:4px; }
        /* a heading that opens the kind page: that kind of device in every area */
        h2 .kl { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:4px; margin-inline:-8px; padding:2px 4px 2px 8px; border-radius:10px;
                 --mdc-icon-size:20px; }
        h2 .kl ha-icon { color: var(--secondary-text-color); }
        h2 .kl:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); }
        h2 .kl:focus-visible { outline:2px solid var(--primary-color); }
        /* half-column tracks: a card spans two, a wide one four, a narrow one one */
        .grid { display:grid; gap:12px; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-flow: row dense; }
        .grid > * { grid-column: span 2; } .grid > .dcard2.wide { grid-column: span 4; } .grid > .dcard2.narrow { grid-column: span 1; } .grid > .dcard2.tall { grid-row: span 2; }
        @container (min-width: 600px) { .grid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
        @container (min-width: 860px) { .grid { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
        @container (min-width: 1150px) { .grid { grid-template-columns: repeat(10, minmax(0, 1fr)); } }
        .tile { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; padding:10px; min-height:56px; min-width:0;
                border-radius: var(--ha-card-border-radius, 12px); background: var(--ha-card-background, var(--card-background-color, #fff));
                border: 1px solid var(--divider-color, #e0e0e0); }
        .tile:hover, .tile:focus-visible { background: rgba(var(--rgb-primary-text-color, 0,0,0), .04); }
        .tile.off { opacity:.55; }
        .ic { width:36px; height:36px; border-radius:18px; flex:none; display:flex; align-items:center; justify-content:center; position:relative;
              color: var(--state-inactive-color, #8a8a8a); --mdc-icon-size:22px; overflow:hidden; }
        .ic::before { content:""; position:absolute; inset:0; background: currentColor; opacity:.18; }
        .ic.tg { cursor:pointer; }
        .t { flex:1; min-width:0; }
        .n { font-size:14px; font-weight:500; line-height:20px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .s { font-size:12px; line-height:16px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .empty { color: var(--secondary-text-color); padding:8px 4px; }
      </style>
      ${this._config.title && !this._config.collapsible ? `<div class="title">${esc(this._config.title)}<span class="c">${count || ""}</span></div>` : ""}
      ${this._config.hint && !this._config.collapsible ? `<div class="hint">${esc(this._config.hint)}</div>` : ""}
      ${m.length ? "" : `<div class="empty">No devices in this area yet.</div>`}`;
    if (this._config.collapsible) this.shadowRoot.appendChild(collapsibleHeader(this, this._config.title || "Devices", count, this._config.hint, this._config.title || "devices"));
    for (const grp of m) {
      const g = document.createElement("div"); g.className = "group";
      const kp = this._config.kind_path && !this._config.unassigned && !grp.plain;  // a type heading opens that type's page
      g.innerHTML = `${grp.g ? `<h2>${kp ? `<button class="kl">${esc(grp.g)}<ha-icon icon="mdi:chevron-right"></ha-icon></button>` : esc(grp.g)}</h2>` : ""}<div class="${this._config.tiles ? "grid" : "dgrid"}${list ? " list" : ""}"></div>`;
      if (kp && grp.g) g.querySelector(".kl").addEventListener("click", () => hscNavigate(`${this._config.kind_path}?kind=${encodeURIComponent(grp.g)}&from=${encodeURIComponent(this._config.area)}`));
      const grid = g.querySelector(".grid, .dgrid");
      if (!this._config.tiles) { for (const t of grp.tiles) if (t.m) grid.appendChild(buildDeviceCard(this, t.m, { showArea: !!this._config.unassigned, list })); this.shadowRoot.appendChild(g); continue; }
      for (const t of grp.tiles) {
        const b = document.createElement("button");
        b.className = "tile" + (t.off ? " off" : "");
        b.innerHTML = `<div class="ic${t.toggle ? " tg" : ""}"></div><div class="t"><div class="n"></div><div class="s"></div></div>`;
        const ic = b.querySelector(".ic");
        if (t.color) ic.style.color = t.color;
        const si = document.createElement("ha-state-icon");
        si.hass = this._hass; si.stateObj = this._hass.states[t.id];
        ic.appendChild(si);
        b.querySelector(".n").textContent = t.name;
        b.querySelector(".s").textContent = t.state + (t.more ? ` · ${t.more} more` : "");
        b.addEventListener("click", () => openMoreInfo(this, t.id));
        if (t.toggle) ic.addEventListener("click", (e) => { e.stopPropagation(); this._hass.callService(domainOf(t.id), "toggle", { entity_id: t.id }); });
        grid.appendChild(b);
      }
      this.shadowRoot.appendChild(g);
    }
    if (this._autos) this.shadowRoot.appendChild(this._autos);
  }
}

// ---- src/31-discovered-devices-card.js
// Devices Home Assistant found on the network but nobody has added yet (admins only)
// Example discoveries for trying the layout. They only exist in this card: nothing is added to Home Assistant.
const SIMULATED_FLOWS = [
  { handler: "hue", simulated: true, context: { source: "zeroconf", title_placeholders: { name: "Hue Bridge" } } },
  { handler: "shelly", simulated: true, context: { source: "zeroconf", title_placeholders: { name: "Shelly Plus 1PM" } } },
  { handler: "cast", simulated: true, context: { source: "zeroconf", title_placeholders: { name: "Kitchen speaker" } } },
  { handler: "esphome", simulated: true, context: { source: "zeroconf", title_placeholders: { name: "Air quality sensor" } } },
  { handler: "matter", simulated: true, context: { source: "zeroconf", title_placeholders: { name: "Eve Energy" } } },
  { handler: "sonos", simulated: true, context: { source: "ssdp", title_placeholders: { name: "Sonos Era 100" } } },
];
class DiscoveredDevicesCard extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._flows = null; }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  connectedCallback() { this._timer = setInterval(() => this._load(), 60000); }
  disconnectedCallback() { clearInterval(this._timer); }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._load();
  }
  async _load() {
    const hass = this._hass;
    if (!hass || !hass.user || !hass.user.is_admin) { this._flows = []; this._render(); return; }
    try {
      const flows = await hass.callWS({ type: "config_entries/flow/progress" });
      this._flows = flows.filter((f) => f.context && !["user", "reauth", "reconfigure", "import"].includes(f.context.source));
    } catch (e) { this._flows = []; }
    if (this._config.simulate) this._flows = this._flows.concat(SIMULATED_FLOWS);
    this._render();
  }
  _render() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const flows = this._flows || [];
    this.style.display = flows.length ? "" : "none";
    const hass = this._hass;
    const title = (d) => (hass.localize && hass.localize(`component.${d}.title`)) || d.replace(/_/g, " ");
    this.shadowRoot.innerHTML = `
      <style>${COLLAPSE_CSS}${D01_CSS}
        :host { display:block; container-type:inline-size; }
        .title { display:flex; align-items:baseline; gap:8px; margin:0 4px 10px; font-size:16px; color: var(--primary-text-color); }
        .title .c { font-size:14px; color: var(--secondary-text-color); }
        .hint { margin:-6px 4px 12px; font-size:14px; color: var(--secondary-text-color); }
        .grid { display:grid; gap:12px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
        @container (min-width: 600px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @container (min-width: 860px) { .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
        @container (min-width: 1150px) { .grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
        .tile { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; padding:10px; min-height:56px; min-width:0;
                border-radius: var(--ha-card-border-radius, 12px); background: var(--ha-card-background, var(--card-background-color, #fff));
                border: 1px dashed var(--primary-color, #009ac7); }
        .tile:hover, .tile:focus-visible { background: rgba(var(--rgb-primary-color, 0,154,199), .06); }
        .ic { width:36px; height:36px; border-radius:10px; flex:none; display:flex; align-items:center; justify-content:center; overflow:hidden;
              background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); }
        .ic img { width:24px; height:24px; object-fit:contain; }
        .t { flex:1; min-width:0; }
        .n { font-size:14px; font-weight:500; line-height:20px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .s { font-size:12px; line-height:16px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .add { font-size:13px; font-weight:500; color: var(--primary-color, #009ac7); padding:4px 10px; border-radius:999px;
               background: rgba(var(--rgb-primary-color, 0,154,199), .12); flex:none; }
      </style>
      <div class="grid"></div>`;
    const grid = this.shadowRoot.querySelector(".grid");
    this.shadowRoot.insertBefore(collapsibleHeader(this, this._config.title || "Discovered", flows.length,
      this._config.hint || "Found on your network. Add them to use them in Home Assistant.", "discovered"), grid);
    for (const f of flows) {
      const name = (f.context.title_placeholders && (f.context.title_placeholders.name || f.context.title_placeholders.model)) || title(f.handler);
      const b = document.createElement("button");
      b.className = "tile";
      b.innerHTML = `<div class="ic"><img alt="" referrerpolicy="no-referrer"></div><div class="t"><div class="n"></div><div class="s"></div></div><span class="add">Add</span>`;
      b.querySelector("img").src = `https://brands.home-assistant.io/_/${encodeURIComponent(f.handler)}/icon.png`;
      b.querySelector("img").addEventListener("error", (e) => { e.target.replaceWith(Object.assign(document.createElement("ha-icon"), { icon: "mdi:devices" })); });
      b.querySelector(".n").textContent = name;
      b.querySelector(".s").textContent = title(f.handler);
      if (f.simulated) b.title = "Example discovery for this prototype";
      b.addEventListener("click", () => {
        if (f.simulated) { openSummaryDialog(this, hass, name, "Example discovery: nothing to add", [], COLOR.security, "mdi:devices"); return; }
        history.pushState(null, "", "/config/integrations/dashboard");
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      });
      grid.appendChild(b);
    }
  }
}
if (!customElements.get("discovered-devices-card")) customElements.define("discovered-devices-card", d01Patch(DiscoveredDevicesCard));

// ---- src/32-area-automations.js
// ---------------------------------------------------------------------------
// The automations of an area, at the foot of its devices: everything Home Assistant relates to the area (it targets the
// area, its devices or their entities). A section of its own colour that folds; each automation as a short card: its
// name, its description, the devices it uses, and its switch. Tapping one opens it in the automation editor.

const AU_CFG = new Map();   // entity id -> config, or null while loading
const AU_REL = new Map();   // "area:<id>" or "device:<id>" -> { at, ids }
// prototype: four ways to show them, picked from the section's ⋮ (kept per browser)
const AU_VIEWS = [["card", "Card", "Name, one line, the devices it changes"], ["tiles", "Tiles", "Like the tile card: the icon turns it on or off"], ["list", "List", "One compact list, devices in a line"],
  ["faces", "Device faces", "The devices it uses, drawn, above its name"], ["timeline", "Last run", "In the order they last ran"]];
let AU_VIEW = (() => { try { const v = localStorage.getItem("hsc-autos-view2"); return AU_VIEWS.some(([k]) => k === v) ? v : "card"; } catch (e) { return "card"; } })();
let AU_FOLD = (() => { try { return localStorage.getItem("hsc-autos-folded") === "1"; } catch (e) { return false; } })();

const auList = (xs) => (Array.isArray(xs) ? xs : xs == null ? [] : [xs]);
const auHuman = (s) => String(s || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
function auNames(hass, t) {
  // an entity by its device's name when it has one ("Hallway light", not "Hallway light Light")
  const ent = (id) => { const r = hass.entities && hass.entities[id], d = r && r.device_id && hass.devices && hass.devices[r.device_id];
    return d ? d.name_by_user || d.name : (hass.states[id] && hass.states[id].attributes.friendly_name) || id; };
  const dev = (id) => (hass.devices && hass.devices[id] && (hass.devices[id].name_by_user || hass.devices[id].name)) || "a device";
  const area = (id) => (hass.areas && hass.areas[id] && hass.areas[id].name) || id;
  const n = [...auList(t && t.entity_id).map(ent), ...auList(t && t.device_id).map(dev), ...auList(t && t.area_id).map(area)];
  return n.length <= 2 ? n.join(" and ") : `${n.slice(0, 2).join(", ")} and ${n.length - 2} more`;
}
const auTime = (v) => (typeof v === "string" && /^\d\d:\d\d/.test(v) ? v.slice(0, 5) : "a set time");
function auOffset(o) {
  if (!o) return "";
  const neg = String(o).startsWith("-"), [h, m] = String(o).replace("-", "").split(":").map(Number);
  const mins = (h || 0) * 60 + (m || 0);
  return mins ? `${mins >= 60 ? `${Math.round(mins / 6) / 10} h` : `${mins} min`} ${neg ? "before" : "after"} ` : "";
}
function auTrigger(hass, t) {
  const p = t.trigger || t.platform, who = auNames(hass, t) || "something";
  if (p === "state") {
    const to = auList(t.to)[0], from = auList(t.from)[0];
    if (to === "on" || to === "off") return `${who} turns ${to}`;
    if (to != null) return `${who} becomes ${auHuman(to)}`;
    if (from != null) return `${who} stops being ${auHuman(from)}`;
    return `${who} changes`;
  }
  if (p && p.includes(".")) {
    const [dom, ev] = p.split("."), on = auNames(hass, t.target || {}) || "something";
    if (dom === "sun") return `At ${auOffset(t.options && t.options.offset)}${ev}`;
    if (dom === "motion") return ev === "cleared" ? `No motion at ${on}` : `${on} sees motion`;
    if (dom === "occupancy" || dom === "presence") return ev === "cleared" ? `${on} is empty` : `Someone is at ${on}`;
    if (ev === "opened" || ev === "closed") return `${on} ${ev === "opened" ? "opens" : "closes"}`;
    if (dom === "event") return `${on} is pressed`;
    return `${on} ${auHuman(ev).toLowerCase()}`;
  }
  if (p === "numeric_state") return `${who} goes ${t.above != null ? `above ${t.above}` : `below ${t.below}`}`;
  if (p === "time") return `At ${auList(t.at).map(auTime).join(" or ")}`;
  if (p === "time_pattern") return t.minutes != null ? `Every ${String(t.minutes).replace("/", "")} min` : t.hours != null ? `Every ${String(t.hours).replace("/", "")} h` : "On a schedule";
  if (p === "sun") return `At ${auOffset(t.offset)}${t.event || "sunset"}`;
  if (p === "device") return `${auNames(hass, { device_id: t.device_id })} ${auHuman(t.subtype || t.type).toLowerCase()}`;
  if (p === "zone") return `${who} ${t.event === "leave" ? "leaves" : "enters"} ${auNames(hass, { entity_id: t.zone })}`;
  if (p === "homeassistant") return `Home Assistant ${t.event === "shutdown" ? "stops" : "starts"}`;
  if (p === "conversation") return `You say “${auList(t.command)[0] || "…"}”`;
  if (p === "event") return `${auHuman(t.event_type)} happens`;
  if (p === "tag") return "A tag is scanned";
  if (p === "webhook") return "A webhook is called";
  if (p === "mqtt") return "An MQTT message arrives";
  if (p === "template") return "A template becomes true";
  if (p === "calendar") return `A calendar event ${t.event === "end" ? "ends" : "starts"}`;
  return auHuman(p) || "Something happens";
}
const AU_VERB = { turn_on: "Turn on", turn_off: "Turn off", toggle: "Toggle", open_cover: "Open", close_cover: "Close", lock: "Lock", unlock: "Unlock",
  media_play: "Play", media_pause: "Pause", play_media: "Play on", volume_set: "Set volume of", set_temperature: "Set the temperature of", select_option: "Choose an option of", press: "Press" };
function auAction(hass, a) {
  if (!a || typeof a !== "object") return "";
  const svc = a.action || a.service;
  if (svc) {
    const [dom, name] = svc.split("."), who = auNames(hass, { ...(a.target || {}), ...(a.data && a.data.entity_id ? { entity_id: a.data.entity_id } : {}), ...(a.entity_id ? { entity_id: a.entity_id } : {}) });
    if (dom === "notify" || dom === "persistent_notification") return "Send a notification";
    if (dom === "scene" && name === "turn_on") return `Set the scene ${who}`.trim();
    if (dom === "script") return `Run ${who || auHuman(name)}`;
    const verb = AU_VERB[name] || auHuman(name);
    return who ? `${verb} ${who}` : `${verb} (${dom})`;
  }
  if (a.choose) return auList(a.choose).slice(0, 2).map((o) => auAction(hass, auList(o.sequence)[0])).filter(Boolean).join(" or ") || "Pick what to do";
  if (a.if) return auAction(hass, auList(a.then)[0]) || "Check, then act";
  if (a.delay) return "Wait a while";
  if (a.wait_template || a.wait_for_trigger) return "Wait for something";
  if (a.scene) return `Set the scene ${auNames(hass, { entity_id: a.scene })}`;
  if (a.device_id) return `${auNames(hass, { device_id: a.device_id })}: ${auHuman(a.type).toLowerCase()}`;
  if (a.repeat) return `Repeat: ${auAction(hass, auList(a.repeat.sequence)[0])}`;
  if (a.parallel || a.sequence) return auAction(hass, auList(a.parallel || a.sequence)[0]);
  if (a.event) return `Fire ${auHuman(a.event)}`;
  if (a.stop) return "Stop";
  return "Do something";
}
function auSteps(hass, list, one) {
  const xs = auList(list).filter((x) => !x || x.enabled !== false);
  if (!xs.length) return "";
  const first = one(hass, xs[0]);
  return xs.length > 1 ? `${first}, ${one === auTrigger ? "or" : "then"} ${xs.length - 1} more` : first;
}

// The devices an automation uses (in its triggers, conditions and actions), and the entities that have no device
function auDevices(hass, cfg) {
  const devs = new Set(), loose = new Set();
  const walk = (x, k) => {
    if (Array.isArray(x)) return x.forEach((y) => walk(y, k));
    if (x && typeof x === "object") return Object.entries(x).forEach(([kk, v]) => walk(v, kk));
    if (typeof x !== "string") return;
    if (k === "device_id" && hass.devices && hass.devices[x]) devs.add(x);
    if (k === "entity_id" || k === "scene") for (const e of x.split(",").map((y) => y.trim())) {
      const reg = hass.entities[e];
      if (reg && reg.device_id && hass.devices[reg.device_id]) devs.add(reg.device_id); else if (hass.states[e] && !e.startsWith("automation.")) loose.add(e);
    }
  };
  walk(cfg);
  return [...[...devs].map((d) => ({ name: hass.devices[d].name_by_user || hass.devices[d].name, d })), ...[...loose].map((e) => ({ name: hass.states[e].attributes.friendly_name || e, e }))];
}

const AU_CSS = `
  .au { --au: var(--hsc-automation-color, #6b5bd2); margin-top:12px; padding:6px 12px 12px; border-radius:28px; background: color-mix(in srgb, var(--au) 9%, transparent); }
  .au-hr { position:relative; display:flex; align-items:center; gap:4px; }
  /* in the device dialog: a plain section of its tab, nothing to fold, and a way to start a new one */
  .au.embed { margin-top:0; padding:0; background:none; } .au.embed .au-hr { margin-bottom:8px; } .au.embed.plain .au-h { padding:8px 4px; } .au.embed .au-h { cursor:default; } .au.embed .au-h .ch { display:none; }
  .au-new { all:unset; box-sizing:border-box; cursor:pointer; flex:none; display:inline-flex; align-items:center; gap:4px; height:36px; padding:0 14px 0 10px; border-radius:18px;
            font-size:14px; font-weight:500; color: var(--primary-text-color); background: rgba(var(--rgb-primary-text-color, 0,0,0), .06); --mdc-icon-size:18px; }
  .au-new:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .1); } .au-new:focus-visible { outline:2px solid var(--primary-color); }
  .au-m { all:unset; box-sizing:border-box; cursor:pointer; flex:none; display:grid; place-items:center; width:36px; height:36px; border-radius:50%; color: var(--secondary-text-color); --mdc-icon-size:20px; }
  .au-m:hover, .au-m[aria-expanded=true] { background: color-mix(in srgb, var(--au) 14%, transparent); color: var(--primary-text-color); }
  .au-pop { position:absolute; right:0; top:42px; z-index:3; display:grid; min-width:270px; padding:6px; border-radius:18px; background: var(--ha-card-background, var(--card-background-color, #fff));
            box-shadow: 0 12px 36px rgba(0,0,0,.18), 0 0 0 .5px rgba(0,0,0,.08); }
  .au-pop > small { padding:6px 10px 4px; font-size:12px; color: var(--secondary-text-color); }
  .au-pop button { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:flex-start; gap:10px; padding:9px 10px; border-radius:12px; --mdc-icon-size:18px; color: var(--primary-text-color); }
  .au-pop button:hover { background: color-mix(in srgb, var(--primary-text-color) 6%, transparent); }
  .au-pop .ck { flex:none; width:18px; color: var(--au); } .au-pop b { display:block; font-size:14px; font-weight:500; } .au-pop button small { display:block; font-size:12px; color: var(--secondary-text-color); }
  .au-w { min-height:0; overflow:hidden; } .au.folded .au-w { visibility:hidden; transition: visibility 0s .3s; }
  .tt { flex:1; min-width:0; } .tt b { display:block; font-size:14px; font-weight:600; line-height:20px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .tt small { display:block; font-size:12px; line-height:16px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .tag { display:inline-block; margin-left:6px; padding:1px 7px; border-radius:6px; font-size:11px; font-weight:600; vertical-align:1px; color: var(--secondary-text-color); background: color-mix(in srgb, var(--primary-text-color) 8%, transparent); }
  .off .tt b, .off .tt small, .off .fc { opacity:.6; }
  /* tiles */
  .au-g.tiles .ac.tile { flex-direction:row; align-items:center; gap:12px; padding:10px 12px 10px 10px; min-height:60px; border-radius:16px; }
  .ti { all:unset; box-sizing:border-box; cursor:pointer; flex:none; display:grid; place-items:center; width:40px; height:40px; border-radius:50%; --mdc-icon-size:22px;
        color: var(--au); background: color-mix(in srgb, var(--au) 18%, transparent); transition: background-color .2s, color .2s; }
  .ti:hover { background: color-mix(in srgb, var(--au) 28%, transparent); } .ti:focus-visible { outline:2px solid var(--au); }
  .off .ti { color: var(--secondary-text-color); background: color-mix(in srgb, var(--primary-text-color) 7%, transparent); }
  /* list */
  .al { display:grid; border-radius:20px; overflow:hidden; background: var(--ha-card-background, var(--card-background-color, #fff)); }
  .ar { display:flex; align-items:center; gap:10px; min-height:56px; padding:8px 10px 8px 16px; cursor:pointer; }
  .ar + .ar { border-top:1px solid var(--divider-color, rgba(0,0,0,.08)); } .ar:hover { background: color-mix(in srgb, var(--au) 5%, transparent); }
  .ar .u { display:flex; align-items:center; gap:4px; --mdc-icon-size:13px; } .ar .u ha-icon { color: var(--au); flex:none; } .ar .chev { flex:none; color: var(--secondary-text-color); --mdc-icon-size:18px; }
  /* faces */
  .au-g.faces .ac.face { gap:10px; padding:12px 14px 14px; }
  .fs { display:flex; align-items:center; min-height:34px; } .fc { display:grid; place-items:center; width:34px; height:34px; margin-right:-8px; border-radius:50%; line-height:0;
        background: var(--ha-card-background, var(--card-background-color, #fff)); box-shadow: 0 0 0 2px color-mix(in srgb, var(--au) 9%, var(--ha-card-background, var(--card-background-color, #fff))), inset 0 0 0 1px var(--divider-color, rgba(0,0,0,.08));
        color: var(--secondary-text-color); --mdc-icon-size:18px; overflow:hidden; }
  .fc svg { width:24px; height:24px; } .fc.n { font-size:11px; font-weight:600; line-height:1; color: var(--au); }
  .fs .tag { margin-left:16px; }
  /* timeline */
  .atl { display:grid; padding:4px 4px 0; }
  .tl { position:relative; display:grid; grid-template-columns:76px 12px minmax(0,1fr); gap:10px; align-items:start; padding:6px 0 14px; cursor:pointer; }
  .tl time { font-size:12px; line-height:20px; color: var(--secondary-text-color); text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .tl i { position:relative; width:12px; height:12px; margin-top:4px; border-radius:50%; background: var(--au); box-shadow: 0 0 0 3px color-mix(in srgb, var(--au) 9%, var(--card-background-color, #fff)); }
  .tl:not(:last-child) i::after { content:""; position:absolute; left:5px; top:14px; width:2px; height:calc(100% + 26px); background: color-mix(in srgb, var(--au) 30%, transparent); }
  .tl.off i { background: color-mix(in srgb, var(--primary-text-color) 25%, transparent); }
  .tl:hover b { text-decoration:underline; text-decoration-color: color-mix(in srgb, var(--au) 50%, transparent); }
  .au-h { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; flex:1; min-width:0; padding:10px 6px; font-size:16px; font-weight:500; color: var(--primary-text-color); --mdc-icon-size:20px; }
  .au-h .ic { display:grid; place-items:center; width:32px; height:32px; border-radius:12px; background: color-mix(in srgb, var(--au) 18%, transparent); color: var(--au); }
  .au-h .c { color: var(--secondary-text-color); font-weight:400; }
  .au-h .ch { margin-left:auto; color: var(--secondary-text-color); transition: transform .25s; }
  .au.folded .au-h .ch { transform: rotate(-90deg); }
  .au-b { display:grid; grid-template-rows:1fr; transition: grid-template-rows .3s cubic-bezier(.2,.8,.2,1); } .au.folded .au-b { grid-template-rows:0fr; }
  .au-g { min-height:0; overflow:hidden; display:grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap:12px; }
  .au.folded .au-g { visibility:hidden; transition: visibility 0s .3s; }
  .au-x { font-size:14px; color: var(--secondary-text-color); padding:4px 8px 6px; }
  /* one automation: a recipe card, its two steps joined by a dashed rail */
  .ac { all:unset; box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; gap:8px; padding:14px 14px 14px 16px; min-width:0; border-radius:20px;
        background: var(--ha-card-background, var(--card-background-color, #fff)); box-shadow: 0 1px 2px rgba(0,0,0,.06); }
  .ac:hover { box-shadow: 0 0 0 1px color-mix(in srgb, var(--au) 40%, transparent), 0 1px 2px rgba(0,0,0,.06); }
  .ac:focus-visible { outline:2px solid var(--au); outline-offset:2px; }
  .ac-t { display:flex; align-items:flex-start; gap:10px; }
  .ac-n { flex:1; min-width:0; font-size:15px; font-weight:600; line-height:20px; color: var(--primary-text-color); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
  .sw { flex:none; width:40px; height:24px; padding:2px; box-sizing:border-box; border-radius:12px; background: color-mix(in srgb, var(--primary-text-color) 18%, transparent); display:flex; transition: background-color .2s; }
  .sw i { width:20px; height:20px; border-radius:50%; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.3); transition: transform .2s; }
  .sw.on { background: var(--au); } .sw.on i { transform: translateX(16px); }
  .steps { position:relative; display:grid; gap:8px; }
  .steps::before { content:""; position:absolute; left:11px; top:22px; bottom:22px; border-left:2px dashed color-mix(in srgb, var(--au) 35%, transparent); }
  .st { position:relative; display:grid; grid-template-columns:24px minmax(0,1fr); gap:10px; align-items:start; }
  .st .d { display:grid; place-items:center; width:24px; height:24px; border-radius:50%; --mdc-icon-size:14px; background: color-mix(in srgb, var(--au) 16%, var(--ha-card-background, var(--card-background-color, #fff))); color: var(--au); }
  .st.then .d { background: var(--au); color:#fff; }
  .st small { display:block; font-size:11px; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color: var(--au); line-height:14px; }
  .st span { display:block; font-size:13px; line-height:18px; color: var(--primary-text-color); overflow-wrap:anywhere; }
  .ac-f { display:flex; gap:6px; flex-wrap:wrap; font-size:12px; color: var(--secondary-text-color); }
  .ac-f b { font-weight:500; padding:1px 8px; border-radius:999px; background: color-mix(in srgb, var(--au) 10%, transparent); color: var(--au); }
  .ac.off .ac-u, .ac.off .ac-d, .ac.off .ac-n { opacity:.5; }
  .ac-d { margin:0; font-size:13px; line-height:18px; color: var(--secondary-text-color); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
  .ac-u { display:flex; flex-wrap:wrap; gap:6px; }
  .du { display:inline-flex; align-items:center; gap:4px; max-width:100%; height:24px; padding:0 9px 0 7px; border-radius:12px; font-size:12px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
        color: var(--primary-text-color); background: color-mix(in srgb, var(--au) 10%, transparent); --mdc-icon-size:14px; }
  .du ha-icon { flex:none; color: var(--au); } .du.more { padding:0 9px; color: var(--secondary-text-color); }
  .wait { height:12px; border-radius:6px; background: color-mix(in srgb, var(--primary-text-color) 7%, transparent); }`;

// ---------------------------------------------------------------------------
// The automation card (F): the device card's shell. What starts it, top left; its name over one line, bottom left;
// the devices it changes where a device card has its button. Nothing on it is a control: a tap opens the details.
// The one line, the first that applies: a problem, running now, turned off, then what starts it (with the next time
// for a schedule). When the name already says what starts it, the line says what it does instead.
const AU_TRACE = new Map();   // entity id -> { key, last } (the newest run, from trace/list)
const AU_STOP = new Set(["at", "the", "and", "when", "turns", "becomes", "changes", "is", "on", "off", "in", "of", "a", "an", "you", "say", "goes"]);
function auGlyph(hass, t) {
  if (!t || typeof t !== "object") return "robot-outline";
  const p = t.trigger || t.platform || "";
  if (p.includes(".")) {
    const [dom, ev] = p.split(".");
    return { sun: ev === "sunrise" ? "weather-sunset-up" : "weather-sunset-down", motion: "motion-sensor", occupancy: "account-search", presence: "account-search",
      door: "door", window: "window-open-variant", garage_door: "garage", event: "gesture-tap-button", button: "gesture-tap-button" }[dom] || "flash";
  }
  if (p === "time") return "clock-outline";
  if (p === "time_pattern") return "update";
  if (p === "sun") return t.event === "sunrise" ? "weather-sunset-up" : "weather-sunset-down";
  if (p === "conversation") return "account-voice";
  if (p === "zone") return "map-marker-radius";
  if (p === "homeassistant") return "home-assistant";
  if (p === "calendar") return "calendar";
  if (p === "tag") return "nfc-variant";
  if (p === "device") return "gesture-tap-button";
  if (p === "webhook" || p === "mqtt" || p === "template" || p === "event") return "flash";
  const id = auList(t.entity_id)[0] || "", st = id && hass.states[id], d = id.split(".")[0], dc = st && st.attributes.device_class;
  if (d === "binary_sensor") return { motion: "motion-sensor", occupancy: "account-search", presence: "account-search", door: "door", window: "window-open-variant",
    opening: "door", garage_door: "garage", moisture: "water-alert", smoke: "smoke-detector", vibration: "vibrate" }[dc] || "radiobox-marked";
  if (d === "sensor") return dc === "temperature" ? "thermometer" : dc === "humidity" ? "water-percent" : dc === "illuminance" ? "brightness-5" : "gauge";
  if (d === "person" || d === "device_tracker") return "account";
  if (d === "event") return "gesture-tap-button";
  return { light: "lightbulb", switch: "power-socket-eu", cover: "blinds-horizontal", media_player: "speaker", climate: "thermostat", lock: "lock", input_boolean: "toggle-switch-outline" }[d] || "flash";
}
// When it runs next: a time of day, or the sun
function auNext(hass, t) {
  const p = (t && (t.trigger || t.platform)) || "";
  if (p === "time") {
    const at = auList(t.at).find((v) => typeof v === "string" && /^\d\d:\d\d/.test(v));
    if (!at) return null;
    const [hh, mm] = at.split(":").map(Number), d = new Date(); d.setHours(hh, mm, 0, 0);
    if (d <= new Date()) d.setDate(d.getDate() + 1);
    return d;
  }
  if (p === "sun" || p === "sun.sunset" || p === "sun.sunrise") {
    const sun = hass.states["sun.sun"], ev = p === "sun" ? t.event : p.split(".")[1];
    const v = sun && sun.attributes[ev === "sunrise" ? "next_rising" : "next_setting"];
    return v ? new Date(v) : null;
  }
  return null;
}
let AU_LOC = { lang: undefined, h12: undefined };
function auWhen(d, withClock) {
  const mins = Math.round((d - Date.now()) / 60000), clock = d.toLocaleTimeString(AU_LOC.lang, { hour: "numeric", minute: "2-digit", hour12: AU_LOC.h12 });
  if (mins < 60) return `in ${Math.max(1, mins)} min`;
  const day = new Date(); day.setHours(0, 0, 0, 0);
  const n = Math.round((new Date(d).setHours(0, 0, 0, 0) - day) / 86400000);
  const word = n === 0 ? "today" : n === 1 ? "tomorrow" : d.toLocaleDateString([], { weekday: "long" });
  return withClock ? `${word} at ${clock}` : word;
}
// The name without the area it is shown in: "[Hallway] Light at sunset", "Hallway: light at sunset", "Hallway light at sunset"
function auShortName(name, areaName) {
  if (!areaName) return name;
  const a = areaName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const out = String(name).replace(new RegExp(`^\\s*\\[?${a}\\]?\\s*[:\\-–—|·]?\\s*`, "i"), "");
  return out && out !== name ? out.charAt(0).toUpperCase() + out.slice(1) : name;
}
// The entities it changes (only its actions; a device target by its main entity), and whether it sends a notification
function auChanges(hass, cfg) {
  const acts = auList(cfg.actions || cfg.action), ids = new Set();
  const walk = (x, k) => {
    if (Array.isArray(x)) return x.forEach((y) => walk(y, k));
    // what it only checks (an if, a choose option's conditions, a wait) is not what it changes
    if (x && typeof x === "object") return Object.entries(x).forEach(([kk, v]) => { if (!["if", "conditions", "condition", "wait_for_trigger", "wait_template", "until", "while"].includes(kk)) walk(v, kk); });
    if (typeof x !== "string") return;
    if (k === "entity_id") for (const e of x.split(",").map((y) => y.trim())) { if (hass.states[e] && !e.startsWith("automation.")) ids.add(e); }
    if (k === "device_id" && hass.devices && hass.devices[x]) { const e = devEntities(hass, x)[0]; if (e && hass.states[e]) ids.add(e); }
  };
  walk(acts);
  const notify = JSON.stringify(acts).match(/"(?:action|service)":"(notify|persistent_notification)\./);
  return { list: [...ids], notify: !!notify };
}
// The entity pictograms: ha-state-icon needs its state object, so the tiles are filled in after each render
function auHydrate(root, hass) {
  for (const el of root.querySelectorAll("[data-si]")) {
    const st = hass.states[el.dataset.si]; if (!st) continue;
    let ic = el.querySelector("ha-state-icon");
    if (!ic) { ic = document.createElement("ha-state-icon"); el.appendChild(ic); }
    ic.hass = hass; ic.stateObj = st;
  }
}
function auStatus(hass, id, cfg, areaName) {
  const tf = hass.locale && hass.locale.time_format;
  AU_LOC = { lang: (hass.locale && hass.locale.language) || hass.language, h12: tf === "12" ? true : tf === "24" ? false : undefined };
  const st = hass.states[id], tr = AU_TRACE.get(id), trig = cfg ? auList(cfg.triggers || cfg.trigger).filter((x) => x && x.enabled !== false) : [];
  const name = auShortName(st.attributes.friendly_name || id, areaName);
  if (st.state === "unavailable") return { tone: "attention", name, line: "Needs attention · it can't start", badge: "alert-circle" };
  if (tr && tr.last && tr.last.script_execution === "error") return { tone: "attention", name, line: `Needs attention · last run stopped with an error`, badge: "alert-circle" };
  if (Number(st.attributes.current) > 0) return { tone: "running", name, line: "Running now", badge: "play-circle" };
  if (st.state === "off") return { tone: "off", name, line: "Turned off", badge: "pause-circle" };
  if (!cfg) return { tone: "normal", name, line: "…" };
  const first = trig[0], phrase = first ? auTrigger(hass, first) : "Only when you run it", next = trig.length === 1 ? auNext(hass, first) : null;
  const words = phrase.toLowerCase().replace(/[“”".,]/g, "").split(/\s+/).filter((w) => w.length > 2 && !AU_STOP.has(w) && !/^\d/.test(w));
  const said = words.length && words.every((w) => name.toLowerCase().includes(w));
  const what = auSteps(hass, cfg.actions || cfg.action, auAction);
  const clocked = /\d:\d\d/.test(phrase);
  let line = said ? (next ? auWhen(next, true).replace(/^./, (c) => c.toUpperCase()) : what || phrase)
    : next ? `${phrase} · ${auWhen(next, !clocked)}` : trig.length > 1 ? `${phrase}, or ${trig.length - 1} more` : phrase;
  return { tone: "normal", name, line };
}
function auTraceFetch(hass, id, onDone) {
  const st = hass.states[id], aid = st && st.attributes.id, key = `${aid}|${st && st.attributes.last_triggered}`;
  const had = AU_TRACE.get(id);
  if (!aid || (had && had.key === key)) return;
  AU_TRACE.set(id, { key, last: had && had.last });
  hass.callWS({ type: "trace/list", domain: "automation", item_id: aid }).then((r) => {
    const last = (r || []).slice().sort((a, b) => String((b.timestamp || {}).start).localeCompare(String((a.timestamp || {}).start)))[0];
    AU_TRACE.set(id, { key, last });
  }).catch(() => {}).finally(onDone);
}
function auTiles(hass, ch, max = 3) {
  const items = [];
  if (ch.notify) items.push(`<span class="ak-i" title="Notification"><ha-icon icon="mdi:cellphone-message"></ha-icon></span>`);
  for (const id of ch.list) {
    const st = hass.states[id], c = activeColor(st), nm = (hass.formatEntityName ? hass.formatEntityName(st) : st.attributes.friendly_name) || id;
    items.push(`<span class="ak-i" data-si="${esc(id)}" title="${esc(nm)}"${c ? ` style="color:${c}"` : " hai-stroked"}></span>`);
  }
  const more = items.length - max;
  return items.length ? `<span class="ak-d">${items.slice(0, more > 0 ? max - 1 : max).join("")}${more > 0 ? `<span class="ak-i n">+${more + 1}</span>` : ""}</span>` : "";
}
const AU_CARD_CSS = `
  .au.plain { background:none; padding:0; margin-top:8px; }
  .au.plain .au-h { padding:2px 4px 10px; font-size:16px; font-weight:600; } .au.plain .au-h .c { font-weight:400; } .au.plain .au-h .ic { display:none; }
  :host { display:block; container-type:inline-size; }
  /* the device grid's columns: one on a phone, then two, three from 860 px, four from 1150 px */
  .au-g.card { grid-template-columns: minmax(0, 1fr); }
  @container (min-width: 520px) { .au-g.card { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @container (min-width: 860px) { .au-g.card { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @container (min-width: 1150px) { .au-g.card { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
  .ak { all:unset; box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between; gap:8px; height:132px; padding:16px; min-width:0;
        border-radius:20px; background: var(--ha-card-background, var(--card-background-color, #fff)); border:1px solid var(--divider-color, #e0e0e0); font-family:${HSC_FONT}; }
  .ak:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 5%, var(--ha-card-background, var(--card-background-color, #fff))); }
  .ak:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
  .ak-g { position:relative; align-self:flex-start; display:grid; place-items:center; width:36px; height:36px; --mdc-icon-size:32px; color: var(--secondary-text-color); }
  .ak > .ak-g { opacity:.8; } .ak.running > .ak-g, .ak.attention > .ak-g { opacity:1; }
  .ss-head .ak-g { width:40px; height:40px; border-radius:12px; --mdc-icon-size:24px; background: color-mix(in srgb, var(--primary-text-color) 8%, transparent); }
  .ak-b { position:absolute; right:-6px; bottom:-4px; display:grid; place-items:center; width:20px; height:20px; border-radius:50%; --mdc-icon-size:16px;
          background: var(--ha-card-background, var(--card-background-color, #fff)); }
  .ak-bot { display:flex; align-items:flex-end; gap:12px; min-width:0; }
  .ak-t { flex:1; min-width:0; display:grid; gap:2px; }
  .ak-t b { font-size:16px; font-weight:500; line-height:22px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ak-t small { font-size:13px; line-height:18px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ak-d { flex:none; display:flex; gap:4px; padding:4px; border-radius:12px; background: color-mix(in srgb, var(--primary-text-color) 4%, transparent); }
  /* the drawings take the card's ink and panel, so an off device is grey like the rest, not black */
  .ak-i { display:grid; place-items:center; width:32px; height:32px; border-radius:9px; line-height:0; overflow:hidden; --mdc-icon-size:20px; color: var(--secondary-text-color);
          --ink: var(--secondary-text-color, #727272); --panel: var(--ha-card-background, var(--card-background-color, #fff));
          background: color-mix(in srgb, var(--primary-text-color) 7%, transparent); }
  .ak-i svg { width:24px; height:24px; } .ak-i.n { font-size:11px; font-weight:600; line-height:1; }
  .ak.running { border-color: color-mix(in srgb, var(--au) 60%, transparent); }
  .ak.running .ak-g { color: var(--au); } .ak.running .ak-t small, .ak.running .ak-b { color: var(--au); }
  .ak.attention { border-color: color-mix(in srgb, var(--warning-color, #ffa600) 50%, transparent); }
  .ak.attention .ak-g { color: var(--warning-color, #ffa600); }
  .ak.attention .ak-t small, .ak.attention .ak-b { color: var(--warning-color, #ffa600); }
  .ak.off { opacity:.6; } .ak.off .ak-b { color: var(--secondary-text-color); }
`;

// ---- the details, on a tap ----
function auDur(v) {
  if (v == null) return "a while";
  let s = 0;
  if (typeof v === "object") s = (v.hours || 0) * 3600 + (v.minutes || 0) * 60 + (v.seconds || 0);
  else if (typeof v === "string" && /^\d+:\d+(:\d+)?$/.test(v)) { const [a, b, c] = v.split(":").map(Number); s = c == null ? a * 60 + b : a * 3600 + b * 60 + c; }
  else if (!isNaN(Number(v))) s = Number(v);
  else return "a while";
  return s >= 3600 ? `${Math.round(s / 360) / 10} h` : s >= 60 ? `${Math.round(s / 60)} min` : `${s} s`;
}
const AU_DAYS = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };
function auCond(hass, c) {
  if (!c || typeof c !== "object") return "";
  const t = c.condition, who = auNames(hass, c) || "something";
  if (c.alias) return c.alias;
  if (t === "state") { const v = auList(c.state)[0]; return v === "not_home" ? `${who} is away` : v === "home" ? `${who} is home` : `${who} is ${auHuman(v).toLowerCase()}`; }
  if (t === "numeric_state") return `${who} is ${c.above != null ? `above ${c.above}` : `below ${c.below}`}`;
  if (t === "sun") return c.after === "sunset" && c.before === "sunrise" ? "It's dark outside" : c.after === "sunrise" && c.before === "sunset" ? "It's light outside"
    : c.after ? `It's after ${c.after}` : `It's before ${c.before}`;
  if (t === "time") {
    const days = auList(c.weekday);
    if (days.length) { const wk = ["mon", "tue", "wed", "thu", "fri"]; return days.length === 5 && wk.every((d) => days.includes(d)) ? "It's a weekday"
      : days.length === 2 && days.includes("sat") && days.includes("sun") ? "It's the weekend" : `It's ${days.map((d) => AU_DAYS[d] || d).join(" or ")}`; }
    return c.after && c.before ? `It's between ${auTime(c.after)} and ${auTime(c.before)}` : c.after ? `It's after ${auTime(c.after)}` : `It's before ${auTime(c.before)}`;
  }
  if (t === "zone") return `${who} is in ${auNames(hass, { entity_id: c.zone })}`;
  if (t === "trigger") return "It was started a certain way";
  if (t === "template") return "A custom check passes";
  if (t === "and" || t === "or") { const xs = auList(c.conditions).map((x) => auCond(hass, x)).filter(Boolean); return xs.join(t === "and" ? ", and " : ", or "); }
  if (t === "not") return `Not: ${auList(c.conditions).map((x) => auCond(hass, x)).join(", ")}`;
  return auHuman(t);
}
// Each step of its actions, as a row: what it does, a quiet line when it only sometimes happens, and the device it touches
const auLow = (s) => String(s).replace(/^(It's|It was|A |Not:)/, (x) => x.charAt(0).toLowerCase() + x.slice(1));
function auRows(hass, acts, only) {
  const rows = [];
  for (const a of auList(acts)) {
    if (!a || a.enabled === false) continue;
    if (a.delay != null) { const prev = rows[rows.length - 1]; if (prev) prev.sub = [prev.sub, `Then waits ${auDur(a.delay)}`].filter(Boolean).join(" · "); continue; }
    if (a.if) { const when = auList(a.if).map((c) => auCond(hass, c)).join(", "); rows.push(...auRows(hass, a.then, `Only if ${auLow(when)}`)); continue; }
    if (a.choose) { auList(a.choose).forEach((o) => rows.push(...auRows(hass, o.sequence, `Only if ${auLow(auList(o.conditions).map((c) => auCond(hass, c)).join(", "))}`))); continue; }
    if (a.sequence || a.parallel) { rows.push(...auRows(hass, a.sequence || a.parallel, only)); continue; }
    if (a.stop) continue;
    const ch = auChanges(hass, { actions: [a] });
    rows.push({ text: a.alias || auAction(hass, a), sub: only || "", tile: auTiles(hass, ch, 1) || `<span class="ak-d"><span class="ak-i"><ha-icon icon="mdi:flash"></ha-icon></span></span>` });
  }
  return rows;
}
const AU_RESULT = { finished: ["check-circle", "Finished"], failed_conditions: ["minus-circle-outline", "Stopped: a condition wasn't met"], failed_single: ["minus-circle-outline", "Skipped: it was already running"],
  error: ["alert-circle", "Stopped with an error"], aborted: ["minus-circle-outline", "Stopped early"], cancelled: ["minus-circle-outline", "Cancelled"], running: ["play-circle", "Running now"] };
function openAutoDialog(host, id, areaName) {
  const prev = document.querySelector("hsc-dialog-root"); if (prev) prev.remove();
  const root = document.createElement("hsc-dialog-root"), sh = root.attachShadow({ mode: "open" });
  const h = () => host._h;
  sh.innerHTML = `<style>${MI_CSS}${SS_CSS}${AU_CSS}${AU_CARD_CSS}
    .ss-sheet { --au: var(--hsc-automation-color, #6b5bd2); }
    .ak-host.running .ss-head .ak-g { color: var(--au); background: color-mix(in srgb, var(--au) 20%, transparent); }
    .ak-host.attention .ss-head .ak-g { color: var(--warning-color, #ffa600); background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, transparent); }
    .ad-b { overflow-y:auto; padding:4px 20px 20px; display:grid; gap:22px; border-top:1px solid var(--edge); padding-top:18px; }
    .ad-b h3 { margin:0 0 10px; font-size:13px; font-weight:500; color: var(--sub); }
    .ad-r { display:flex; align-items:center; gap:12px; min-height:36px; } .ad-r + .ad-r { margin-top:10px; }
    .ad-r .ak-d { padding:0; background:none; } .ad-r .ak-i { width:36px; height:36px; border-radius:12px; --mdc-icon-size:20px; } .ad-r .ak-i svg { width:24px; height:24px; }
    .ad-r span.t { display:grid; gap:2px; font-size:15px; line-height:20px; } .ad-r small { font-size:13px; color: var(--sub); }
    .ad-last { padding:14px 16px; border-radius:20px; border:1px solid var(--edge); display:flex; align-items:center; gap:10px; font-size:14px; --mdc-icon-size:20px; }
    .ad-f { display:flex; gap:8px; flex-wrap:wrap; padding:12px 16px 16px; border-top:1px solid var(--edge); }
    .ad-f button { height:44px; padding:0 18px; border-radius:22px; font-size:14px; font-weight:600; display:inline-flex !important; align-items:center; }
    .ad-f .p { background: var(--txt); color: var(--card); } .ad-f .s { background: var(--well); } .ad-f .l { color: var(--primary-color); padding:0 12px; }
  </style>
  <div class="mi in"><div class="ss-sheet" role="dialog" aria-modal="true" aria-labelledby="ad-t" tabindex="-1">
    <header class="ss-head"><span class="ak-g"><ha-icon></ha-icon></span><div style="min-width:0"><h2 id="ad-t"></h2><small></small></div>
      <button class="mi-ib" data-close aria-label="Close" title="Close">${miIcon("close")}</button></header>
    <div class="ad-b"></div><div class="ad-f"></div></div></div>`;
  const $ = (s) => sh.querySelector(s);
  let sig = "";
  function render() {
    const hs = h(), st = hs && hs.states[id]; if (!st) return;
    const cfg = AU_CFG.get(id) || {}, tr = (AU_TRACE.get(id) || {}).last;
    const s2 = JSON.stringify([st.state, st.attributes.current, st.attributes.last_triggered, !!AU_CFG.get(id), tr && tr.run_id]);
    if (s2 === sig) return; sig = s2;
    const status = auStatus(hs, id, AU_CFG.get(id), areaName), trig = auList(cfg.triggers || cfg.trigger).filter((x) => x && x.enabled !== false);
    $(".ss-sheet").className = `ss-sheet ak-host ${status.tone}`;
    $(".ss-head .ak-g ha-icon").setAttribute("icon", "mdi:" + auGlyph(hs, trig[0]));
    $("#ad-t").textContent = status.name;
    $(".ss-head small").textContent = st.state === "off" ? "Turned off" : st.attributes.last_triggered ? `Last ran ${miAgo(st.attributes.last_triggered)}` : "Hasn't run yet";
    const row = (r) => `<div class="ad-r">${r.tile}<span class="t"><span>${esc(r.text)}</span>${r.sub ? `<small>${esc(r.sub)}</small>` : ""}</span></div>`;
    const glyphTile = (t) => `<span class="ak-d"><span class="ak-i"><ha-icon icon="mdi:${auGlyph(hs, t)}"></ha-icon></span></span>`;
    const whens = trig.map((t) => ({ tile: glyphTile(t), text: auTrigger(hs, t) }));
    const conds = auList(cfg.conditions || cfg.condition).filter((c) => c && c.enabled !== false).map((c) => ({ tile: `<span class="ak-d"><span class="ak-i"><ha-icon icon="mdi:filter-outline"></ha-icon></span></span>`, text: auCond(hs, c) }));
    const thens = auRows(hs, cfg.actions || cfg.action);
    const res = tr && (AU_RESULT[tr.state === "running" ? "running" : tr.script_execution] || ["information-outline", auHuman(tr.script_execution)]);
    const col = !res ? "" : res[0] === "check-circle" ? "var(--success-color, #43a047)" : res[0] === "alert-circle" ? "var(--warning-color, #ffa600)" : "var(--sub)";
    $(".ad-b").innerHTML = !AU_CFG.get(id) ? `<div class="au-x">Reading the automation…</div>` : `
      ${whens.length ? `<section><h3>When</h3>${whens.map(row).join("")}</section>` : ""}
      ${conds.length ? `<section><h3>Only if</h3>${conds.map(row).join("")}</section>` : ""}
      ${thens.length ? `<section><h3>Then</h3>${thens.map(row).join("")}</section>` : ""}
      ${cfg.description ? `<section><h3>Notes</h3><div style="font-size:14px;line-height:1.5;color:var(--sub)">${esc(cfg.description)}</div></section>` : ""}
      ${res ? `<section><h3>Last time, ${esc(miAgo(st.attributes.last_triggered || (tr.timestamp || {}).start))}</h3><div class="ad-last"><ha-icon icon="mdi:${res[0]}" style="color:${col}"></ha-icon><span>${esc(res[1])}${tr.error ? `: ${esc(String(tr.error).slice(0, 140))}` : ""}</span></div></section>` : ""}`;
    const admin = hs.user && hs.user.is_admin && st.attributes.id;
    $(".ad-f").innerHTML = `<button class="p" data-run>Run now</button><button class="s" data-tog>${st.state === "off" ? "Turn on" : "Turn off"}</button>${admin ? `<button class="l" data-edit>Edit automation</button>` : ""}`;
    auHydrate(sh, hs);
  }
  const sheet = $(".ss-sheet");
  sheet.addEventListener("click", (e) => {
    const t = e.target.closest("[data-close],[data-run],[data-tog],[data-edit]"); if (!t) return;
    const hs = h();
    if (t.hasAttribute("data-close")) return close();
    if (t.hasAttribute("data-run")) return hs.callService("automation", "trigger", { entity_id: id, skip_condition: false });
    if (t.hasAttribute("data-tog")) return hs.callService("automation", "toggle", { entity_id: id });
    if (t.hasAttribute("data-edit")) { close(true); history.pushState(null, "", `/config/automation/edit/${hs.states[id].attributes.id}`); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
  });
  const timer = setInterval(render, 500);
  let closing = false;
  function close(now) {
    if (closing) return; closing = true; clearInterval(timer); document.removeEventListener("keydown", onKey);
    if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) return root.remove();
    $(".mi").classList.remove("in"); $(".mi").classList.add("out"); setTimeout(() => root.remove(), 180);
  }
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  $(".mi").addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
  document.body.appendChild(root);
  render(); sheet.focus();
}

class HscAreaAutomations extends HTMLElement {
  // what it lists the automations of: a room (the room page) or a device (the device dialog's Automations tab)
  set area(a) { if (a !== this._area) { this._area = a; this._type = "area"; this._rid = a; this._sig = null; } }
  set device(d) { if (d !== this._rid) { this._type = "device"; this._rid = d; this._area = null; this._sig = null; } }
  get _key() { return this._type + ":" + this._rid; }
  set hass(h) {
    this._h = h;
    if (!this._rid) return;
    const rel = AU_REL.get(this._key);
    if (!rel || (Date.now() - rel.at > 60000 && !rel.loading)) {
      const next = { at: Date.now(), ids: rel ? rel.ids : null, loading: true };
      AU_REL.set(this._key, next);
      h.callWS({ type: "search/related", item_type: this._type, item_id: this._rid })
        .then((r) => { next.ids = (r && r.automation) || []; }).catch(() => { next.ids = next.ids || []; })
        .finally(() => { next.loading = false; this._sig = null; if (this._h) this.hass = this._h; });
    }
    const ids = ((AU_REL.get(this._key) || {}).ids || []).filter((id) => h.states[id]);
    for (const id of ids) if (!AU_CFG.has(id)) {
      AU_CFG.set(id, null);
      h.callWS({ type: "automation/config", entity_id: id }).then((r) => AU_CFG.set(id, (r && r.config) || {})).catch(() => AU_CFG.set(id, {}))
        .finally(() => { this._sig = null; clearTimeout(this._t); this._t = setTimeout(() => this._h && (this.hass = this._h), 50); });
    }
    if (AU_VIEW === "card") for (const id of ids) auTraceFetch(h, id, () => { this._sig = null; clearTimeout(this._t); this._t = setTimeout(() => this._h && (this.hass = this._h), 50); });
    const sig = JSON.stringify([ids.map((id) => [id, h.states[id].state, h.states[id].attributes.last_triggered, h.states[id].attributes.current, !!AU_CFG.get(id),
      ((AU_TRACE.get(id) || {}).last || {}).script_execution]), AU_FOLD, AU_VIEW, !!this._menu, !!(AU_REL.get(this._key) || {}).ids, AU_VIEW === "card" ? Math.floor(Date.now() / 60000) : 0,
      AU_VIEW === "card" ? ids.map((id) => (AU_CFG.get(id) ? auChanges(h, AU_CFG.get(id)).list.map((e) => h.states[e] && h.states[e].state).join() : "")) : 0]);
    if (sig === this._sig) return;
    this._sig = sig;
    this._draw(ids);
  }
  _draw(ids) {
    const h = this._h;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" }).addEventListener("click", (e) => this._click(e));
    const loaded = !!(AU_REL.get(this._key) || {}).ids, embed = this._type === "device";
    this.style.display = loaded && !ids.length && !embed ? "none" : "";
    const sorted = ids.slice().sort((a, b) => Number(h.states[b].state === "on") - Number(h.states[a].state === "on")
      || (h.states[a].attributes.friendly_name || a).localeCompare(h.states[b].attributes.friendly_name || b));
    const info = (id) => {
      const st = h.states[id], cfg = AU_CFG.get(id);
      return { st, cfg, on: st.state === "on", name: st.attributes.friendly_name || id, desc: cfg && cfg.description ? String(cfg.description).trim() : "", used: cfg ? auDevices(h, cfg) : null, last: st.attributes.last_triggered };
    };
    const usedLine = (u) => !u ? "" : !u.length ? "" : u.length <= 2 ? u.map((x) => x.name).join(" and ") : `${u.slice(0, 2).map((x) => x.name).join(", ")} and ${u.length - 2} more`;
    const ran = (t) => (t ? (typeof miAgo === "function" ? miAgo(t) : new Date(t).toLocaleString()) : "never");
    const offTag = `<span class="tag">Off</span>`;
    // tiles: a round icon you can tap to turn it on or off, the name, then the description or what it uses
    const tile = (id) => { const x = info(id);
      return `<div class="ac tile${x.on ? "" : " off"}" role="button" tabindex="0" data-id="${esc(id)}" aria-label="${esc(x.name)}">
        <button class="ti" data-sw="${esc(id)}" role="switch" aria-checked="${x.on}" aria-label="${x.on ? "Turn off" : "Turn on"} ${esc(x.name)}" title="${x.on ? "On: tap to turn off" : "Off: tap to turn on"}"><ha-icon icon="mdi:${x.on ? "robot-happy-outline" : "robot-off-outline"}"></ha-icon></button>
        <div class="tt"><b>${esc(x.name)}</b><small>${esc(x.desc || usedLine(x.used) || (x.cfg ? "" : "…"))}</small></div></div>`; };
    // list: rows in one group
    const row = (id) => { const x = info(id);
      return `<div class="ar${x.on ? "" : " off"}" role="button" tabindex="0" data-id="${esc(id)}" aria-label="${esc(x.name)}"><div class="tt"><b>${esc(x.name)}${x.on ? "" : offTag}</b>
        ${x.desc ? `<small>${esc(x.desc)}</small>` : ""}${x.used && x.used.length ? `<small class="u"><ha-icon icon="mdi:devices"></ha-icon>${esc(usedLine(x.used))}</small>` : ""}</div><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></div>`; };
    // faces: the devices it uses, drawn and overlapping, over its name and description
    const face = (id) => { const x = info(id), ds = (x.used || []).filter((u) => u.d).slice(0, 4);
      const pics = ds.map((u) => { const e = devEntities(h, u.d)[0], art = e && typeof devArt === "function" ? devArt(h, u.d, e, 26) : ""; return `<span class="fc" title="${esc(u.name)}">${art || `<ha-icon icon="mdi:devices"></ha-icon>`}</span>`; }).join("");
      const more = (x.used || []).length - ds.length;
      return `<div class="ac face${x.on ? "" : " off"}" role="button" tabindex="0" data-id="${esc(id)}" aria-label="${esc(x.name)}">
        <div class="fs">${pics || `<span class="fc"><ha-icon icon="mdi:robot-outline"></ha-icon></span>`}${more > 0 ? `<span class="fc n">+${more}</span>` : ""}${x.on ? "" : offTag}</div>
        <div class="tt"><b>${esc(x.name)}</b>${x.desc ? `<small>${esc(x.desc)}</small>` : x.used && x.used.length ? `<small>${esc(usedLine(x.used))}</small>` : ""}</div></div>`; };
    // timeline: most recent run first, the time on the left of a rail
    const step = (id) => { const x = info(id);
      return `<div class="tl${x.on ? "" : " off"}" role="button" tabindex="0" data-id="${esc(id)}" aria-label="${esc(x.name)}"><time>${esc(x.last ? ran(x.last) : "Never")}</time><i></i>
        <div class="tt"><b>${esc(x.name)}${x.on ? "" : offTag}</b>${x.used && x.used.length ? `<small>${esc(usedLine(x.used))}</small>` : x.desc ? `<small>${esc(x.desc)}</small>` : ""}</div></div>`; };
    // card: the automation card (F), problems first, then running, then the rest, turned off last
    const areaName = this._areaName();
    const RANK = { attention: 0, running: 1, normal: 2, off: 3 };
    const stat = new Map(ids.map((id) => [id, auStatus(h, id, AU_CFG.get(id), areaName)]));
    const card = (id) => { const x = stat.get(id), cfg = AU_CFG.get(id), trig = cfg ? auList(cfg.triggers || cfg.trigger).filter((t) => t && t.enabled !== false) : [];
      return `<div class="ak ${x.tone}" role="button" tabindex="0" data-id="${esc(id)}" aria-label="${esc(`${x.name}: ${x.line}`)}">
        <span class="ak-g"><ha-icon icon="mdi:${auGlyph(h, trig[0])}"></ha-icon>${x.badge ? `<span class="ak-b"><ha-icon icon="mdi:${x.badge}"></ha-icon></span>` : ""}</span>
        <div class="ak-bot"><div class="ak-t"><b>${esc(x.name)}</b><small>${esc(x.line)}</small></div>${cfg ? auTiles(h, auChanges(h, cfg)) : ""}</div></div>`; };
    const byStatus = ids.slice().sort((a, b) => RANK[stat.get(a).tone] - RANK[stat.get(b).tone] || stat.get(a).name.localeCompare(stat.get(b).name));
    const view = AU_VIEW, order = view === "card" ? byStatus : view === "timeline" ? ids.slice().sort((a, b) => String(h.states[b].attributes.last_triggered || "").localeCompare(String(h.states[a].attributes.last_triggered || ""))) : sorted;
    const body = !loaded ? `<div class="au-x">Looking for automations…</div>` : !ids.length ? `<div class="au-x">No automation uses this device yet.</div>` : view === "list" ? `<div class="al">${order.map(row).join("")}</div>`
      : view === "timeline" ? `<div class="atl">${order.map(step).join("")}</div>` : `<div class="au-g ${view}">${order.map(view === "card" ? card : view === "faces" ? face : tile).join("")}</div>`;
    const active = ids.filter((id) => h.states[id].state === "on").length, attn = ids.filter((id) => stat.get(id).tone === "attention").length;
    this.shadowRoot.innerHTML = `<style>${AU_CSS}${AU_CARD_CSS}</style><section class="au${AU_FOLD && !embed ? " folded" : ""}${view === "card" ? " plain" : ""}${embed ? " embed" : ""}">
      <div class="au-hr"><button class="au-h" data-fold aria-expanded="${!AU_FOLD}"><span class="ic"><ha-icon icon="mdi:robot-outline"></ha-icon></span>Automations
        <span class="c">${!loaded ? "" : view === "card" ? (attn ? `${attn} need${attn > 1 ? "" : "s"} attention` : String(ids.length)) : `${ids.length}${active < ids.length ? ` · ${active} on` : ""}`}</span><ha-icon class="ch" icon="mdi:chevron-down"></ha-icon></button>
        ${embed && h.user && h.user.is_admin ? `<button class="au-new" data-new title="Start an automation with this device: pick what it should react to or do"><ha-icon icon="mdi:plus"></ha-icon>New</button>` : ""}
        <button class="au-m" data-menu aria-haspopup="menu" aria-expanded="${!!this._menu}" aria-label="View options" title="View options"><ha-icon icon="mdi:dots-vertical"></ha-icon></button>
        ${this._menu ? `<div class="au-pop" role="menu"><small>Show as · prototype</small>${AU_VIEWS.map(([k, l, d]) => `<button role="menuitemradio" aria-checked="${k === view}" data-view="${k}"><span class="ck">${k === view ? `<ha-icon icon="mdi:check"></ha-icon>` : ""}</span><span><b>${l}</b><small>${d}</small></span></button>`).join("")}</div>` : ""}</div>
      <div class="au-b"><div class="au-w">${body}</div></div></section>`;
    if (view === "faces" && typeof artCss === "function") artCss(this.shadowRoot);
    if (view === "card") auHydrate(this.shadowRoot, h);
  }
  _click(e) {
    const h = this._h, t = e.target;
    if (t.closest("[data-menu]")) { this._menu = !this._menu; this._sig = null; this.hass = h; return; }
    const vb = t.closest("[data-view]");
    if (vb) { AU_VIEW = vb.dataset.view; try { localStorage.setItem("hsc-autos-view2", AU_VIEW); } catch (_) {} this._menu = false; this._sig = null; this.hass = h; return; }
    if (this._menu) { this._menu = false; this._sig = null; this.hass = h; }
    if (t.closest("[data-new]")) {  // the device's own page: Home Assistant's way to start an automation from a device's triggers and actions
      history.pushState(null, "", `/config/devices/device/${this._rid}`); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      this.dispatchEvent(new CustomEvent("hsc-leave", { bubbles: true, composed: true })); return;
    }
    if (t.closest("[data-fold]")) { if (this._type === "device") return; AU_FOLD = !AU_FOLD; try { localStorage.setItem("hsc-autos-folded", AU_FOLD ? "1" : "0"); } catch (_) {} this._sig = null; this.hass = h; return; }
    const sw = t.closest("[data-sw]");
    if (sw) { e.stopPropagation(); return h.callService("automation", "toggle", { entity_id: sw.dataset.sw }); }
    const c = t.closest("[data-id]"); if (!c) return;
    if (AU_VIEW === "card") return openAutoDialog(this, c.dataset.id, this._areaName());
    const st = h.states[c.dataset.id], aid = st && st.attributes.id;
    if (aid && h.user && h.user.is_admin) { history.pushState(null, "", `/config/automation/edit/${aid}`); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
    else this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: c.dataset.id }, bubbles: true, composed: true }));
  }
  _areaName() {
    const h = this._h, d = this._type === "device" && h.devices && h.devices[this._rid], a = this._type === "area" ? this._area : d && d.area_id;
    return (a && h.areas && h.areas[a] && h.areas[a].name) || "";
  }
  connectedCallback() {
    if (this._kd) return;
    this._kd = (e) => { if ((e.key === "Enter" || e.key === " ") && e.composedPath()[0].classList && e.composedPath()[0].dataset && e.composedPath()[0].dataset.id) { e.preventDefault(); e.composedPath()[0].click(); } };
    this.addEventListener("keydown", this._kd);
  }
}
if (!customElements.get("hsc-area-automations")) customElements.define("hsc-area-automations", HscAreaAutomations);

// ---- src/40-device-card.js
// ---------------------------------------------------------------------------
// Device card: one card per device. Main entity with its own control, up to two more readings,
// and a tap that opens the whole device (every entity as a chip).
const ROW_RANK = ["power", "energy", "temperature", "humidity", "battery", "illuminance", "carbon_dioxide", "pm25", "voltage", "current"];
function devEntities(hass, key) {
  if (!hass.devices[key]) return hass.states[key] ? [key] : [];
  return Object.values(hass.entities).filter((e) => e.device_id === key && !e.hidden && hass.states[e.entity_id]).map((e) => e.entity_id);
}
// The device's pending updates (firmware, mostly): its update entities that are on, hidden ones included
function hscUpdates(hass, key) {
  if (!hass.devices || !hass.devices[key]) return [];
  return Object.values(hass.entities).filter((e) => e.device_id === key && e.entity_id.startsWith("update.") && hass.states[e.entity_id] && hass.states[e.entity_id].state === "on").map((e) => hass.states[e.entity_id]);
}
function devName(hass, key, fallbackId) {
  const d = hass.devices[key];
  if (d) return d.name_by_user || d.name;
  const st = hass.states[fallbackId || key];
  return st ? st.attributes.friendly_name || st.entity_id : key;
}
function shortName(hass, id, dname) {
  const st = hass.states[id];
  const full = (st && st.attributes.friendly_name) || id;
  if (dname && full.startsWith(dname)) {
    const rest = full.slice(dname.length).trim();
    if (rest) return rest.charAt(0).toUpperCase() + rest.slice(1);
  }
  const dc = st && st.attributes.device_class;
  return full === dname && dc ? dc.charAt(0).toUpperCase() + dc.slice(1).replace(/_/g, " ") : full;
}
// How many decimals a sensor shows: its display precision when one is set (entity settings), else a sensible default:
// none for percentages (battery, humidity) and big numbers, one from 10 up, two below. null: not a number
function hscPrecision(hass, st) {
  if (!st || !["sensor", "number", "input_number"].includes(domainOf(st.entity_id))) return null;
  const n = Number(st.state); if (st.state === "" || !isFinite(n)) return null;
  const reg = hass.entities && hass.entities[st.entity_id];
  if (reg && typeof reg.display_precision === "number") return reg.display_precision;
  const u = st.attributes.unit_of_measurement || "", a = Math.abs(n);
  return u === "%" || st.attributes.device_class === "battery" || a >= 100 ? 0 : a >= 10 ? 1 : 2;
}
// a state as Home Assistant words it, with numbers cut to their precision (some integrations send 87.4718231 %)
const fstate = (hass, st) => {
  const dp = hscPrecision(hass, st);
  const s2 = dp == null ? st : { ...st, state: String(Math.round(Number(st.state) * 10 ** dp) / 10 ** dp) };
  return hass.formatEntityState ? hass.formatEntityState(s2) : s2.state;
};
function areaNameOf(hass, id) { const a = entityArea(hass, id); return a && hass.areas && hass.areas[a] ? hass.areas[a].name : ""; }
function controlType(st) {
  const d = domainOf(st.entity_id), a = st.attributes;
  if (st.state === "unavailable") return null;
  if (["light", "switch", "fan", "input_boolean", "siren"].includes(d)) return "toggle";
  if (d === "lock") return "lock";
  if (d === "climate" && typeof a.temperature === "number") return "climate";
  if (d === "media_player" && ["playing", "paused", "idle", "on"].includes(st.state)) return "media";
  if (d === "cover") return "cover";
  return null;
}
// ---------------------------------------------------------------------------
// Devices with more to offer than a control or a reading show it: a camera its live picture and a player what it plays,
// in place of the device's drawing; a voice assistant what it is doing, in a window on the card's right.
function devPanel(hass, key, mainId) {
  const sts = devEntities(hass, key).map((id) => hass.states[id]).filter(Boolean), of = (d) => sts.filter((x) => domainOf(x.entity_id) === d);
  const cams = of("camera"), main = hass.states[mainId];
  if (main && domainOf(mainId) === "camera") return { kind: "camera", st: main };
  const playing = of("media_player").find((x) => ["playing", "paused", "buffering"].includes(x.state) && (x.attributes.media_title || x.attributes.entity_picture || x.attributes.app_name));
  if (playing) return { kind: "media", st: playing };
  const sat = of("assist_satellite")[0];
  if (sat) return { kind: "voice", st: sat };
  if (cams.length) return { kind: "camera", st: cams.find((x) => x.state !== "unavailable") || cams[0] };
  return null;
}
// The corner marks, most urgent first, two at most
const HSC_COLOR_MODES = ["hs", "rgb", "rgbw", "rgbww", "xy"];
function hscKelvin(k) {  // a white light's colour temperature, as a colour
  const t = Math.max(0, Math.min(1, (k - 2000) / 4500));
  const mix = (a, b) => Math.round(a + (b - a) * t);
  return `rgb(${mix(255, 214)}, ${mix(166, 230)}, ${mix(87, 255)})`;
}
function devCorner(hass, key, mainId) {
  const sts = devEntities(hass, key).map((id) => hass.states[id]).filter(Boolean), out = [];
  const dc = (x) => x.attributes.device_class, d = (x) => domainOf(x.entity_id), main = hass.states[mainId];
  const prob = sts.find((x) => d(x) === "binary_sensor" && dc(x) === "problem" && x.state === "on");
  if (prob || (main && main.state === "jammed") || (main && d(main) === "vacuum" && main.state === "error"))
    out.push({ icon: "mdi:alert-circle", color: "var(--error-color, #db4437)", title: prob ? `Problem: ${prob.attributes.friendly_name || prob.entity_id}` : `${main.attributes.friendly_name || ""}: ${main.state}` });
  const bat = sts.find((x) => d(x) === "sensor" && dc(x) === "battery" && !isNaN(parseFloat(x.state)));
  const batLow = sts.find((x) => d(x) === "binary_sensor" && dc(x) === "battery" && x.state === "on");
  if (bat && parseFloat(bat.state) <= 20) out.push({ icon: "mdi:battery-alert-variant-outline", text: `${Math.round(parseFloat(bat.state))}%`, color: parseFloat(bat.state) <= 10 ? "var(--error-color, #db4437)" : "var(--warning-color, #ffa600)", title: `Battery ${Math.round(parseFloat(bat.state))}%` });
  else if (batLow) out.push({ icon: "mdi:battery-alert-variant-outline", color: "var(--warning-color, #ffa600)", title: "Battery low" });
  const conn = sts.find((x) => d(x) === "binary_sensor" && dc(x) === "connectivity" && x.state === "off");
  if (conn) out.push({ icon: "mdi:wifi-off", title: "Not connected" });
  const ups = hscUpdates(hass, key);
  if (ups.length) { const a = ups[0].attributes; out.push({ icon: "mdi:arrow-up-bold", color: "var(--primary-color, #03a9f4)", title: `Update available${a.latest_version ? `: ${a.installed_version || "?"} → ${a.latest_version}` : ""}` }); }
  if (main && main.state !== "unavailable") {
    const a = main.attributes, dm = d(main);
    if (dm === "light" && main.state === "on") {
      if (HSC_COLOR_MODES.includes(a.color_mode) && Array.isArray(a.rgb_color)) out.push({ dot: `rgb(${a.rgb_color.join(",")})`, title: `Colour: rgb ${a.rgb_color.join(", ")}` });
      else if (a.color_mode === "color_temp" && a.color_temp_kelvin) out.push({ dot: hscKelvin(a.color_temp_kelvin), title: `White, ${a.color_temp_kelvin} K` });
    }
    if (dm === "climate" && ["heating", "cooling", "drying", "preheating", "defrosting"].includes(a.hvac_action)) {
      const heat = ["heating", "preheating"].includes(a.hvac_action), cool = a.hvac_action === "cooling";
      out.push({ icon: heat ? "mdi:fire" : cool ? "mdi:snowflake" : "mdi:water-percent", text: a.temperature != null ? `${a.temperature}°` : "", color: heat ? "var(--state-climate-heat-color, #ff8100)" : cool ? "var(--state-climate-cool-color, #2b9af9)" : "var(--state-climate-dry-color, #efbd07)", title: `${a.hvac_action[0].toUpperCase()}${a.hvac_action.slice(1)}${a.temperature != null ? ` to ${a.temperature}°` : ""}` });
    }
    if ((dm === "cover" || dm === "valve") && a.current_position > 0 && a.current_position < 100) out.push({ text: `${a.current_position}%`, title: `Open ${a.current_position}%` });
    if (dm === "fan" && main.state === "on" && a.percentage > 0 && a.percentage < 100) out.push({ icon: "mdi:fan", text: `${a.percentage}%`, title: `Speed ${a.percentage}%` });
    if (dm === "media_player" && a.is_volume_muted) out.push({ icon: "mdi:volume-off", title: "Muted" });
    if (dm === "lock" && main.state === "open") out.push({ icon: "mdi:lock-open-variant", color: "var(--warning-color, #ffa600)", title: "Open" });
  }
  return out.slice(0, 2);
}
function devPanelSig(hass, key, mainId) {
  const p = devPanel(hass, key, mainId); if (!p) return "";
  const a = p.st.attributes;
  return [p.kind, p.st.entity_id, p.st.state, p.kind === "camera" ? !!a.entity_picture : a.entity_picture, a.media_title, a.media_artist, a.media_position].join("|");
}
const HSC_CAMS = new Set();
// Camera pictures on cards refresh every ten seconds while the page is in view. The next picture is fetched first and
// swapped in only once it is there, so the card never shows a gap (that was the flicker); the address comes fresh from
// Home Assistant each time, since its access token rotates.
setInterval(() => {
  if (document.hidden) return;
  const byEnt = new Map();
  for (const img of HSC_CAMS) { if (!img.isConnected) { HSC_CAMS.delete(img); continue; } const k = img.dataset.eid || img.dataset.src; if (!byEnt.has(k)) byEnt.set(k, []); byEnt.get(k).push(img); }
  const h = window.__hscHass;
  for (const [k, imgs] of byEnt) {
    const st = h && h.states[k], u = (st && st.attributes.entity_picture) || imgs[0].dataset.src; if (!u) continue;
    const next = u + (u.includes("?") ? "&" : "?") + "_=" + Math.floor(Date.now() / 10000), pre = new Image();
    pre.onload = () => { for (const img of imgs) img.src = next; };
    pre.src = next;
  }
}, 10000);
function devPanelEl(host, hass, m, p) {
  const el = document.createElement("div"), st = p.st, a = st.attributes, off = ["unavailable", "unknown"].includes(st.state);
  el.className = "dpanel " + p.kind;
  if (p.kind === "camera") {
    if (off || !a.entity_picture) { el.classList.add("none"); el.innerHTML = `<ha-icon icon="mdi:video-off-outline"></ha-icon><small>Offline</small>`; return el; }
    el.innerHTML = `<img alt=""><span class="live"><i></i>${st.state === "recording" ? "Rec" : "Live"}</span>`;
    const img = el.querySelector("img"); img.dataset.src = a.entity_picture; img.src = a.entity_picture; img.decoding = "async";
    img.onerror = () => { el.classList.add("none"); el.innerHTML = `<ha-icon icon="mdi:video-off-outline"></ha-icon><small>No picture</small>`; };
    HSC_CAMS.add(img);
    el.title = `${a.friendly_name || m.name}: live picture`;
    return el;
  }
  if (p.kind === "media") {
    const play = st.state === "playing", dur = +a.media_duration || 0;
    let pos = +a.media_position || 0; if (play && a.media_position_updated_at) pos += (Date.now() - new Date(a.media_position_updated_at).getTime()) / 1000;
    const pct = dur ? Math.max(0, Math.min(1, pos / dur)) : 0;
    el.innerHTML = `${a.entity_picture ? `<img alt="">` : `<div class="eq${play ? " on" : ""}"><i></i><i></i><i></i><i></i><i></i></div><small class="app"></small>`}
      <button class="pp" aria-label="${play ? "Pause" : "Play"}"><ha-icon icon="mdi:${play ? "pause" : "play"}"></ha-icon></button>${dur ? `<span class="prog"><i></i></span>` : ""}`;
    if (a.entity_picture) el.querySelector("img").src = a.entity_picture;
    else el.querySelector(".app").textContent = a.app_name || a.source || "";
    const bar = el.querySelector(".prog i");
    if (bar) { if (play && dur > pos) { bar.style.animation = `hsc-prog ${(dur).toFixed(1)}s linear ${(-pos).toFixed(1)}s forwards`; } else bar.style.transform = `scaleX(${pct.toFixed(3)})`; }
    el.querySelector(".pp").addEventListener("click", (e) => { e.stopPropagation(); hass.callService("media_player", "media_play_pause", { entity_id: st.entity_id }); });
    el.title = [a.media_title, a.media_artist].filter(Boolean).join(" · ");
    return el;
  }
  if (p.kind === "voice") {
    const s = st.state, word = { listening: "Listening", processing: "Thinking", responding: "Speaking" }[s] || (off ? "Offline" : "Ready");
    el.classList.add("v-" + (off ? "off" : s));
    el.innerHTML = `<div class="wave">${"<i></i>".repeat(7)}</div><small>${word}</small>`;
    el.title = `${a.friendly_name || m.name}: ${word}`;
    return el;
  }
  if (p.kind === "map") {
    const r = p.robot, bat = r.attributes.battery_level;
    el.innerHTML = `<img alt=""><span class="live">${esc(fstate(hass, r))}${bat != null ? ` · ${Math.round(bat)}%` : ""}</span>`;
    el.querySelector("img").src = a.entity_picture;
    el.title = `${m.name}: map`;
    return el;
  }
  return el;
}
function deviceModel(hass, key, primaryId) {
  const p = hass.states[primaryId];
  if (!p) return null;
  const dname = devName(hass, key, primaryId);
  const ents = devEntities(hass, key);
  const cat = (id) => hass.entities[id] && hass.entities[id].entity_category;
  const rows = ents.filter((id) => id !== primaryId && !cat(id) && ["sensor", "binary_sensor"].includes(domainOf(id))
      && !["unavailable", "unknown"].includes(hass.states[id].state))
    .sort((a, b) => {
      const ra = ROW_RANK.indexOf(hass.states[a].attributes.device_class), rb = ROW_RANK.indexOf(hass.states[b].attributes.device_class);
      return (ra < 0 ? 99 : ra) - (rb < 0 ? 99 : rb);
    }).slice(0, 2)
    .map((id) => ({ id, label: shortName(hass, id, dname), value: fstate(hass, hass.states[id]) }));
  const pshort = shortName(hass, primaryId, dname);
  const own = pshort && pshort !== dname && !["Light", "Switch"].includes(pshort) ? pshort : "";
  return { key, wide: hscSize(hass, key), upd: hscUpdates(hass, key).length, cm: JSON.stringify(devCorner(hass, key, primaryId)), ps: devPanelSig(hass, key, primaryId), id: primaryId, name: dname, area: areaNameOf(hass, primaryId), state: (own ? own + " · " : "") + fstate(hass, p),
           raw: p.state, target: p.attributes.temperature, color: activeColor(p), control: controlType(p), rows, count: ents.length,
           off: p.state === "unavailable" };
}
function makeControl(host, st, big) {
  const hass = host._hass, type = controlType(st);
  if (!type) return null;
  const d = domainOf(st.entity_id), id = st.entity_id, call = (dom, svc, data = {}) => host._hass.callService(dom, svc, { entity_id: id, ...data });
  const stop = (fn) => (e) => { e.stopPropagation(); fn(e); };
  let el;
  if (type === "toggle") {
    el = document.createElement("button");
    el.className = "ctl tgl" + (st.state === "on" ? " on" : "");
    el.setAttribute("aria-label", st.state === "on" ? "Turn off" : "Turn on");
    el.innerHTML = `<span class="knob"></span>`;
    el.style.setProperty("--tgl", activeColor({ ...st, state: "on" }) || "var(--primary-color)");
    el.addEventListener("click", stop(() => call(d, "toggle")));
  } else if (type === "climate") {
    el = document.createElement("div");
    el.className = "ctl step";
    const t = st.attributes.temperature, step = st.attributes.target_temp_step || 0.5;
    el.innerHTML = `<button aria-label="Lower">−</button><span>${fmt(t)}°</span><button aria-label="Raise">+</button>`;
    const [minus, plus] = el.querySelectorAll("button");
    minus.addEventListener("click", stop(() => call("climate", "set_temperature", { temperature: Math.round((t - step) * 10) / 10 })));
    plus.addEventListener("click", stop(() => call("climate", "set_temperature", { temperature: Math.round((t + step) * 10) / 10 })));
    el.addEventListener("click", (e) => e.stopPropagation());
  } else {
    el = document.createElement("button");
    el.className = "ctl round";
    let icon = "mdi:gesture-tap", label = "";
    if (type === "lock") { const locked = st.state === "locked"; icon = locked ? "mdi:lock" : "mdi:lock-open-variant"; label = locked ? "Locked" : "Lock";
      el.style.color = locked ? "var(--state-lock-locked-color, #43a047)" : COLOR.unlocked;
      el.addEventListener("click", stop(() => (locked ? openMoreInfo(host, id) : call("lock", "lock")))); }
    if (type === "media") { const playing = st.state === "playing"; icon = playing ? "mdi:pause" : "mdi:play"; label = playing ? "Pause" : "Play";
      el.style.color = COLOR.media; el.addEventListener("click", stop(() => call("media_player", "media_play_pause"))); }
    if (type === "cover") { const open = st.state === "open" || st.state === "opening"; icon = open ? "mdi:arrow-down" : "mdi:arrow-up"; label = open ? "Close" : "Open";
      el.style.color = "var(--state-cover-active-color, #9c27b0)"; el.addEventListener("click", stop(() => call("cover", open ? "close_cover" : "open_cover"))); }
    el.setAttribute("aria-label", label);
    el.innerHTML = `<ha-icon icon="${icon}"></ha-icon>`;
  }
  if (big) el.classList.add("big");
  return el;
}
const DEVICE_CSS = `
  :host { font-family: ${HSC_FONT}; }
  /* half-column tracks: a card spans two, a wide one four, a narrow one one; the others fill in around them */
  .dgrid { display:grid; gap:12px; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-flow: row dense; }
  .dgrid > * { grid-column: span 2; } .dgrid > .dcard2.wide { grid-column: span 4; } .dgrid > .dcard2.narrow { grid-column: span 1; }
  .rows2 > .dcard2, .rows2 > .dcard2.wide, .rows2 > .dcard2.narrow { grid-column:auto; }
  /* tall: two rows high, the gap between them included (a camera, a cover) */
  .dgrid > .dcard2.tall { grid-row: span 2; } .dcard2.dcard2.tall { height:276px; } .rows2 > .dcard2.tall { grid-row:auto; height:132px; }
  /* narrow: the drawing and the name; the rest is in its sheet */
  /* same padding, drawing, type and button as any card: only narrower */
  .dcard2.narrow .dbot > .sc, .dcard2.narrow .dbot > .rv, .dcard2.narrow .dcorner, .dcard2.narrow .darea { display:none; }
  /* narrow keeps a word of state under the name: "Open", "Dry", coloured when it wants a look */
  .dcard2.narrow .ds { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .dcard2.narrow .ds .dlead { display:none; }
  .dcard2.narrow.alert .ds { color: var(--nc, var(--warning-color, #ffa600)); font-weight:600; }
  /* narrow keeps its action button too, where every card has it: bottom right, beside the name (the name stops short of it);
     a card too narrow for the name and the button side by side has it in the drawing's place instead */
  .dcard2.narrow > .sc.one { display:flex; position:absolute; bottom:16px; right:16px; z-index:2; }
  .dcard2.narrow.hasone .dbot { padding-right:56px; }
  @container (max-width: 104px) {
    .dcard2.narrow.hasone .dtop2, .dcard2.narrow.hasone .dlive { visibility:hidden; }
    .dcard2.narrow > .sc.one { bottom:auto; top:16px; right:auto; left:16px; }
    .dcard2.narrow.hasone .dbot { padding-right:0; }
  }
  @container (min-width: 520px) { .dgrid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
  /* list: a row per device (the drawing, name and state, its button), one column on a phone, more side by side when there is room */
  .dgrid.list, .grid.list { grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)) !important; grid-auto-flow: row !important; gap:8px 12px; }
  .dcard2.row { height:auto; min-height:68px; padding:10px 12px 10px 14px; flex-direction:row; align-items:center; gap:12px; grid-column:auto !important; grid-row:auto !important; }
  .dcard2.row .dtop2 { flex:none; } .dcard2.row .dart svg { width:40px; height:40px; } .dcard2.row .dglyph.lg { --mdc-icon-size:32px; }
  .dcard2.row .dbot { flex:1; align-items:center; margin:0; }
  .dcard2.row .dcorner, .dcard2.row .dbot > .sc:not(.one) { display:none; }
  .dcard2.row .rv { align-self:center; }
  @container (min-width: 860px) { .dgrid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
  @container (min-width: 1150px) { .dgrid { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
  @container (max-width: 519px) {
    .dgrid.rows2 { grid-template-columns:none; grid-template-rows:repeat(2, auto); grid-auto-flow:column; grid-auto-columns: 86%;
                   overflow-x:auto; overflow-y:hidden; scroll-snap-type:x mandatory; scrollbar-width:none; overscroll-behavior-x:contain; }
    .dgrid.rows2::-webkit-scrollbar { display:none; }
    .dgrid.rows2 > * { scroll-snap-align:start; }
  }
  .dcard { box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; gap:10px; padding:12px; min-width:0; position:relative;
           border-radius:16px; background: var(--ha-card-background, var(--card-background-color, #fff)); border: 1px solid var(--divider-color, #e0e0e0); }
  .dcard:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .03); }
  .dcard.off { opacity:.55; }
  .dtop { display:flex; align-items:center; gap:12px; min-width:0; }
  .dic { width:40px; height:40px; border-radius:20px; flex:none; display:flex; align-items:center; justify-content:center; position:relative;
         color: var(--state-inactive-color, #8a8a8a); --mdc-icon-size:24px; overflow:hidden; }
  .dic::before { content:""; position:absolute; inset:0; background: currentColor; opacity:.18; }
  .dt { flex:1; min-width:0; }
  .da { font-size:12px; line-height:16px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .dn { font-size:16px; font-weight:500; line-height:22px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ds { font-size:13px; line-height:18px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .drows { border-top:1px solid var(--divider-color, #e0e0e0); padding-top:6px; display:flex; flex-direction:column; }
  .drow { display:flex; justify-content:space-between; gap:12px; font-size:13px; line-height:24px; min-width:0; }
  .drow .l { color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .drow .v { color: var(--secondary-text-color); white-space:nowrap; }
  .dmore { position:absolute; right:12px; bottom:10px; font-size:12px; color: var(--secondary-text-color); }
  .ctl { flex:none; }
  button.ctl, .ctl button { all:unset; box-sizing:border-box; cursor:pointer; }
  .tgl { width:48px; height:28px; border-radius:14px; padding:3px; background: rgba(var(--rgb-primary-text-color, 0,0,0), .15); display:flex; transition: background .2s; }
  .tgl .knob { width:22px; height:22px; border-radius:11px; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.3); transition: transform .2s; }
  .tgl.on { background: var(--tgl); } .tgl.on .knob { transform: translateX(20px); }
  .tgl.big { width:64px; height:36px; border-radius:18px; } .tgl.big .knob { width:30px; height:30px; border-radius:15px; } .tgl.big.on .knob { transform: translateX(28px); }
  .round { width:40px; height:40px; border-radius:20px; display:flex; align-items:center; justify-content:center; position:relative; overflow:hidden; --mdc-icon-size:22px; }
  .round::before { content:""; position:absolute; inset:0; background: currentColor; opacity:.15; }
  .round.big { width:56px; height:56px; border-radius:28px; --mdc-icon-size:28px; }
  .step { display:flex; align-items:center; gap:4px; padding:3px; border-radius:20px; background: rgba(var(--rgb-primary-text-color, 0,0,0), .06);
          font-size:14px; font-weight:500; color: var(--primary-text-color); }
  .step button { width:30px; height:30px; border-radius:15px; display:flex; align-items:center; justify-content:center; font-size:18px;
                 background: var(--card-background-color, #fff); color: ${"var(--state-climate-heat-color, #ff8100)"}; }
  .step.big { font-size:20px; padding:4px; gap:10px; border-radius:26px; } .step.big button { width:44px; height:44px; border-radius:22px; font-size:24px; }
${D01_CSS}`;
// Extra readings under the main state. Off for now: the code stays so it can come back.
const SHOW_DEVICE_ROWS = false;
// Row of up to three shortcuts at the bottom of the card. Off: the card now has one shortcut next to the name.
const SHOW_SHORTCUT_ROW = false;
// The device card is not a tile: the device itself is drawn as a bare glyph (no circle, so it does not read as a toggle),
// and the things you can do sit apart, at the bottom, as shortcuts with their entity icons.
const SHORTCUT_DOMAINS = ["light", "switch", "fan", "cover", "lock", "media_player", "climate", "button", "input_boolean", "siren", "vacuum"];
function deviceGlyph(hass, m) {
  const st = hass.states[m.id], d = domainOf(m.id), dc = st && st.attributes.device_class;
  const byClass = { outlet: "mdi:power-socket-eu", tv: "mdi:television", speaker: "mdi:speaker", garage: "mdi:garage", door: "mdi:door",
    window: "mdi:window-closed-variant", blind: "mdi:blinds", shade: "mdi:roller-shade", curtain: "mdi:curtains", motion: "mdi:motion-sensor",
    temperature: "mdi:thermometer", humidity: "mdi:water-percent", power: "mdi:meter-electric-outline", energy: "mdi:meter-electric-outline" };
  const byDomain = { light: "mdi:ceiling-light-outline", switch: "mdi:power-socket-eu", fan: "mdi:fan", cover: "mdi:blinds", lock: "mdi:lock-smart",
    media_player: "mdi:speaker", climate: "mdi:thermostat", vacuum: "mdi:robot-vacuum", camera: "mdi:cctv", sensor: "mdi:access-point",
    binary_sensor: "mdi:leak", button: "mdi:gesture-tap-button", update: "mdi:chip", siren: "mdi:alarm-light-outline" };
  return byClass[dc] || byDomain[d] || "mdi:devices";
}
function deviceShortcuts(hass, key, primaryId) {
  const cat = (id) => hass.entities[id] && hass.entities[id].entity_category;
  // a main entity picked by the person that has nothing to switch (a CO2 sensor): no button, rather than another entity's
  if (typeof hscMain === "function" && hscMain(hass, key) === primaryId && !SHORTCUT_DOMAINS.includes(domainOf(primaryId))) return [];
  const ids = devEntities(hass, key).filter((id) => SHORTCUT_DOMAINS.includes(domainOf(id)) && !cat(id) && hass.states[id].state !== "unavailable");
  ids.sort((a, b) => Number(b === primaryId) - Number(a === primaryId) || SHORTCUT_DOMAINS.indexOf(domainOf(a)) - SHORTCUT_DOMAINS.indexOf(domainOf(b)));
  return ids.slice(0, 3);
}
function runShortcut(host, key, id) {
  const st = host._hass.states[id], d = domainOf(id), call = (dom, svc, data = {}) => host._hass.callService(dom, svc, { entity_id: id, ...data });
  if (["light", "switch", "fan", "input_boolean", "siren"].includes(d)) return call(d, "toggle");
  if (d === "lock") return st.state === "locked" ? openMoreInfo(host, id) : call("lock", "lock");
  if (d === "media_player") return call("media_player", "media_play_pause");
  if (d === "cover") return call("cover", st.state === "open" || st.state === "opening" ? "close_cover" : "open_cover");
  if (d === "button") return call("button", "press");
  if (d === "vacuum") return call("vacuum", st.state === "cleaning" ? "return_to_base" : "start");
  return openDeviceDialog(host, key, id);
}
const SHORTCUT_CSS = `
  /* The device card (ha-icons): artwork top left, name and state bottom left, the main entity's control bottom right.
     Artwork and control share the state colour; the card opens the more-info sheet, the control switches the device. */
  .dcard2 { box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between; gap:8px; height:132px; padding:16px; min-width:0;
            border-radius:20px; background: var(--ha-card-background, var(--card-background-color, #fff)); border: 1px solid var(--divider-color, #e0e0e0); }
  .dcard2:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 5%, var(--ha-card-background, var(--card-background-color, #fff))); }
  .dcard2:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
  .dcard2.off { opacity:.55; }
  .dhead { display:flex; align-items:flex-start; gap:10px; min-width:0; }
  .dhead .dt { flex:1; min-width:0; }
  .dglyph { flex:none; --mdc-icon-size:36px; color: var(--secondary-text-color); opacity:.75; }
  .dglyph.lg { --mdc-icon-size:40px; align-self:flex-start; opacity:.8; }
  .dart { align-self:flex-start; line-height:0; }
  .dtop2 { display:flex; align-items:flex-start; justify-content:space-between; gap:8px; min-width:0; }
  /* the area of a favorite: a quiet line over its name (not a pill, which reads as a link to the area) */
  .darea { display:flex; min-width:0; font-size:12px; line-height:16px; color: var(--secondary-text-color); }
  .dcard2.witharea { height:140px; }
  /* the device's window: right side, full height; on a narrow card it takes the top right, beside the drawing */
  .dcard2 { position:relative; container-type:inline-size; }
  .dcard2.haspanel { --pw:44%; }
  /* the picture in the drawing's place: a camera's in 16:9 with a live dot, a player's art square with its progress */
  /* a card with a picture behind: legible over any picture */
  .dcard2.hasfeed { overflow:hidden; }
  .dcard2.hasfeed > * { position:relative; z-index:1; }
  .dcard2.hasfeed > .dbg { position:absolute; inset:0; z-index:0; }
  .dbg img { width:100%; height:100%; object-fit:cover; display:block; opacity:1; transition: opacity .45s ease; }
  .dbg.loading img { opacity:0; }
  /* a camera coming on: a soft grain on the card's own surface, and the picture then focuses in, as a lens would */
  .dcard2.hasfeed.feedwait { background: var(--ha-card-background, var(--card-background-color, #fff)) !important; border-color: var(--divider-color, #e0e0e0) !important; color: inherit !important; }
  .hasfeed.feedwait .dn, .hasfeed.feedwait .ds, .hasfeed.feedwait .darea { color: inherit !important; text-shadow:none !important; }
  .hasfeed.feedwait .ds { color: var(--secondary-text-color) !important; }
  .dbg.camera.loading::before { background: color-mix(in srgb, var(--primary-text-color, #212121) 5%, transparent); animation:none; }
  .dbg.camera.loading::after { content:""; position:absolute; inset:-50%; display:block; opacity:.16; mix-blend-mode:multiply; animation: hsc-grain .5s steps(4) infinite;
     background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
  @keyframes hsc-grain { 0% { transform: translate(0,0); } 25% { transform: translate(-6%,4%); } 50% { transform: translate(4%,-6%); } 75% { transform: translate(-3%,-3%); } 100% { transform: translate(5%,5%); } }
  .dbg.camera img:not(.blur) { transition: opacity .3s ease, filter .7s cubic-bezier(.2,.8,.2,1), transform .7s cubic-bezier(.2,.8,.2,1); }
  .dbg.camera.loading img:not(.blur) { filter: blur(14px) brightness(1.15); transform: scale(1.06); }
  .hasfeed.feedwait .dlive { background: color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent); color: var(--secondary-text-color); }
  .hasfeed.feedwait .dlive i { background: var(--secondary-text-color); }
  /* the shimmer while the picture loads */
  .dbg.loading::before { content:""; position:absolute; inset:0; z-index:1;
     background: linear-gradient(100deg, transparent 20%, color-mix(in srgb, #fff 22%, transparent) 50%, transparent 80%) 0 0 / 200% 100%, color-mix(in srgb, var(--primary-text-color, #212121) 10%, var(--ha-card-background, var(--card-background-color, #fff)));
     animation: hsc-shimmer 1.4s ease-in-out infinite; }
  @keyframes hsc-shimmer { from { background-position: 150% 0, 0 0; } to { background-position: -50% 0, 0 0; } }
  /* fills the card: dark, shaded from the foot, white text */
  .dcard2.hasfeed:not(.fit) { border-color:transparent; color:#fff; background:#2a2d31; }
  .dbg:not(.fit)::after { content:""; position:absolute; inset:0; background: linear-gradient(to top, rgba(0,0,0,.72) 0%, rgba(0,0,0,.35) 45%, rgba(0,0,0,0) 70%), linear-gradient(to bottom, rgba(0,0,0,.28), transparent 32%); }
  .dbg.loading:not(.fit):not(.camera)::after { display:none; }
  .dcard2.hasfeed:not(.fit):hover .dbg:not(.loading) img:not(.blur) { filter: brightness(1.06); }  /* the blurred copy stays blurred */
  .hasfeed:not(.fit) .dn, .hasfeed:not(.fit) .ds, .hasfeed:not(.fit) .darea, .hasfeed:not(.fit) .ds * { color:#fff !important; text-shadow: 0 1px 2px rgba(0,0,0,.45); }
  .hasfeed:not(.fit) .ds, .hasfeed:not(.fit) .darea { color: rgba(255,255,255,.85) !important; }
  .hasfeed:not(.fit) .cm { color:#fff; background: rgba(0,0,0,.35); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); } .hasfeed:not(.fit) .cm b { color:#fff; }
  /* another shape: whole, on the right, fading into the card */
  .dbg.fit { left:auto !important; width: var(--fw, 132px); max-width:56%; }
  .dbg:is(.camera, .whole) img:not(.blur) { position:absolute; inset:0; object-fit:contain;
     -webkit-mask-image: linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent), linear-gradient(to right, transparent, #000 8%, #000 92%, transparent); -webkit-mask-composite: source-in;
     mask-image: linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent), linear-gradient(to right, transparent, #000 8%, #000 92%, transparent); mask-composite: intersect; }
  .dbg:is(.camera, .whole) img.blur { position:absolute; inset:0; object-fit:cover; filter: blur(16px) brightness(.7) saturate(1.2); transform: scale(1.2); }
  .dbg.fit img { object-fit:contain; object-position: right center; -webkit-mask-image: linear-gradient(to right, transparent 0%, rgba(0,0,0,.35) 22%, #000 55%), linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent); -webkit-mask-composite: source-in;
     mask-image: linear-gradient(to right, transparent 0%, rgba(0,0,0,.35) 22%, #000 55%), linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent); mask-composite: intersect; }
  .dbg.fit.loading::before { -webkit-mask-image: linear-gradient(to right, transparent, #000 55%); mask-image: linear-gradient(to right, transparent, #000 55%); }
  .dcard2.hasfeed.fit .dbot .dt, .dcard2.hasfeed.fit .dtop2 { max-width:60%; }
  /* the button over a picture: frosted, white */
  .hasfeed .sc.one { --sc:#fff; color:#fff !important; background: rgba(0,0,0,.28) !important; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); }
  .hasfeed .sc.one ha-state-icon { color:#fff !important; }
  .dlive { display:inline-flex; align-items:center; gap:5px; height:24px; padding:0 9px 0 8px; border-radius:12px; font-size:12px; font-weight:600; color:#fff;
           background: rgba(0,0,0,.4); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); }
  .dlive i { width:7px; height:7px; border-radius:50%; background:#ff453a; animation: hsc-blink 2s ease-in-out infinite; }
  .dprog { position:absolute !important; left:16px; right:16px; bottom:6px; z-index:1; height:3px; border-radius:2px; background: rgba(255,255,255,.3); overflow:hidden; }
  .dprog i { display:block; height:100%; background:#fff; transform-origin:left; transform: scaleX(0); }
  .fit .dprog { background: color-mix(in srgb, var(--primary-text-color, #212121) 12%, transparent); } .fit .dprog i { background: var(--state-media_player-active-color, var(--primary-color, #03a9f4)); }
  .dthumb { position:relative; flex:none; height:48px; aspect-ratio:16/9; border-radius:10px; overflow:hidden; background: color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent); }
  .dthumb.media { aspect-ratio:1; }
  .dthumb img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
  .dthumb .dot { position:absolute; top:5px; left:5px; width:7px; height:7px; border-radius:50%; background:#ff453a; box-shadow:0 0 0 2px rgba(255,255,255,.85); animation: hsc-blink 2s ease-in-out infinite; }
  .dthumb .prog { position:absolute; left:0; right:0; bottom:0; height:3px; background: rgba(0,0,0,.35); }
  .dthumb .prog i { display:block; height:100%; background:#fff; transform-origin:left; transform: scaleX(0); }
  .dcard2.haspanel .dtop2, .dcard2.haspanel .dbot { margin-right: calc(var(--pw) - 6px); }
  .dcard2.haspanel .dtop2 { justify-content:flex-start; }
  .dpanel { position:absolute; top:8px; right:8px; bottom:8px; width:var(--pw); border-radius:14px; overflow:hidden; display:grid; place-items:center; align-content:center; gap:4px;
            background: color-mix(in srgb, var(--primary-text-color, #212121) 6%, transparent); color: var(--secondary-text-color); --mdc-icon-size:22px; }
  .dpanel > img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
  .dpanel.map { background:#1f2328; } .dpanel.map > img { object-fit:contain; }
  .dpanel small { font-size:12px; line-height:14px; }
  .dpanel.none { gap:2px; }
  .dpanel .live { position:absolute; left:6px; top:6px; display:flex; align-items:center; gap:4px; padding:2px 7px 2px 6px; border-radius:999px; font-size:11px; font-weight:600; line-height:14px;
                  color:#fff; background: rgba(0,0,0,.45); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
  .dpanel .live i { width:6px; height:6px; border-radius:50%; background:#ff453a; animation: hsc-blink 2s ease-in-out infinite; }
  .dpanel.media::after { content:""; position:absolute; inset:auto 0 0 0; height:50%; background: linear-gradient(transparent, rgba(0,0,0,.45)); pointer-events:none; }
  .dpanel .pp { all:unset; box-sizing:border-box; cursor:pointer; position:absolute; right:6px; bottom:10px; z-index:1; display:grid; place-items:center; width:32px; height:32px; border-radius:50%;
                color:#111; background: rgba(255,255,255,.9); --mdc-icon-size:20px; box-shadow:0 1px 4px rgba(0,0,0,.25); }
  .dpanel .pp:focus-visible { outline:2px solid #fff; }
  .dpanel .prog { position:absolute; left:8px; right:8px; bottom:4px; z-index:1; height:3px; border-radius:2px; background: rgba(255,255,255,.35); overflow:hidden; }
  .dpanel .prog i { display:block; height:100%; background:#fff; transform-origin:left; transform: scaleX(0); }
  .dpanel .eq { display:flex; align-items:flex-end; gap:3px; height:28px; color: var(--state-media_player-active-color, var(--primary-color)); }
  .dpanel .eq i, .dpanel .wave i { width:4px; border-radius:2px; background: currentColor; }
  .dpanel .eq i { height:30%; } .dpanel .eq.on i { animation: hsc-eq 1s ease-in-out infinite alternate; }
  .dpanel .eq i:nth-child(2) { animation-delay:-.4s; } .dpanel .eq i:nth-child(3) { animation-delay:-.7s; } .dpanel .eq i:nth-child(4) { animation-delay:-.2s; } .dpanel .eq i:nth-child(5) { animation-delay:-.9s; }
  .dpanel.media .app { max-width:90%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .dpanel .wave { display:flex; align-items:center; gap:3px; height:30px; color: color-mix(in srgb, var(--primary-text-color, #212121) 30%, transparent); }
  .dpanel .wave i { height:4px; transition: height .3s; }
  .dpanel.voice:not(.v-idle):not(.v-off) .wave { color: var(--primary-color, #03a9f4); }
  .dpanel.v-idle .wave i { animation: hsc-breathe 3s ease-in-out infinite; } .dpanel.v-idle .wave i:nth-child(odd) { animation-delay:-1.5s; }
  .dpanel.v-listening .wave i, .dpanel.v-responding .wave i { animation: hsc-eq .7s ease-in-out infinite alternate; }
  .dpanel.v-responding .wave i { animation-duration:.45s; }
  .dpanel.v-processing .wave i { animation: hsc-dots 1.1s ease-in-out infinite; }
  .dpanel .wave i:nth-child(2) { animation-delay:-.3s !important; } .dpanel .wave i:nth-child(3) { animation-delay:-.6s !important; } .dpanel .wave i:nth-child(4) { animation-delay:-.15s !important; }
  .dpanel .wave i:nth-child(5) { animation-delay:-.45s !important; } .dpanel .wave i:nth-child(6) { animation-delay:-.75s !important; } .dpanel .wave i:nth-child(7) { animation-delay:-.9s !important; }
  @keyframes hsc-eq { from { height:20%; } to { height:100%; } }
  @keyframes hsc-breathe { 0%, 100% { height:4px; } 50% { height:8px; } }
  @keyframes hsc-dots { 0%, 100% { height:4px; opacity:.4; } 50% { height:12px; opacity:1; } }
  @keyframes hsc-blink { 50% { opacity:.3; } }
  @keyframes hsc-prog { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @media (prefers-reduced-motion: reduce) { .dpanel i { animation:none !important; } }
  @container (max-width: 219px) {
    .dcard2.haspanel .dtop2, .dcard2.haspanel .dbot { margin-right:0; }
    .dpanel { left:68px; width:auto; bottom:auto; height: calc(100% - 66px); }
    .dcard2.witharea .dpanel { height: calc(100% - 80px); }
  }
  /* small marks sit with the drawing: a colour dot on its corner, the rest just beside it */
  .dcard2 .dtop2 { justify-content:flex-start; align-items:center; }
  .dartw { position:relative; flex:none; line-height:0; }
  .dartw .cm.dot { position:absolute; right:-6px; bottom:-2px; margin:0; }
  .dcorner { flex:none; display:flex; align-items:center; gap:4px; min-width:0; }
  .cm { flex:none; overflow:hidden; box-sizing:border-box; display:inline-flex; align-items:center; gap:3px; height:22px; padding:0 7px; border-radius:11px; font-size:11px; font-weight:600; line-height:1; white-space:nowrap;
        color: var(--cc); background: color-mix(in srgb, var(--cc) 14%, transparent); --mdc-icon-size:14px; font-variant-numeric:tabular-nums; }
  .cm.ic { width:22px; padding:0; justify-content:center; }
  .cm b { font-weight:600; color: color-mix(in srgb, var(--cc) 70%, var(--primary-text-color, #212121)); }
  .cm.dot { width:12px; height:12px; padding:0; margin:5px; border-radius:50%; background: var(--cc); box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color, #fff)), 0 0 0 3px rgba(0,0,0,.12); }
  .dupd { flex:none; display:grid; place-items:center; width:24px; height:24px; border-radius:50%; background: color-mix(in srgb, var(--primary-color, #03a9f4) 16%, transparent); color: var(--primary-color, #03a9f4); --mdc-icon-size:16px; }
  .darea span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .dbot { display:flex; align-items:flex-end; gap:12px; min-width:0; }
  .dbot .dt { flex:1; min-width:0; }
  .sc.one { flex:none; width:44px; height:44px; padding:0; border-radius:16px; --mdc-icon-size:24px; }
  /* one of the device's other entities, on its card: a chip in the state line, like the chips in the device sheet */
  .dlead { display:inline-flex; align-items:center; gap:4px; max-width:100%; margin-top:2px; padding:1px 8px 1px 4px; border-radius:999px; box-sizing:border-box;
           font-size:12px; line-height:18px; color: var(--primary-text-color); background: color-mix(in srgb, var(--lc, var(--primary-text-color)) 14%, transparent); --mdc-icon-size:14px; }
  .dlead ha-state-icon { flex:none; color: var(--lc, var(--secondary-text-color)); }
  .dlead span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  /* the reading of a read-only main entity, in the button's corner but not shaped like one: plain text, nothing to press */
  /* the unit sits under the value, so the reading stays narrow on a phone's two-column cards */
  .rv { flex:none; display:flex; flex-direction:column; align-items:flex-end; justify-content:flex-end; gap:0; max-width:50%; padding:0 2px 1px; align-self:flex-end;
        color: var(--primary-text-color); overflow:hidden; pointer-events:none; }
  .rv b { max-width:100%; font-size:22px; font-weight:600; line-height:26px; letter-spacing:-.4px; font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .rv small { font-size:12px; line-height:14px; color: var(--secondary-text-color); white-space:nowrap; margin-top:-2px; }
  .rv.txt b { font-size:15px; line-height:20px; letter-spacing:0; color: var(--rvc, var(--secondary-text-color)); }
  .sc.one::before { opacity:.2; }
  .sc.one ha-state-icon { color: var(--sc); }
  @keyframes dc-fade { from { opacity:0 } }
  @media (prefers-reduced-motion: no-preference) { .dcard2.settle :is(.dart, .sc) { animation: dc-fade .36s ease-out; } }
  .scs { display:flex; gap:6px; min-width:0; }
  .sc { all:unset; box-sizing:border-box; cursor:pointer; flex:1 1 0; min-width:0; height:40px; padding:0 10px; border-radius:12px;
        display:flex; align-items:center; justify-content:center; gap:6px; position:relative; overflow:hidden;
        font-size:13px; font-weight:500; color: var(--primary-text-color); background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); --mdc-icon-size:20px; }
  .sc::before { content:""; position:absolute; inset:0; background: var(--sc, transparent); opacity:.2; }
  .sc > * { position:relative; }
  .sc ha-state-icon { color: var(--sc, var(--secondary-text-color)); flex:none; }
  .sc span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .sc:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .09); }
  .sc:focus-visible { outline:2px solid var(--primary-color); outline-offset:1px; }
  /* backgrounds under a reading (45-reading-fx.js): on the card's surface, behind the text, never over it */
  .dcard2.hasfx { overflow:hidden; isolation:isolate; }
  .dcard2.hasfx > .dtop2, .dcard2.hasfx > .dbot { position:relative; z-index:1; }
  .dfx { position:absolute; inset:0; z-index:0; pointer-events:none; overflow:hidden; border-radius:inherit; }
  .dfx i, .dfx b { position:absolute; display:block; }
  .dfx > svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .dfx.trend { color: var(--primary-color, #009ac7); }
  .dfx.trend > svg { top:auto; height:62%; -webkit-mask-image: linear-gradient(to right, transparent, #000 50%); mask-image: linear-gradient(to right, transparent, #000 50%); }
  .dfx.trend .ln { fill:none; stroke:currentColor; stroke-opacity:.6; stroke-width:1.5; vector-effect:non-scaling-stroke; }
  .dfx.glow i { right:-80px; bottom:-100px; width:260px; height:260px; border-radius:50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--fc) 42%, transparent), transparent); animation: hsc-fx-breathe 6s ease-in-out infinite; }
  .dfx.level { --lc: color-mix(in srgb, var(--state-climate-cool-color, #2b9af9) 13%, transparent); }
  .dfx.level .fill { left:0; right:0; bottom:0; height:var(--p); background: var(--lc); }
  .dfx.level .wave { inset:auto auto calc(var(--p) - 1px) 0; width:200%; height:10px; fill: var(--lc); animation: hsc-fx-wave 7s linear infinite; }
  .dfx.halo i { right:-24px; bottom:-36px; width:170px; height:130px; border-radius:42% 58% 60% 40% / 50% 45% 55% 50%; background: color-mix(in srgb, var(--fc) 55%, transparent); filter: blur(22px); animation: hsc-fx-morph 9s ease-in-out infinite; }
  .dfx.flow > svg { color: var(--energy-grid-consumption-color, #488fc2); -webkit-mask-image: linear-gradient(to right, transparent 25%, #000 70%); mask-image: linear-gradient(to right, transparent 25%, #000 70%); }
  .dfx.flow line { stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-dasharray:2 10; stroke-opacity:.45; animation: hsc-fx-flow var(--fd) linear infinite; }
  .dfx.flow line:nth-child(2) { stroke-opacity:.65; animation-duration: calc(var(--fd) * .8); } .dfx.flow line:nth-child(3) { animation-duration: calc(var(--fd) * 1.2); }
  .dfx.light i { border-radius:50%; opacity: var(--s); }
  .dfx.light .sun { right:-90px; top:-90px; width:260px; height:260px; background: radial-gradient(closest-side, color-mix(in srgb, var(--state-light-active-color, #ffc107) 50%, transparent), transparent); }
  .dfx.light .rays { right:-150px; top:-150px; width:380px; height:380px; background: repeating-conic-gradient(color-mix(in srgb, var(--state-light-active-color, #ffc107) 16%, transparent) 0 4deg, transparent 4deg 15deg);
     -webkit-mask-image: radial-gradient(closest-side, #000, transparent); mask-image: radial-gradient(closest-side, #000, transparent); animation: hsc-fx-rays 40s linear infinite; }
  .dfx.pulse > i { right:8px; bottom:-20px; width:120px; height:120px; }
  .dfx.pulse b { inset:0; border-radius:50%; border:1.5px solid color-mix(in srgb, var(--fc) 70%, transparent); opacity:0; animation: hsc-fx-ring 3s ease-out var(--fn, 1) both; }
  .dfx.pulse b:nth-child(2) { animation-delay:1s; } .dfx.pulse b:nth-child(3) { animation-delay:2s; }
  .dfx.pulse.still b { animation:none; } .dfx.pulse.still b:first-child { opacity:.3; transform: scale(.75); }
  .rv.gauge { position:relative; overflow:visible; align-items:center; min-width:52px; max-width:none; margin:0 6px 6px 0; padding:0; }
  .rv.gauge .ring { position:absolute; left:50%; top:50%; width:76px; height:76px; transform: translate(-50%, -50%) rotate(135deg); z-index:-1; overflow:visible; }
  .rv.gauge .ring circle { fill:none; stroke-width:6; stroke-linecap:round; stroke: color-mix(in srgb, var(--primary-text-color, #212121) 9%, transparent); }
  .rv.gauge .ring circle.on { stroke: var(--gc); }
  @keyframes hsc-fx-breathe { 50% { transform: scale(1.08); opacity:.8; } }
  @keyframes hsc-fx-wave { to { transform: translateX(-50%); } }
  @keyframes hsc-fx-morph { 50% { border-radius:58% 42% 45% 55% / 45% 58% 42% 55%; transform: translate(-6px, 4px) rotate(8deg); } }
  @keyframes hsc-fx-flow { to { stroke-dashoffset:-24; } }
  @keyframes hsc-fx-rays { to { transform: rotate(30deg); } }
  @keyframes hsc-fx-ring { from { transform: scale(.3); opacity:.9; } to { transform: scale(1.6); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .dfx *, .dfx > svg line { animation:none !important; } .dfx.pulse b:first-child { opacity:.3; transform: scale(.75); } }
  .dreading { font-size:22px; line-height:28px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
`;
// Device artwork from ha-icons (loaded as its own module, window.HAI_ART). Home Assistant devices have no type,
// so the artwork comes from the device's entities ("entity signature"); no match keeps the main entity's icon.
function devArtKey(hass, key, primaryId, onlyPicked) {
  if (!window.HAI_ART || !key) return null;
  // settings and diagnostics (a config switch, a chip temperature) say nothing about what the device is
  const all = devEntities(hass, key).filter((id) => hass.states[id] && !(hass.entities[id] && hass.entities[id].entity_category));
  // a main entity the person picked decides the drawing: the device is drawn as what they made it be
  const picked = typeof hscMain === "function" && hscMain(hass, key);
  if (picked && !onlyPicked) { const k = devArtKey(hass, key, primaryId, true); if (k) return k; }
  const ents = onlyPicked ? [picked] : all;
  const dc = (id) => hass.states[id].attributes.device_class;
  const has = (d, c) => ents.some((id) => domainOf(id) === d && (!c || (Array.isArray(c) ? c.includes(dc(id)) : dc(id) === c)));
  const dev = hass.devices && hass.devices[key];
  // a picked sensor is drawn by what it measures, not by the device's name ("Multisensor" says nothing about CO2)
  const name = onlyPicked && ["sensor", "binary_sensor"].includes(domainOf(picked)) ? "" : (devName(hass, key, primaryId) + " " + ((dev && dev.model) || "")).toLowerCase();
  const ok = (k) => (window.HAI_ART.devices[k] ? k : null);  // a drawing the loaded ha-icons build has
  if (has("fan") && (has("sensor", "pm25") || /purifier/.test(name))) return "purifier";
  if (has("climate")) return /radiator|\btrv\b|valve/.test(name) || has("valve") ? ok("trv") || "thermostat" : "thermostat";
  if (has("vacuum")) return "vacuum";
  if (has("lock")) return "lock";
  if (has("cover", ["garage", "gate"]) || /garage/.test(name)) return ok("garage") || "blind";
  if (has("cover", "curtain") || /curtain/.test(name)) return ok("curtain") || "blind";
  if (has("cover")) return "blind";  // every other cover (blind, shade, awning, shutter, window, damper, door, gate…) draws as the blind
  if (has("event", "doorbell") || /doorbell/.test(name)) return "doorbell";
  if (has("camera")) return "camera";
  if (has("media_player")) return has("media_player", "tv") || /\btv\b|television/.test(name) ? "tv" : "speaker";
  if (has("fan")) return "fan";
  if (has("light")) return /strip|\bled\b|tape/.test(name) ? ok("strip") || "bulb" : /dimmer/.test(name) ? ok("dimmer") || "bulb"
    : /pendant/.test(name) ? "pendant" : /ceiling/.test(name) ? ok("ceiling") || "pendant" : /floor|lamp/.test(name) ? "lamp" : "bulb";
  if (has("binary_sensor", "smoke") || /smoke/.test(name)) return "smoke";
  if (has("sensor", "carbon_dioxide")) return "air";
  if (/(?<!dish)wash|dryer/.test(name)) return "washer";
  if (has("switch") && (has("sensor", "power") || has("sensor", "energy") || has("switch", "outlet") || /plug|socket|outlet/.test(name))) return "plug";
  if (has("switch")) return ok("wallswitch") || "plug";
  if ((has("sensor", "energy") || has("sensor", "power"))) return "meter";
  if (has("binary_sensor", "moisture") || /leak|water sensor/.test(name)) return ok("leak");
  if (has("binary_sensor", ["door", "window", "garage_door", "opening"])) return ok("contact");
  if (has("binary_sensor", ["occupancy", "presence"]) || /presence|mmwave/.test(name)) return ok("presence") || "motion";
  if (has("binary_sensor", "motion")) return "motion";
  if (has("event", "button") || /remote|button/.test(name)) return ok("remote");
  if (has("sensor", "temperature")) return ok("thermo");
  if (/\bhub\b|bridge|gateway/.test(name)) return "hub";
  return null;
}
// The drawing's state, from the main entity: off empties the trait; a blind follows its position.
function devArtState(st, pos) {
  if (!st) return { off: true };
  const d = domainOf(st.entity_id), a = st.attributes;
  const unavail = st.state === "unavailable";
  const off = unavail || (d === "sensor" || d === "lock" ? false : !activeColor(st));
  const out = { off, unavail };
  if (d === "cover") out.pos = pos != null ? pos : typeof a.current_position === "number" ? a.current_position : (st.state === "open" ? 100 : 0);
  // a dimmer's ring and a strip's LEDs follow the brightness
  if (d === "light") out.pos = pos != null ? pos : typeof a.brightness === "number" ? Math.round(a.brightness / 2.55) : (st.state === "on" ? 100 : 0);
  if (d === "climate" && typeof a.temperature === "number") {
    const lo = a.min_temp ?? 7, hi = a.max_temp ?? 35;
    out.t = Math.round(a.temperature); out.f = Math.max(0, Math.min(100, ((a.temperature - lo) / (hi - lo)) * 100));
  }
  return out;
}
function devArt(hass, key, primaryId, size, pos) {
  const k = devArtKey(hass, key, primaryId), st = hass.states[primaryId];
  if (!k) return "";
  return window.HAI_ART.art(k, size, devArtState(st, pos), (st && activeColor(st)) || undefined);
}
// The artwork's stylesheet, once per shadow root
function artCss(root) {
  if (!window.HAI_ART || !root || root.querySelector("style.hai-art")) return;
  const s = document.createElement("style"); s.className = "hai-art";
  s.textContent = window.HAI_ART.css + `.dart, .hart { --panel: var(--ha-card-background, var(--card-background-color, #fff)); --ink: var(--primary-text-color, #212121); }`;
  root.appendChild(s);
}
window.addEventListener("hai-art-ready", () => { for (const h of d01Hosts) if (h.isConnected && h._hass) { h._sig = null; h.hass = h._hass; } });

function buildDeviceCard(host, m, opts = {}) {
  const hass = host._hass;
  const c = document.createElement("div");
  c.className = "dcard2" + (m.off ? " off" : "") + (opts.list ? " row" : m.wide === true || m.wide === "wide" ? " wide" : m.wide === "narrow" ? " narrow" : m.wide === "tall" ? " tall" : m.wide === "big" ? " wide tall" : "");
  c.setAttribute("role", "button"); c.tabIndex = 0;
  // Where the device is (Favorites, "Not in an area" off): a small label with the area's icon, top right beside the artwork,
  // in the space the control leaves free, so the card keeps its height.
  // every favorite gets the area line, "No area" included, so all favorites are the same height
  const showArea = !!opts.showArea;
  c.innerHTML = `<div class="dtop2"><ha-icon class="dglyph lg"></ha-icon></div><div class="dbot"><div class="dt">${showArea ? `<div class="darea"><span></span></div>` : ""}<div class="dn"></div><div class="ds"></div></div></div>`;
  if (showArea) c.classList.add("witharea");
  // the corner: at most two small marks for what is worth a glance (a problem, a low battery, an update, a light's colour…)
  const marks = devCorner(hass, m.key, m.id);
  if (marks.length) {
    const w = document.createElement("span"); w.className = "dcorner";
    w.innerHTML = marks.map((k) => k.dot ? `<span class="cm dot" style="--cc:${esc(k.dot)}" title="${esc(k.title)}" role="img" aria-label="${esc(k.title)}"></span>`
      : `<span class="cm${k.icon && !k.text ? " ic" : ""}" style="--cc:${esc(k.color || "var(--secondary-text-color, #727272)")}" title="${esc(k.title)}" role="img" aria-label="${esc(k.title)}">${k.icon ? `<ha-icon icon="${k.icon}"></ha-icon>` : ""}${k.text ? `<b>${esc(k.text)}</b>` : ""}</span>`).join("");
    const top = c.querySelector(".dtop2"), artEl = top.firstElementChild;
    const dots = marks.filter((k) => k.dot);
    if (dots.length && artEl) { const holder = document.createElement("span"); holder.className = "dartw"; artEl.replaceWith(holder); holder.appendChild(artEl);
      holder.insertAdjacentHTML("beforeend", `<span class="cm dot" style="--cc:${esc(dots[0].dot)}" title="${esc(dots[0].title)}" role="img" aria-label="${esc(dots[0].title)}"></span>`); }
    w.querySelectorAll(".cm.dot").forEach((x) => x.remove());
    if (w.children.length) top.appendChild(w);
  }
  const artSvg = devArt(hass, m.key, m.id, 48);
  if (artSvg) { const a = document.createElement("div"); a.className = "dart"; a.innerHTML = artSvg; c.querySelector(".dglyph").replaceWith(a); artCss(opts.root || host.shadowRoot); }
  else c.querySelector(".dglyph").icon = deviceGlyph(hass, m);
  c.querySelector(".ds").textContent = m.state;
  // A card shown for one of the device's other entities (the Lights dialog showing a speaker for its LED matrix): the device
  // stays itself (drawing, name, main entity); that entity takes the state line as a chip, as in the device sheet, and the button
  const lead = opts.lead && hass.states[opts.lead] ? opts.lead : null;
  if (lead) {
    const ls = hass.states[lead], chip = document.createElement("span");
    chip.className = "dlead"; const col = activeColor(ls); if (col) chip.style.setProperty("--lc", col); else chip.setAttribute("hai-stroked", "");
    const si = document.createElement("ha-state-icon"); si.hass = hass; si.stateObj = ls; chip.appendChild(si);
    const t = document.createElement("span"); t.textContent = `${shortName(hass, lead, m.name)} · ${fstate(hass, ls)}`; chip.appendChild(t);
    c.querySelector(".ds").replaceChildren(chip);
    c.title = `${m.name}: ${shortName(hass, lead, m.name)}`;
  }
  // One shortcut, on the right of the name row. The multi-shortcut row below is kept but off.
  const one = lead ? (SHORTCUT_DOMAINS.includes(domainOf(lead)) ? lead : null) : deviceShortcuts(hass, m.key, m.id)[0];
  // A read-only main entity (a CO2 sensor, a thermometer) has no button: its reading takes the button's place, as big as
  // the button, and the line under the name says what is measured instead of repeating the value
  const pst = hass.states[m.id];
  let readFx = null;
  if (!lead && !one && pst && ["sensor", "binary_sensor"].includes(domainOf(m.id)) && !["unavailable", "unknown"].includes(pst.state)) {
    const unit = pst.attributes.unit_of_measurement || "", n0 = parseFloat(pst.state), isNum = domainOf(m.id) === "sensor" && !isNaN(n0) && isFinite(pst.state);
    const full = fstate(hass, pst);
    const val = isNum ? full.replace(new RegExp(`\\s*${unit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`), "") : full;
    const rv = document.createElement("div"); rv.className = "rv" + (isNum ? "" : " txt");
    const col = activeColor(pst); if (col) rv.style.setProperty("--rvc", col);
    rv.innerHTML = `<b></b>${isNum && unit ? "<small></small>" : ""}`;
    rv.querySelector("b").textContent = val;
    if (isNum && unit) rv.querySelector("small").textContent = unit;
    rv.title = `${shortName(hass, m.id, m.name)}: ${full}`;
    c.querySelector(".dbot").appendChild(rv);
    const what = shortName(hass, m.id, m.name);
    const dcl = pst.attributes.device_class;
    c.querySelector(".ds").textContent = what && what !== m.name ? what : dcl ? dcl.replace(/_/g, " ").replace(/^./, (x) => x.toUpperCase()).replace("Carbon dioxide", "Carbon dioxide") : "Reading";
    // a background under the reading that says something about it (45-reading-fx.js); its word joins the state line
    readFx = readingFx(hass, pst);
    if (readFx && readFx.word && !c.classList.contains("narrow")) c.querySelector(".ds").textContent += " · " + readFx.word;
  }
  if (one && !SHOW_SHORTCUT_ROW) {
    const st = hass.states[one];
    const b = document.createElement("button"); b.className = "sc one";
    // tinted in the state colour, or grey and stroked when off
    const col = activeColor(st);
    b.style.setProperty("--sc", col || "color-mix(in srgb, var(--primary-text-color, #212121) 40%, var(--card-background-color, #fff))");
    if (!col) b.setAttribute("hai-stroked", "");
    const si = document.createElement("ha-state-icon"); si.hass = hass; si.stateObj = st; b.appendChild(si);
    b.title = `${shortName(hass, one, m.name)}: ${fstate(hass, st)}`; b.setAttribute("aria-label", b.title);
    b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(!!col));
    b.addEventListener("click", (e) => { e.stopPropagation(); runShortcut(host, m.key, one); });
    // a narrow card holds it in its top corner, over everything, so it goes on the card itself
    (c.classList.contains("narrow") ? c : c.querySelector(".dbot")).appendChild(b); c.classList.add("hasone");
  }
  // a camera's picture, or what a player plays, takes the drawing's place; the voice window sits on the right instead of
  // the button and the reading
  window.__hscHass = hass;  // the camera refresh reads fresh picture addresses from here
  const pnl = !lead && !opts.list && devPanel(hass, m.key, m.id);  // a row has no room for a picture or a panel
  const pic = pnl && pnl.st.attributes.entity_picture && !["unavailable", "unknown"].includes(pnl.st.state) && (pnl.kind === "camera" || pnl.kind === "media") ? pnl : null;
  if (pic) {
    // The picture fills the card when it has the card's shape (a camera, mostly): shaded from the foot so the name, the
    // state and the button read in white. A picture of another shape (a square cover, a poster) is shown whole on the
    // right and fades into the card on its left, so the text stays on the card as usual. While it loads, a shimmer.
    const a = pic.st.attributes, bg = document.createElement("div");
    bg.className = "dbg loading " + pic.kind; bg.innerHTML = `<img alt="">`;
    const img = bg.querySelector("img"); img.decoding = "async";
    const fitFor = (w, h) => { const r = w / h, cr = (c.offsetWidth || 240) / (c.offsetHeight || 132); return Math.abs(r - cr) / cr > 0.22; };
    const mode = (fit) => { c.classList.toggle("fit", fit); bg.classList.toggle("fit", fit); };
    const narrow = c.classList.contains("narrow");  // a narrow card has no room beside a picture: it always fills
    // a tall card has the room for the whole cover: it fills, whole, over a blurred copy, like a camera
    const whole = pic.kind === "media" && c.classList.contains("tall");
    if (whole) { bg.classList.add("whole"); const bl = document.createElement("img"); bl.className = "blur"; bl.alt = ""; bl.src = a.entity_picture; bg.prepend(bl); }
    mode(pic.kind === "media" && !narrow && !whole);  // a guess until the picture is in: covers are square
    img.onload = () => {
      const fit = pic.kind === "media" && !narrow && !whole && fitFor(img.naturalWidth, img.naturalHeight); mode(fit);  // a camera always fills
      if (fit) bg.style.setProperty("--fw", Math.round((img.naturalWidth / img.naturalHeight) * (c.offsetHeight || 132)) + "px");
      bg.classList.remove("loading"); c.classList.remove("feedwait");
    };
    img.onerror = () => { bg.remove(); c.classList.remove("hasfeed", "fit"); };
    img.src = a.entity_picture;
    c.classList.add("hasfeed", "feedwait"); c.classList.remove("off"); c.prepend(bg);
    if (pic.kind === "camera") {
      // the whole picture, never cropped: over a blurred copy of itself that fills what it leaves of the card
      const blur = document.createElement("img"); blur.className = "blur"; blur.alt = ""; blur.src = a.entity_picture; bg.prepend(blur);
      img.dataset.src = a.entity_picture; img.dataset.eid = pic.st.entity_id; HSC_CAMS.add(img); blur.dataset.src = a.entity_picture; blur.dataset.eid = pic.st.entity_id; HSC_CAMS.add(blur);
      const art = c.querySelector(".dart, .dglyph"), live = document.createElement("span");
      live.className = "dlive"; live.innerHTML = `<i></i>${pic.st.state === "recording" ? "Recording" : "Live"}`;
      if (art) art.replaceWith(live);
    } else {
      const play = pic.st.state === "playing", dur = +a.media_duration || 0;
      let pos = +a.media_position || 0; if (play && a.media_position_updated_at) pos += (Date.now() - new Date(a.media_position_updated_at).getTime()) / 1000;
      if (dur) { const pr = document.createElement("span"); pr.className = "dprog"; pr.innerHTML = "<i></i>"; c.appendChild(pr); const bar = pr.firstChild;
        if (play && dur > pos) bar.style.animation = `hsc-prog ${dur.toFixed(1)}s linear ${(-pos).toFixed(1)}s forwards`; else bar.style.transform = `scaleX(${Math.max(0, Math.min(1, pos / dur)).toFixed(3)})`; }
      if (a.media_title) c.querySelector(".ds").textContent = [a.media_title, a.media_artist].filter(Boolean).join(" · ");
      c.title = [a.media_title, a.media_artist].filter(Boolean).join(" · ");
    }
  } else if (pnl && pnl.kind === "voice") {
    c.querySelectorAll(".dbot > .sc, .dbot > .rv, :scope > .sc").forEach((x) => x.remove()); c.classList.remove("hasone");
    c.classList.add("haspanel"); c.appendChild(devPanelEl(host, hass, m, pnl));
  }
  if (readFx) applyReadingFx(hass, c, pst, readFx);
  if (showArea) {
    const aId = entityArea(hass, m.id), area = aId && hass.areas && hass.areas[aId];
    c.querySelector(".darea span").textContent = m.area || "No area";
    c.querySelector(".darea").title = m.area || "Not in an area";
  }
  c.querySelector(".dn").textContent = m.name;
  if (c.classList.contains("narrow")) {
    // just the state, in a word; the colour when it wants attention (open, wet, moving)
    const ns = hass.states[m.id];
    if (ns) { c.querySelector(".ds").textContent = fstate(hass, ns);
      const col = activeColor(ns), dc = ns.attributes.device_class, wet = ["moisture", "smoke", "gas", "carbon_monoxide", "safety", "problem", "tamper"].includes(dc);
      if (domainOf(m.id) === "binary_sensor" && ns.state === "on") { c.classList.add("alert"); c.style.setProperty("--nc", wet ? "var(--error-color, #db4437)" : col || "var(--warning-color, #ffa600)"); } }
  }
  const scIds = SHOW_SHORTCUT_ROW ? deviceShortcuts(hass, m.key, m.id) : [];
  if (scIds.length) {
    const on = scIds.filter((id) => activeColor(hass.states[id])).length;
    c.querySelector(".ds").textContent = scIds.length > 1 ? (on ? `${on} of ${scIds.length} on` : "All off") : m.state;
    const row = document.createElement("div"); row.className = "scs";
    for (const id of scIds) {
      const st = hass.states[id];
      const b = document.createElement("button"); b.className = "sc";
      const col = activeColor(st); if (col) b.style.setProperty("--sc", col);
      const si = document.createElement("ha-state-icon"); si.hass = hass; si.stateObj = st; b.appendChild(si);
      const label = scIds.length === 1 ? fstate(hass, st) : scIds.length === 2 ? shortName(hass, id, m.name) : "";
      if (label) { const l = document.createElement("span"); l.textContent = label; b.appendChild(l); }
      b.title = `${shortName(hass, id, m.name)}: ${fstate(hass, st)}`;
      b.setAttribute("aria-label", b.title);
      b.addEventListener("click", (e) => { e.stopPropagation(); runShortcut(host, m.key, id); });
      row.appendChild(b);
    }
    c.appendChild(row);
  } else if (SHOW_SHORTCUT_ROW) {
    c.querySelector(".ds").remove();
    const r = document.createElement("div"); r.className = "dreading"; r.textContent = fstate(hass, hass.states[m.id]);
    c.appendChild(r);
  }
  if (SHOW_DEVICE_ROWS && m.rows.length) {
    const r = document.createElement("div"); r.className = "drows";
    for (const row of m.rows) { const d = document.createElement("div"); d.className = "drow"; d.innerHTML = `<span class="l"></span><span class="v"></span>`;
      d.querySelector(".l").textContent = row.label; d.querySelector(".v").textContent = row.value; r.appendChild(d); }
    c.appendChild(r);
  }
  // a device switched on or off since the last draw fades its artwork and control into the new colour
  host._dcOn = host._dcOn || new Map();
  const nowOn = !!m.color, wasOn = host._dcOn.get(m.key);
  if (wasOn !== undefined && wasOn !== nowOn) c.classList.add("settle");
  host._dcOn.set(m.key, nowOn);
  // the sheet opens on the device with its main entity pinned; a card shown for another entity opens with that one picked
  c.addEventListener("click", () => openDeviceDialog(host, m.key, m.id, lead, c));
  c.addEventListener("keydown", (e) => { if (e.target === c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openDeviceDialog(host, m.key, m.id, lead, c); } });
  return c;
}
// Collapsible section header, remembered per browser
function collapsibleHeader(host, title, count, hint, storeKey) {
  let collapsed = false;
  try { collapsed = localStorage.getItem("hsc-collapse-" + storeKey) === "1"; } catch (e) {}
  const wrap = document.createElement("div");
  wrap.innerHTML = `<button class="chead" aria-expanded="${!collapsed}"><span class="ct"></span><span class="cc"></span><ha-icon class="chev" icon="mdi:chevron-down"></ha-icon></button>${hint ? `<div class="hint"></div>` : ""}`;
  wrap.querySelector(".ct").textContent = title;
  wrap.querySelector(".cc").textContent = count || "";
  if (hint) wrap.querySelector(".hint").textContent = hint;
  const apply = () => { host.toggleAttribute("collapsed", collapsed); wrap.querySelector(".chead").setAttribute("aria-expanded", String(!collapsed)); };
  wrap.querySelector(".chead").addEventListener("click", () => { collapsed = !collapsed; try { localStorage.setItem("hsc-collapse-" + storeKey, collapsed ? "1" : "0"); } catch (e) {} apply(); });
  apply();
  return wrap;
}
const COLLAPSE_CSS = `
  :host { font-family: ${HSC_FONT}; }
  .chead { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:8px; width:100%; padding:2px 4px 10px; font-size:16px; color: var(--primary-text-color); }
  .chead .cc { font-size:14px; color: var(--secondary-text-color); }
  .chead .chev { margin-left:auto; --mdc-icon-size:22px; color: var(--secondary-text-color); transition: transform .2s; }
  :host([collapsed]) .chead .chev { transform: rotate(-90deg); }
  :host([collapsed]) .hint, :host([collapsed]) .grid, :host([collapsed]) .dgrid { display:none; }
  :host([collapsed]) .chead { padding-bottom:2px; }
`;
// Favorites and the most used devices, shown as device tiles.
// Favorites: the card's own list, else the Home dashboard's favorites. Suggestions: Home Assistant's usage prediction.

// ---- src/41-favorite-devices-card.js
class FavoriteDevicesCard extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._fav = null; this._sug = null; this._sig = null; }
  getCardSize() { return 4; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  connectedCallback() { this._timer = setInterval(() => this._load(), 10 * 60000); }
  disconnectedCallback() { clearInterval(this._timer); }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._load(); else this._update();
  }
  async _load() {
    const hass = this._hass, c = this._config;
    let fav = Array.isArray(c.entities) ? c.entities : null;
    if (!fav) {
      try {
        const r = await hass.callWS({ type: "frontend/get_system_data", key: "home" });
        const v = (r && (r.value || r)) || {};
        fav = v.favorite_entities || v.favorites || [];
      } catch (e) { fav = []; }
    }
    let sug = [];
    if (c.show_suggested !== false) {
      try {
        const r = await hass.callWS({ type: "usage_prediction/common_control" });
        sug = (r && (r.entities || r.entity_ids)) || [];
      } catch (e) { sug = []; }
    }
    this._fav = fav; this._sug = sug;
    this._update();
  }
  _tile(id, kind) {
    const hass = this._hass, st = hass.states[id];
    if (!st) return null;
    const reg = hass.entities[id] || {};
    const dev = reg.device_id ? hass.devices[reg.device_id] : null;
    const devName = dev ? dev.name_by_user || dev.name : null;
    const full = st.attributes.friendly_name || id;
    let short = devName && full.startsWith(devName) ? full.slice(devName.length).trim() : "";
    const siblings = reg.device_id ? Object.values(hass.entities).filter((e) => e.device_id === reg.device_id && !e.hidden && !e.entity_category && hass.states[e.entity_id]).length : 1;
    let state = hass.formatEntityState ? hass.formatEntityState(st) : st.state;
    if (short) state = `${short} · ${state}`;
    const a = entityArea(hass, id);
    return { id, key: reg.device_id || id, name: devName || full, state, more: Math.max(0, siblings - 1), area: a && hass.areas[a] ? hass.areas[a].name : "",
             color: activeColor(st), toggle: TOGGLE.has(domainOf(id)), off: st.state === "unavailable", kind, m: deviceModel(hass, reg.device_id || id, (reg.device_id && hscMain(hass, reg.device_id)) || id) };
  }
  _update() {
    if (!this._hass || this._fav === null) return;
    const seen = new Set(), tiles = [];
    for (const id of this._fav) { const t = this._tile(id, "fav"); if (t && !seen.has(t.key)) { seen.add(t.key); tiles.push(t); } }
    const max = this._config.suggested_count || 6;
    let n = 0;
    for (const id of this._sug || []) {
      if (n >= max) break;
      const t = this._tile(id, "sug"); if (t && !seen.has(t.key)) { seen.add(t.key); tiles.push(t); n++; }
    }
    hscOnLayout(this, () => "home", () => { this._sig = null; if (this._hass) this.hass = this._hass; });
    const sig = JSON.stringify([hscLayout("home"), tiles]);
    if (sig === this._sig) return;
    this._sig = sig;
    this._render(tiles);
  }
  _render(tiles) {
    const list = hscLayout("home") === "list";
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    // With hide_when_empty, no favorites and no suggestions means no section at all, heading included
    const gone = !tiles.length && !!this._config.hide_when_empty;
    if (gone !== !!this.hidden) {
      this.hidden = gone; this.style.display = gone ? "none" : "";
      this.dispatchEvent(new CustomEvent("card-visibility-changed", { detail: { value: !gone }, bubbles: true, composed: true }));
    }
    const rows2 = this._config.mobile_rows === 2;
    const capM = this._config.limit_mobile || 6, capD = this._config.limit || 12;
    this.shadowRoot.innerHTML = `
      <style>${DEVICE_CSS}${SHORTCUT_CSS}
        :host { display:block; container-type:inline-size; }
        .dcard2 .kind { --mdc-icon-size:14px; color: var(--secondary-text-color); opacity:.7; margin-right:4px; vertical-align:-2px; }
        .tile { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:10px; padding:10px; min-height:56px; min-width:0; position:relative;
                border-radius: var(--ha-card-border-radius, 12px); background: var(--ha-card-background, var(--card-background-color, #fff));
                border: 1px solid var(--divider-color, #e0e0e0); }
        .tile:hover, .tile:focus-visible { background: rgba(var(--rgb-primary-text-color, 0,0,0), .04); }
        .tile.off { opacity:.55; }
        .tile.sug .kind { position:absolute; top:6px; right:8px; --mdc-icon-size:14px; color: var(--secondary-text-color); opacity:.6; }
        .ic { width:36px; height:36px; border-radius:18px; flex:none; display:flex; align-items:center; justify-content:center; position:relative;
              color: var(--state-inactive-color, #8a8a8a); --mdc-icon-size:22px; overflow:hidden; }
        .ic::before { content:""; position:absolute; inset:0; background: currentColor; opacity:.18; }
        .ic.tg { cursor:pointer; }
        .t { flex:1; min-width:0; }
        .n { font-size:14px; font-weight:500; line-height:20px; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; padding-right:12px; }
        .s { font-size:12px; line-height:16px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .empty { color: var(--secondary-text-color); padding:4px; font-size:14px; }
        /* Favorites wrap instead of scrolling: 2 per row on phones, capped, with Show all */
        .dgrid.fav { grid-template-columns: repeat(4, minmax(0, 1fr)); }
        @container (min-width: 600px) { .dgrid.fav { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
        @container (min-width: 860px) { .dgrid.fav { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
        @container (min-width: 1150px) { .dgrid.fav { grid-template-columns: repeat(10, minmax(0, 1fr)); } }
        .dgrid.fav:not(.all) > :nth-child(n+${capM + 1}) { display:none; }
        @container (min-width: 600px) { .dgrid.fav:not(.all) > :nth-child(n+${capM + 1}) { display:flex; } .dgrid.fav:not(.all) > :nth-child(n+${capD + 1}) { display:none; } }
        .showall { all:unset; box-sizing:border-box; cursor:pointer; display:none; margin:10px auto 0; padding:8px 16px; border-radius:18px; font-size:14px; font-weight:500;
                   color: var(--primary-color, #009ac7); }
        .showall:hover { background: rgba(var(--rgb-primary-color, 0,154,199), .08); }
        .showall.m { display:block; }
        @container (min-width: 600px) { .showall.m:not(.d) { display:none; } }
        .ftitle { font-size: var(--ha-font-size-l, 20px); font-weight: var(--ha-font-weight-normal, 400); line-height:28px; color: var(--primary-text-color); padding:0 4px 8px; }
      </style>
      ${this._config.title ? `<div class="ftitle">${esc(this._config.title)}</div>` : ""}
      ${tiles.length ? "" : `<div class="empty">Star devices on the Home dashboard to pin them here. Devices you use often will show up on their own.</div>`}
      <div class="dgrid${list ? " list fav" : rows2 ? " rows2" : " fav"}${this._all ? " all" : ""}"></div>`;
    const grid = this.shadowRoot.querySelector(".dgrid");
    let shown = 0;
    for (const t of tiles) {
      if (!t.m) continue;
      const card = buildDeviceCard(this, t.m, { showArea: true, list });
      grid.appendChild(card); shown++;
    }
    if ((list || !rows2) && (shown > capM)) {
      const b = document.createElement("button");
      b.className = "showall" + (shown > capM ? " m" : "") + (shown > capD ? " d" : "");
      b.textContent = this._all ? "Show less" : `Show all ${shown}`;
      b.addEventListener("click", () => { this._all = !this._all; grid.classList.toggle("all", this._all); b.textContent = this._all ? "Show less" : `Show all ${shown}`; });
      this.shadowRoot.appendChild(b);
    }
    return;
    for (const t of tiles) {
      const b = document.createElement("button");
      b.className = `tile ${t.kind}` + (t.off ? " off" : "");
      b.title = t.kind === "sug" ? "Suggested: you use this often" : "Favorite";
      b.innerHTML = `<div class="ic${t.toggle ? " tg" : ""}"></div><div class="t"><div class="n"></div><div class="s"></div></div>${t.kind === "sug" ? `<ha-icon class="kind" icon="mdi:creation"></ha-icon>` : ""}`;
      const ic = b.querySelector(".ic");
      if (t.color) ic.style.color = t.color;
      const si = document.createElement("ha-state-icon");
      si.hass = this._hass; si.stateObj = this._hass.states[t.id];
      ic.appendChild(si);
      b.querySelector(".n").textContent = t.name;
      b.querySelector(".s").textContent = [t.state, t.area].filter(Boolean).join(" · ") + (t.more ? ` · ${t.more} more` : "");
      b.addEventListener("click", () => openMoreInfo(this, t.id));
      if (t.toggle) ic.addEventListener("click", (e) => { e.stopPropagation(); this._hass.callService(domainOf(t.id), "toggle", { entity_id: t.id }); });
      grid.appendChild(b);
    }
  }
}
if (!customElements.get("favorite-devices-card")) customElements.define("favorite-devices-card", d01Patch(FavoriteDevicesCard));

// ---- src/42-more-info.js
// ---------------------------------------------------------------------------
// The more-info sheet a device card opens (from ha-icons' dashboard prototype): Home Assistant's more-info dialog, for a device.
// Header: the area and the device. Body: the picked entity, in one of three views picked at the bottom: its control
// (or its reading, when it only reports), its history, its settings. Under the body, one chip per entity: the main one
// first, pinned and filled; the others scroll past it, stroked. The sheet keeps its size and only the body scrolls,
// so browsing entities and views never moves it.
const MI_GREY = "color-mix(in srgb, var(--primary-text-color, #212121) 40%, var(--card-background-color, #fff))";
const MI_OFF = new Set(["off", "closed", "idle", "standby", "unavailable", "unknown", "docked", "paused", "not_home", "none", "clear"]);
// a level the sheet can slide: lights that dim, fans with speeds, covers with a position, numbers
function miLevel(st) {
  const d = domainOf(st.entity_id), a = st.attributes;
  if (d === "light") return (a.supported_color_modes || []).some((m) => m !== "onoff") ? "light" : null;
  if (d === "fan") return typeof a.percentage === "number" || (a.supported_features & 1) ? "fan" : null;
  if (d === "cover") return typeof a.current_position === "number" ? "cover" : null;
  if (d === "number" || d === "input_number") return "number";
  return null;
}
function miKind(st) {
  const d = domainOf(st.entity_id);
  if (st.state === "unavailable") return "reading";
  if (miLevel(st)) return "level";
  if (["light", "switch", "fan", "input_boolean", "siren", "humidifier"].includes(d)) return "toggle";
  if (d === "climate") return "dial";
  if (d === "lock") return "lock";
  if (d === "media_player") return "media";
  if (d === "vacuum") return "actions";
  if (d === "cover") return "cover";
  if (d === "camera") return "camera";
  if (["button", "input_button", "scene", "script"].includes(d)) return "press";
  return "reading";
}
const MI_CONTROLS = new Set(["level", "toggle", "dial", "lock", "media", "actions", "cover", "press"]);
function miLevelValue(st) {
  const a = st.attributes, k = miLevel(st);
  if (k === "light") return st.state === "on" ? Math.round(((a.brightness ?? 255) / 255) * 100) : 0;
  if (k === "fan") return st.state === "on" ? (a.percentage ?? 100) : 0;
  if (k === "cover") return a.current_position ?? 0;
  if (k === "number") { const lo = a.min ?? 0, hi = a.max ?? 100; return Math.round(((parseFloat(st.state) - lo) / (hi - lo || 1)) * 100) || 0; }
  return 0;
}
function miAgo(iso) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (!(s >= 0)) return "";
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  const d = Math.round(s / 86400); return `${d} day${d > 1 ? "s" : ""} ago`;
}
const miIcon = (n) => `<ha-icon icon="mdi:${n}"></ha-icon>`;
const miCap = (s) => String(s || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

const MI_CSS = `
  .mi { --card: var(--card-background-color, #fff); --txt: var(--primary-text-color, #212121); --sub: var(--secondary-text-color, #727272);
        --edge: var(--divider-color, rgba(0,0,0,.12)); --well: rgba(var(--rgb-primary-text-color, 0,0,0), .05);
        position:fixed; inset:0; z-index:9999; display:grid; place-items:center; background: rgba(0,0,0, calc(.44 * var(--dim, 1))); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); overflow:hidden; font-family: ${HSC_FONT}; }
  :where(.mi button) { all:unset; box-sizing:border-box; cursor:pointer; }
  .mi-sheet { --panel: var(--card); --ink: var(--txt); display:grid; grid-template-rows:auto minmax(0,1fr) auto auto; width:min(680px, calc(100% - 32px));
              height:min(720px, calc(100% - 48px)); background: var(--card); color: var(--txt); border-radius:28px; box-shadow:0 24px 64px rgba(0,0,0,.4); outline:none; overflow:hidden; }
  @media (max-width:600px) { .mi { place-items:end stretch; } .mi-sheet { position:relative; width:100%; height:90%; border-radius:28px 28px 0 0; } .mi-head { padding-top:22px; } .mi-tabs { padding-bottom:max(24px, calc(env(safe-area-inset-bottom) + 12px)) !important; } }
  .mi-body { min-height:0; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; }
  @media (max-width:600px) { .mi-body, .kd-body { overscroll-behavior-y:none; } }  /* no bounce at the top to fight the pull-down */
  .mi-head { display:grid; grid-template-columns:auto minmax(0,1fr) auto auto auto; align-items:center; gap:4px; padding:16px 12px 4px 24px; }
  .mi-head:has(.mi-hback:not([hidden])) { padding-left:12px; }
  .mi-hback[hidden] { display:none !important; }
  /* scrolled past the control: its value rides in the header; a tap goes back up */
  .mi-hpeek { display:inline-flex !important; align-items:center; gap:4px; height:36px; padding:0 8px 0 14px; border-radius:999px; background: color-mix(in srgb, var(--state) 16%, transparent); color: var(--txt);
              font-size:15px; font-weight:600; font-variant-numeric:tabular-nums; white-space:nowrap; --mdc-icon-size:18px; animation: mi-fade .15s ease-out; }
  .mi-hv { all:unset; cursor:pointer; font-weight:400; color: var(--sub); white-space:nowrap; animation: mi-fade .2s ease-out; }
  .mi-hv::before { content:" · "; white-space:pre; }
  .mi-hv:hover { color: var(--txt); } .mi-hv:focus-visible { outline:2px solid var(--txt); border-radius:4px; }
  .mi-hpeek[hidden] { display:none !important; } .mi-hpeek ha-icon { color: var(--sub); }
  .mi-head > div { grid-column:2; }
  .mi-hback[hidden] + div { margin-left:-4px; }  /* the title keeps its column when there is no back arrow */
  .mi-head h2 { margin:0; font-size:18px; font-weight:600; line-height:24px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-head small { display:block; font-size:13px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-ib { width:40px; height:40px; border-radius:50%; display:grid !important; place-items:center; color: var(--sub); --mdc-icon-size:24px; }
  .mi-ib:hover { background: var(--well); }
  /* the entities: the main one pinned at the start, the rest scroll past it */
  .mi-chips { display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; padding:12px 16px 4px 0; }
  .mi-chips::-webkit-scrollbar { display:none; }
  .mi-chips .pin { position:sticky; left:0; z-index:1; display:flex; padding:0 8px 0 16px; background: var(--card); border-right:1px solid var(--edge); }
  .mi-chip { flex:none; display:flex !important; align-items:center; gap:8px; height:48px; padding:0 14px 0 10px; border-radius:16px; border:1px solid var(--edge); --mdc-icon-size:24px; }
  .mi-chip ha-state-icon { flex:none; color: var(--sub); }
  .mi-chip.main ha-state-icon { color: var(--state); }
  .mi-chip b { display:block; font-size:13px; font-weight:600; line-height:16px; white-space:nowrap; max-width:140px; overflow:hidden; text-overflow:ellipsis; }
  .mi-chip small { display:block; font-size:12px; line-height:16px; color: var(--sub); white-space:nowrap; max-width:140px; overflow:hidden; text-overflow:ellipsis; }
  .mi-chip[aria-selected=true] { border-color: var(--txt); background: color-mix(in srgb, var(--txt) 6%, transparent); }
  .mi-chip[aria-selected=true]:not(.main) ha-state-icon { color: var(--txt); }
  .mi-body { position:relative; overflow-x:hidden; overflow-y:auto; padding:16px 20px 20px; border-bottom:1px solid var(--edge);
             display:flex; flex-direction:column; align-items:center; gap:20px; scrollbar-width:thin; }
  .mi-state { margin:0; text-align:center; }
  .mi-state b { display:block; font-size:26px; font-weight:600; line-height:32px; }
  .mi-state small { font-size:13px; color: var(--sub); }
  .mi-state .mi-big { margin:0 0 6px; }
  .mi-state .mi-big b { display:inline; font-size:inherit; line-height:inherit; }
  .mi-big { margin:0; font-size:44px; font-weight:300; line-height:1; letter-spacing:-.02em; }
  .mi-big b { font-weight:500; }
  /* controls: a tall pill for a level, a tall switch, ± for a target, round buttons, now playing */
  .pill { appearance:none; -webkit-appearance:none; writing-mode:vertical-lr; direction:rtl; width:112px; height:280px; margin:0; border-radius:32px; cursor:pointer;
          --hd: max(var(--v), 30px);  /* the handle: a short bar inside the fill, a little under its edge, never against the pill's rim */
          background: linear-gradient(to top, transparent calc(var(--hd) - 18px), var(--card) 0, var(--card) calc(var(--hd) - 13px), transparent 0) center / 36px 100% no-repeat,
                      linear-gradient(to top, var(--state) var(--v), color-mix(in srgb, var(--state) 18%, var(--card)) 0); }
  .pill::-webkit-slider-thumb { opacity:0; } .pill::-moz-range-thumb { opacity:0; }
  .pill::-webkit-slider-thumb { -webkit-appearance:none; width:44px; height:6px; border-radius:3px; background: var(--card); }
  .pill::-moz-range-thumb { width:44px; height:6px; border:0; border-radius:3px; background: var(--card); }
  .pill.bar { writing-mode:horizontal-tb; direction:ltr; width:100%; height:48px; border-radius:16px;
              background: linear-gradient(to right, transparent calc(var(--hd) - 18px), var(--card) 0, var(--card) calc(var(--hd) - 13px), transparent 0) center / 100% 22px no-repeat,
                          linear-gradient(to right, var(--state) var(--v), color-mix(in srgb, var(--state) 18%, var(--card)) 0); }
  .pill.bar::-webkit-slider-thumb { width:6px; height:24px; } .pill.bar::-moz-range-thumb { width:6px; height:24px; }
  .mi :is(.pill, .mi-switch, .mi-btn, .mi-chip, .mi-ib, .mi-tabs button):focus-visible { outline:2px solid var(--txt); outline-offset:2px; }
  .mi-switch { display:flex !important; flex-direction:column; justify-content:flex-end; width:112px; height:240px; padding:8px; border-radius:32px;
               background: color-mix(in srgb, var(--state) 18%, var(--card)); }
  .mi-switch span { display:block; height:50%; border-radius:24px; background: var(--card); box-shadow:0 2px 8px rgba(0,0,0,.13); }
  .mi-switch[aria-checked=true] { justify-content:flex-start; background: var(--state); }
  .mi-row { display:flex; flex-wrap:wrap; gap:12px; justify-content:center; }
  .mi-btn { min-width:56px; height:56px; border-radius:18px; display:grid !important; place-items:center; background: color-mix(in srgb, var(--txt) 7%, transparent);
            color: var(--txt); --mdc-icon-size:24px; }
  .mi-btn.t { padding:0 18px; font-size:14px; font-weight:600; }
  .mi-btn.wide { display:flex !important; align-items:center; justify-content:flex-start; gap:8px; padding:0 16px 0 14px; font-size:14px; font-weight:600; }
  .mi-btn[aria-pressed=true] { background: var(--state); color: var(--card); }
  /* the hero: the main entity's control in the middle, the device drawn large and faint behind it on the left, cut by the edge */
  .mi-hero { position:relative; display:flex; justify-content:center; align-items:center; width:100%; height:224px; flex:none; }
  .mi-side { position:relative; display:flex; flex-direction:column; justify-content:center; align-items:stretch; gap:10px; min-width:96px; max-width:156px; height:100%; }  /* wider would run into the drawing */
  .mi-side .pill, .mi-side .mi-switch { width:96px; height:100%; }
  .mi-side .mi-big { text-align:center; font-size:52px; text-wrap:balance; line-height:1.05; }
  .mi-side .mi-big .u { display:block; margin-top:4px; font-size:17px; font-weight:400; letter-spacing:0; color: var(--sub); }
  .mi-note { font-size:13px; color: var(--sub); text-align:center; }
  /* the device, large and faint, cut by the left edge: strongest at that edge, fading out toward the control so it never sits under it.
     Centred on the control block (the hero and its rows of buttons), not the hero alone: placeStage() sets top */
  .mi-stage { position:absolute; left:calc(50% - 390px); top:50%; width:340px; height:340px; margin-top:-170px; pointer-events:none; filter:grayscale(1) contrast(1.15); opacity:.3; line-height:0;
              -webkit-mask-image: linear-gradient(90deg, #000 32%, rgba(0,0,0,.45) 56%, transparent 86%);
                      mask-image: linear-gradient(90deg, #000 32%, rgba(0,0,0,.45) 56%, transparent 86%); }
  .mi-stage .art { width:100%; height:100%; }
  .mi-cam { width:100%; aspect-ratio:16/9; border-radius:16px; object-fit:cover; background:#1b1d21; display:block; }
  /* history: a graph of a reading or a timeline of a state, then the logbook */
  .mi-h { align-self:stretch; display:flex; justify-content:space-between; align-items:baseline; margin:0; font-size:15px; font-weight:600; }
  .mi-h small { font-size:13px; font-weight:400; color: var(--sub); }
  /* a graph: fills the space it is given; pointing at it shows the value at that moment, where the current value was */
  .mi-graph { position:relative; align-self:stretch; display:flex; flex-direction:column; gap:6px; touch-action:pan-y; cursor:crosshair; }
  .mi-graph.fill { flex:1 1 auto; min-height:160px; }
  /* control views: with a chart, the chart keeps a modest height at the bottom and the reading takes the space above it, so
     the faint drawing never runs into the chart; without one, the controls sit in the middle of the space */
  :is(.mi-body, .mi-fold, .mi-solo)[data-view=graph] > .mi-hero { flex:1 0 auto; min-height:224px; height:auto; }
  :is(.mi-body, .mi-fold, .mi-solo)[data-view=graph] > .mi-graph { flex:none; }
  :is(.mi-body, .mi-fold, .mi-solo)[data-view=center] > :first-child { margin-top:auto; }
  :is(.mi-body, .mi-fold, .mi-solo)[data-view=center] > :last-child { margin-bottom:auto; }
  .mi-plot { position:relative; flex:1 1 auto; height:var(--h, 120px); min-height:var(--h, 120px); }
  .mi-graph.fill .mi-plot { height:auto; }
  .mi-chart { position:absolute; inset:0; width:100%; height:100%; display:block; overflow:visible; }
  .mi-cur { position:absolute; top:0; bottom:0; width:0; border-left:1px dashed var(--sub); opacity:0; pointer-events:none; transition: opacity .15s; }
  .mi-dot { position:absolute; width:10px; height:10px; margin:-5px 0 0 -5px; border-radius:50%; background: var(--state); box-shadow:0 0 0 3px var(--card); opacity:0; pointer-events:none; transition: opacity .15s; }
  .mi-graph.hover .mi-cur, .mi-graph.hover .mi-dot { opacity:1; }
  .mi-graph .mi-axis { margin-top:0; padding:0 2px; }
  /* the graph sits in a soft rounded well; the filled area is clipped to its rounded corners */
  .mi-graph { padding:12px 12px 8px; border-radius:20px; background: color-mix(in srgb, var(--txt) 4%, transparent); }
  .mi-chart { clip-path: inset(-2px 0 0 0 round 0 0 12px 12px); }
  .mi-range { padding:0 4px; border-radius:6px; background: color-mix(in srgb, var(--card) 70%, transparent); }
  .mi-range { position:absolute; right:0; font-size:11px; color: var(--sub); pointer-events:none; }
  .mi-range.hi { top:0; } .mi-range.lo { bottom:0; }
  [data-big], [data-note] { font-variant-numeric:tabular-nums; }
  .mi-wait { width:100%; border-radius:12px; background: var(--well); }
  .mi-tl { display:flex; gap:2px; width:100%; height:32px; border-radius:10px; overflow:hidden; background: color-mix(in srgb, var(--txt) 10%, transparent); }
  .mi-tl i { background: var(--state); } .mi-tl i.off { background: color-mix(in srgb, var(--txt) 10%, transparent); }
  .mi-axis { align-self:stretch; display:flex; justify-content:space-between; margin-top:-12px; font-size:11px; color: var(--sub); }
  .mi-seg { align-self:center; display:flex; gap:2px; padding:3px; border-radius:14px; background: var(--well); }
  .mi-seg button { min-width:52px; height:32px; padding:0 12px; border-radius:11px; font-size:13px; font-weight:600; color: var(--sub); font-variant-numeric:tabular-nums; }
  .mi-seg button[aria-checked=true] { background: var(--card); color: var(--txt); box-shadow:0 1px 3px rgba(0,0,0,.12); }
  .mi-hval { display:flex; flex-direction:column; align-items:center; gap:6px; padding:8px 0 4px; }
  .mi-hval .mi-big .u { display:block; margin-top:4px; font-size:17px; font-weight:400; letter-spacing:0; color: var(--sub); }
  .mi-hval .mi-big { text-align:center; line-height:1.05; }
  .mi-hfoot { align-self:stretch; display:flex; justify-content:flex-end; margin-top:-10px; }
  .mi-link { display:inline-flex !important; align-items:center; gap:4px; height:32px; padding:0 4px 0 10px; border-radius:10px; font-size:13px; font-weight:600; color: var(--txt); --mdc-icon-size:16px; }
  .mi-link:hover { background: var(--well); } .mi-link ha-icon { color: var(--sub); }
  .mi-log { align-self:stretch; margin:0; padding:0; list-style:none; }
  .mi-log li { display:grid; grid-template-columns:minmax(64px, max-content) 1fr; gap:12px; padding:10px 0; border-top:1px solid var(--edge); font-size:14px; line-height:20px; }
  .mi-log time { white-space:nowrap; color: var(--sub); font-variant-numeric:tabular-nums; }
  .mi-empty { font-size:14px; color: var(--sub); text-align:center; }
  /* settings: the entity's, as Home Assistant's entity settings show them, with the way to change them */
  .mi-form { align-self:stretch; display:grid; gap:14px; }
  .mi-form label { display:grid; gap:4px; font-size:12px; color: var(--sub); }
  .mi-form output { display:flex; align-items:center; height:44px; padding:0 12px; border-radius:12px; border:1px solid var(--edge); color: var(--txt); font-size:15px;
                    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-form .row { display:flex !important; align-items:center; justify-content:space-between; gap:12px; padding-top:14px; border-top:1px solid var(--edge);
                  font-size:15px; color: var(--txt); --mdc-icon-size:24px; }
  .mi-form .row small { display:block; font-size:12px; color: var(--sub); }
  .mi-form .row > span:nth-child(2) { flex:1; min-width:0; }
  .mi-form .row .art { flex:none; }
  /* device settings: editable fields, entity list, device info */
  .mi-form input, .mi-form select { all:unset; box-sizing:border-box; height:44px; padding:0 12px; border-radius:12px; border:1px solid var(--edge); color: var(--txt); font-size:15px;
                                     background: var(--card); width:100%; }
  .mi-form select { appearance:none; cursor:pointer; padding-right:36px; line-height:42px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
                    background: var(--card) no-repeat right 10px center / 20px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23888' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E"); }
  .ds-labels select { line-height:30px; } .er select { line-height:34px; }
  .mi-form :is(input, select):focus-visible { outline:2px solid var(--txt); outline-offset:1px; }
  .mi-form :is(input, select):disabled { opacity:.6; cursor:default; }
  .ds-top { display:flex; align-items:center; gap:12px; }
  .ds-top .art { flex:none; }
  .ds-top b { display:block; font-size:16px; } .ds-top small { display:block; font-size:13px; color: var(--sub); }
  .ds-labels { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
  .ds-label { display:inline-flex !important; align-items:center; gap:6px; height:32px; padding:0 6px 0 12px; border-radius:999px; font-size:13px; color: var(--txt);
              background: color-mix(in srgb, var(--lc, var(--txt)) 14%, transparent); --mdc-icon-size:16px; }
  .ds-label i { width:8px; height:8px; border-radius:50%; background: var(--lc, var(--sub)); }
  .ds-label button { width:22px; height:22px; border-radius:50%; display:grid !important; place-items:center; color: var(--sub); }
  .ds-labels select { width:auto; height:32px; border-radius:999px; font-size:13px; padding:0 30px 0 12px; background-position: right 6px center; background-size:18px; }
  .ds-sec { margin:10px 0 -4px; font-size:13px; font-weight:600; color: var(--sub); text-transform:none; }
  /* the device's name, area and labels: one grouped list, each row says how it changes (pencil, a picker, a tag) */
  .ds-list.ds-fields { overflow:visible; }
  .mi-form .ds-size { cursor:default; flex-wrap:wrap; }
  .mi-form .ds-f > .ds-seg { flex:none; display:flex; gap:2px; padding:3px; border-radius:12px; background: var(--well); }
  .mi-form .ds-f.ds-size { flex-wrap:wrap; row-gap:10px; } .mi-form .ds-f.ds-size > span:first-child { flex:1 0 150px; min-width:0; }
  .ds-seg button { display:grid; place-items:center; min-width:44px; height:30px; padding:0 8px; border-radius:9px; font-size:13px; font-weight:600; color: var(--sub); }
  .ds-seg button[aria-checked=true] { background: var(--card); color: var(--txt); box-shadow:0 1px 3px rgba(0,0,0,.12); }
  .mi-form .ds-f { box-sizing:border-box; margin:0; position:relative; display:flex !important; align-items:center; gap:12px; width:100%; min-height:60px; padding:8px 10px 8px 14px; text-align:left; color: var(--sub); cursor:pointer; --mdc-icon-size:20px; }
  .ds-f > span { flex:1; min-width:0; display:grid; gap:2px; }
  .ds-f small { font-size:12px; color: var(--sub); }
  .ds-f b { font-size:15px; font-weight:500; color: var(--txt); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .ds-f b.none { color: var(--sub); font-weight:400; }
  .ds-f:hover:not([disabled]) { background: color-mix(in srgb, var(--txt) 4%, transparent); }
  .ds-f[disabled] { cursor:default; }
  .ds-fields > :first-child, .ds-fields > :first-child .ds-f { border-radius:16px 16px 0 0; } .ds-fields > :last-child, .ds-fields > :last-child > .ds-f { border-radius:0 0 16px 16px; }
  .mi-form .ds-f select { position:absolute; inset:0; width:100%; height:100%; padding:0; opacity:0 !important; cursor:pointer; border:0; }
  .ds-f select:disabled { cursor:default; }
  .ds-f:has(select:focus-visible) { outline:2px solid var(--txt); outline-offset:-2px; }
  .ds-f.edit { cursor:text; } .ds-f.edit input { all:unset; font-size:15px; font-weight:500; color: var(--txt); width:100%; }
  .ds-f.edit:focus-within { box-shadow: inset 0 0 0 2px var(--txt); border-radius:inherit; }
  /* labels: the row shows them, a plain plus at its end adds or removes (the whole row answers too) */
  .mi-form .ds-f > .ds-plus { flex:none; display:grid; place-items:center; width:32px; height:32px; border-radius:50%; color: var(--txt); background: var(--well); --mdc-icon-size:20px; }
  .ds-f:hover .ds-plus, .ds-f[aria-expanded=true] .ds-plus { background: color-mix(in srgb, var(--txt) 12%, transparent); }
  .ds-lv { display:flex; flex-wrap:wrap; gap:6px; padding-top:2px; }
  .ds-lv .ds-label { height:26px; padding:0 10px; }
  .ds-lwrap { position:relative; }
  .ds-ldrop { right:8px; top:calc(100% - 4px); min-width:220px; max-height:300px; overflow-y:auto; z-index:4; }
  .ds-ldrop button { display:flex; align-items:center; gap:10px; --mdc-icon-size:18px; } .ds-ldrop button span { flex:1; }
  .ds-ldrop button i { width:8px; height:8px; border-radius:50%; background: var(--lc, var(--sub)); }
  .ds-list { display:grid; border:1px solid var(--edge); border-radius:16px; overflow:hidden; }
  .ds-list > * + * { border-top:1px solid var(--edge); }
  .er { display:grid; grid-template-columns:minmax(0,1fr) auto auto; align-items:center; gap:6px; min-height:52px; padding:0 4px 0 0; --mdc-icon-size:22px; }
  .er > button.epick { display:grid !important; grid-template-columns:auto minmax(0,1fr); align-items:center; gap:10px; align-self:stretch; padding:4px 0 4px 12px; text-align:left; }
  .er > button.epick:focus-visible { outline:2px solid var(--txt); outline-offset:-2px; }
  .er .en { min-width:0; } .er .en b { display:block; font-size:14px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .er .en small { display:block; font-size:12px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .er .ei { color: var(--sub); } .er.on .ei { color: var(--state); }
  .er select { height:36px; width:auto; max-width:150px; font-size:13px; padding:0 30px 0 10px; background-position: right 6px center; background-size:18px; }
  /* Settings > Entities */
  .ds-back { display:flex !important; align-items:center; gap:8px; justify-self:start; margin:-4px 0 0 -8px; padding:6px 12px 6px 8px; border-radius:999px; font-size:16px; font-weight:600; color: var(--txt); }
  .ds-back:hover { background: var(--well); }
  .ds-sec span { margin-left:6px; font-weight:400; }
  .ds-n { font-weight:400; color: var(--sub); font-size:14px; }
  .es-sec { display:grid; gap:6px; border-radius:18px; transition: background .12s; }
  .es-sec.es-over { background: color-mix(in srgb, var(--primary-color, #009ac7) 10%, transparent); outline:2px dashed color-mix(in srgb, var(--primary-color, #009ac7) 50%, transparent); outline-offset:2px; }
  .es-hint { font-size:12px; color: var(--sub); margin-top:-2px; }
  .es-hd { position:relative; display:flex; align-items:center; gap:2px; margin-top:6px; }
  .es-hd .ds-sec { margin:0; }
  .es-i { display:grid !important; place-items:center; width:28px; height:28px; border-radius:50%; color: var(--sub); --mdc-icon-size:16px; }
  .es-i:hover, .es-i[aria-expanded=true] { background: var(--well); color: var(--txt); }
  /* what a section means: a tooltip on hover or focus (or pinned by a click); on a phone a small sheet from the bottom */
  .es-tipw { position:relative; display:inline-grid; }
  .es-tip { position:absolute; left:-6px; top:calc(100% + 6px); z-index:6; width:max-content; max-width:260px; padding:8px 12px; border-radius:12px;
            font-size:13px; line-height:18px; font-weight:400; color: var(--card); background: var(--txt); box-shadow:0 6px 20px rgba(0,0,0,.18);
            opacity:0; visibility:hidden; transform:translateY(-4px); transition: opacity .15s, transform .15s, visibility 0s .15s; pointer-events:none; }
  .es-tip::before { content:""; position:absolute; left:14px; top:-5px; width:10px; height:10px; background:inherit; transform:rotate(45deg); border-radius:2px; }
  @media (hover:hover) and (min-width:601px) {
    .es-tipw:hover .es-tip, .es-i:focus-visible + .es-tip, .es-i[aria-expanded=true] + .es-tip { opacity:1; visibility:visible; transform:none; transition-delay:0s; }
  }
  .es-tsheet { position:fixed; inset:0; z-index:20; display:flex; align-items:flex-end; background: rgba(0,0,0,.32); animation: mi-fade .18s ease-out; }
  .es-tcard { box-sizing:border-box; width:100%; padding:8px 20px calc(16px + env(safe-area-inset-bottom, 0px)); border-radius:24px 24px 0 0; background: var(--card); color: var(--txt);
              box-shadow:0 -8px 32px rgba(0,0,0,.2); animation: es-up .24s cubic-bezier(.2,.8,.2,1); }
  @keyframes es-up { from { transform: translateY(100%); } }
  @media (min-width:601px) { .es-tsheet { justify-content:center; } .es-tcard { max-width:420px; margin-bottom:24px; border-radius:24px; } }  /* a touch screen that is not a phone */
  .es-tgrab { width:36px; height:4px; margin:0 auto 14px; border-radius:2px; background: var(--edge); }
  .es-tcard b { display:block; font-size:16px; font-weight:600; } .es-tcard p { margin:6px 0 16px; font-size:14px; line-height:20px; color: var(--sub); }
  .es-tok { display:flex !important; align-items:center; justify-content:center; width:100%; height:44px; border-radius:22px; font-size:14px; font-weight:600; background: var(--well); color: var(--txt); }
  .es-more { margin-left:auto; width:32px; height:32px; --mdc-icon-size:20px; }
  .es-menu { position:absolute; right:0; top:34px; z-index:3; display:grid; min-width:200px; padding:6px; border-radius:16px; background: var(--card); border:1px solid var(--edge);
             box-shadow:0 12px 32px rgba(0,0,0,.18); }
  .es-menu button { padding:10px 12px; border-radius:10px; font-size:14px; color: var(--txt); text-align:left; }
  .es-menu button:hover, .es-menu button:focus-visible { background: var(--well); }
  .es-menu button.arm { color: var(--error-color, #db4437); font-weight:600; }
  .mi-chips[hidden] { display:none !important; }
  .mi-tabs[hidden] { display:none !important; }
  .mi-head { position:relative; }
  .mi-tag { margin-left:6px; padding:1px 6px; border-radius:6px; font-style:normal; font-size:11px; font-weight:600; vertical-align:1px; color: var(--state); background: color-mix(in srgb, var(--state) 14%, transparent); }
  /* grid: tiles that wrap, two across on a phone; "more" opens the rest in place */
  .mi-chips[data-layout=grid] { display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); overflow:visible; padding:12px 16px 4px; }
  .mi-chips[data-layout=grid].open { max-height:42vh; overflow-y:auto; overscroll-behavior:contain; }
  .mi-chips[data-layout=grid] .mi-chip { min-width:0; } .mi-chips[data-layout=grid] .mi-chip b, .mi-chips[data-layout=grid] .mi-chip small { max-width:none; }
  .mi-chips[data-layout=grid] .mi-chip > span { min-width:0; }
  .mi-more { border-style:dashed; color: var(--sub); --mdc-icon-size:22px; } .mi-more b { color: var(--txt); }
  /* switcher: one wide bar with ‹ ›; the full list pops up over the body */
  .mi-chips[data-layout=switch] { position:relative; overflow:visible; padding:12px 12px 4px; align-items:center; gap:4px; }
  .mi-swbar { flex:1 1 auto; min-width:0; } .mi-swbar > span:nth-of-type(1) { flex:1; min-width:0; text-align:left; } .mi-swbar b, .mi-swbar small { max-width:none !important; }
  .mi-swbar b { display:inline !important; }
  .mi-chev { color: var(--sub); --mdc-icon-size:20px; } .mi-count { font-size:12px; color: var(--sub); font-variant-numeric:tabular-nums; }
  .mi-step { flex:none; }
  .mi-home { flex:none; padding:0 12px; } .mi-home > span { display:none; }
  .mi-pop { position:absolute; left:12px; right:12px; bottom:calc(100% - 4px); z-index:4; display:grid; gap:2px; max-height:min(60vh, 440px); overflow-y:auto; overscroll-behavior:contain; padding:6px;
            border-radius:20px; background: var(--card); border:1px solid var(--edge); box-shadow:0 -12px 36px rgba(0,0,0,.18); }
  .mi-pop .mi-prow { border-color:transparent; width:100%; } .mi-pop .mi-prow b, .mi-pop .mi-prow small { max-width:none; }
  .mi-pop .mi-prow b { display:inline; } .mi-pop .mi-prow > span { text-align:left; }
  .mi-pop .mi-prow:hover { background: var(--well); }
  /* main + list: the main one, the picked one, and the way into every feature */
  .mi-chips[data-layout=list] { position:relative; overflow:visible; align-items:center; padding:12px 16px 4px; }
  .mi-pill { height:40px; padding:0 14px 0 10px; border-radius:999px; gap:6px; --mdc-icon-size:20px; min-width:0; flex:0 1 auto; }
  .mi-pill > span { display:flex; align-items:baseline; gap:6px; min-width:0; }
  .mi-pill b { max-width:120px; } .mi-pill small { max-width:90px; }
  .mi-pill.main:not([aria-selected=true]) { background: color-mix(in srgb, var(--state) 10%, transparent); border-color:transparent; }
  .mi-one { max-width:100%; } .mi-one .mi-chev { margin-left:2px; color: var(--sub); --mdc-icon-size:20px; }
  .mi-chips[data-layout=list] .mi-drop { left:12px; right:auto; }
  .mi-dedit { display:flex !important; align-items:center; gap:10px; margin-top:4px; padding:12px 10px; border-top:1px solid var(--edge); border-radius:0 0 12px 12px; font-size:14px; font-weight:600;
              color: var(--txt); --mdc-icon-size:18px; }
  .mi-dedit:hover { background: var(--well); }
  .mi-chips:is([data-layout=bar], [data-layout=peek], [data-layout=summary], [data-layout=dock]) { position:relative; overflow:visible; align-items:center; flex-wrap:wrap; padding:12px 16px 4px; box-sizing:border-box; width:100%; max-width:100%; min-width:0; contain:inline-size; }
  .mi-drop.wide { left:12px; right:12px; width:auto; }
  .mi-bar { flex:1 1 0; min-width:0; display:flex !important; align-items:center; gap:10px; height:48px; padding:0 12px 0 14px; border-radius:16px; background: var(--well); color: var(--sub); --mdc-icon-size:20px; }
  .mi-bar b { flex:1; min-width:0; text-align:left; font-size:14px; font-weight:600; color: var(--txt); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-bar:hover, .mi-bar[aria-expanded=true] { background: color-mix(in srgb, var(--txt) 9%, transparent); }
  .mi-backp { flex:none; } .mi-backp > ha-icon { --mdc-icon-size:18px; color: var(--sub); } .mi-backp ha-state-icon { display:none; }
  .mi-peek { flex:1 1 0; min-width:0; display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; -webkit-mask-image:linear-gradient(90deg, #000 calc(100% - 24px), transparent); mask-image:linear-gradient(90deg, #000 calc(100% - 24px), transparent); padding-right:16px; }
  .mi-peek::-webkit-scrollbar { display:none; } .mi-peek .mi-pill { flex:none; }
  .mi-sline { flex:1; min-width:0; text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-size:14px; color: var(--txt); font-variant-numeric:tabular-nums; }
  .mi-sline span + span::before { content:"·"; margin:0 8px; color: var(--sub); } .mi-sline i { font-style:normal; color: var(--sub); }
  .mi-sgrid { flex:1 0 100%; display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:8px; max-height:42vh; overflow-y:auto; overscroll-behavior:contain; }
  .mi-sgrid .mi-chip { min-width:0; } .mi-sgrid .mi-chip > span { min-width:0; } .mi-sgrid .mi-chip b, .mi-sgrid .mi-chip small { max-width:none; }
  .mi-chips[data-layout=summary] .mi-dedit { flex:1 0 100%; margin:0; border-top:0; border-radius:12px; }
  .mi-dock { gap:6px; } .mi-dk { flex:none; width:44px; height:44px; padding:0; justify-content:center; border-radius:50%; } .mi-dk > span { display:none; }
  .mi-dk[aria-selected=true] { width:auto; padding:0 14px 0 10px; border-radius:999px; } .mi-dk[aria-selected=true] > span { display:block; }
  @media (prefers-reduced-motion: no-preference) { .mi-fold { transition: min-height .26s cubic-bezier(.2,.8,.2,1); } .mi-ftile { transition: background-color .2s; } .mi-mainb { animation: mi-fade .2s ease-out; } }
  .mi-fold { align-self:stretch; flex:none; display:flex; flex-direction:column; align-items:center; gap:20px; position:relative; }
  /* the features run on under the edge: the body fades out at the bottom */
  .mi-body[data-fold] { padding-bottom:56px; -webkit-mask-image:linear-gradient(#000 calc(100% - 64px), transparent); mask-image:linear-gradient(#000 calc(100% - 64px), transparent); }
  .mi-frow[aria-pressed=true] { background: color-mix(in srgb, var(--state) 14%, transparent); } .mi-frow[aria-pressed=true] > ha-icon { color: var(--txt); }
  /* away from the main feature: the way back, in the accent colour, right above the other features */
  /* back to the main feature: the sheet's handle, bent down, over a quiet word */
  .mi-mainb { flex:none; align-self:center; display:flex !important; flex-direction:column; align-items:center; gap:2px; padding:6px 18px 4px; border-radius:14px;
              font-size:13px; font-weight:600; color: var(--primary-color, #03a9f4); }
  .mi-mainb svg { color: color-mix(in srgb, var(--primary-color, #03a9f4) 70%, transparent); transition: transform .2s; }
  .mi-mainb:hover { background: color-mix(in srgb, var(--primary-color, #03a9f4) 8%, transparent); } .mi-mainb:hover svg { transform: translateY(1px); }
  /* one height for the heading and the handle that takes its place */
  .mi-slot { flex:none; align-self:stretch; height:40px; display:flex; align-items:center; margin:-6px 0 -8px; }
  .mi-slot .mi-fh { margin:0; align-self:flex-end; flex:1; line-height:20px; }  /* the title sits on the tiles, 12px above them */
  /* back to the main one: a light that fades up from the tiles, the sheet's handle bent down at its top, the words at its foot */
  .mi-mainb.wide { position:relative; align-self:stretch; width:100%; height:40px; display:flex !important; align-items:center; justify-content:center;
                   padding:0; border-radius:0 0 14px 14px; overflow:hidden; color: var(--txt); background:none; }
  .mi-mainb.wide::before { content:""; position:absolute; inset:0; z-index:-1; transition: opacity .25s;
     background: radial-gradient(120% 140% at 50% 100%, color-mix(in srgb, var(--txt) 9%, transparent) 0%, color-mix(in srgb, var(--txt) 4%, transparent) 45%, transparent 75%);
     -webkit-mask-image: linear-gradient(to right, transparent, #000 18%, #000 82%, transparent); mask-image: linear-gradient(to right, transparent, #000 18%, #000 82%, transparent); opacity:.85; }
  /* the handle alone says it: dark enough to read as a control (3:1 against the sheet), named for screen readers and on hover */
  .mi-mainb.wide .bend { color: color-mix(in srgb, var(--txt) 55%, transparent); transition: transform .25s cubic-bezier(.2,.8,.2,1), color .25s; }
  .mi-mainb.wide:hover::before, .mi-mainb.wide:focus-visible::before { opacity:1; }
  .mi-mainb.wide:hover .bend { transform: translateY(2px) scaleX(1.08); color: var(--txt); }
  .mi-mainb.wide:focus-visible { outline:2px solid var(--primary-text-color, #212121); outline-offset:-2px; }
  .mi-mainb[hidden] { display:none !important; }
  .mi-ghost { position:absolute; left:16px; z-index:2; pointer-events:none; background: var(--card); }
  /* patching the content must not move the scroll (the browser's anchoring did); no browser Back from a sideways swipe in here */
  .mi-body { position:relative; overflow-anchor:none; overscroll-behavior-x:none; }
  /* back, across the sheet: the bent handle, the words, the main one's value */
                color: var(--primary-color, #03a9f4); background: color-mix(in srgb, var(--primary-color, #03a9f4) 10%, transparent); }
  /* back, as a chip that stays at the top of the sheet while you scroll */
                 border-radius:18px; font-size:13px; color: var(--txt); background: color-mix(in srgb, var(--card) 80%, transparent); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
                 box-shadow: 0 4px 16px rgba(0,0,0,.12), 0 0 0 .5px var(--edge); --mdc-icon-size:16px; }
  .mi-mainb:hover { filter:brightness(1.06); }
  .mi-backp { background: var(--primary-color, #03a9f4) !important; border-color:transparent !important; } .mi-backp b, .mi-backp > ha-icon { color: var(--text-primary-color, #fff) !important; }
  .mi-upd { flex:none; align-self:stretch; display:flex; align-items:center; gap:10px; min-height:56px; padding:6px 8px 6px 14px; border-radius:16px; background: color-mix(in srgb, var(--primary-color, #03a9f4) 12%, transparent); --mdc-icon-size:20px; }
  .mi-upd > ha-icon { color: var(--primary-color, #03a9f4); } .mi-upd > span { flex:1; min-width:0; } .mi-upd b { display:block; font-size:14px; font-weight:600; }
  .mi-upd small { display:block; font-size:12px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-upd .mi-btn { min-width:0; height:40px; border-radius:12px; background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); } .mi-upd .mi-btn[disabled] { opacity:.5; cursor:default; }
  .mi-fh { margin-top:0; } .mi-fh, .mi-body > .mi-flist, .mi-body > .mi-fgrid, .mi-dedit.solo { flex:none; }
  .mi-fgrid { align-self:stretch; display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px; }
  /* list: the same features as rows in one rounded group, a line between them */
  .mi-fgrid.list { grid-template-columns:minmax(0, 1fr) !important; gap:0; border:1px solid var(--edge); border-radius:16px; overflow:hidden; }
  .mi-fgrid.list > .mi-ftile { border:0 !important; border-radius:0 !important; min-height:52px; padding:8px 12px; }
  .mi-fgrid.list > .mi-ftile + .mi-ftile { box-shadow: inset 0 1px 0 var(--edge); }
  .mi-fgrid.list .fn { display:flex; align-items:baseline; gap:12px; } .mi-fgrid.list .fn b { flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-fgrid.list .fn small { flex:none; max-width:50%; font-size:14px; }
  @media (max-width:480px) { .mi-fgrid { grid-template-columns:repeat(2, minmax(0, 1fr)); } .mi-slot.has-edit .mi-fh { --fact-w:120px; } }  /* three would cut the names on a phone */
  .mi-frow.mi-ftile { box-sizing:border-box; grid-template-columns:none; display:flex !important; align-items:center; gap:10px; min-height:56px; padding:8px 10px; border-radius:16px; border:1px solid var(--edge); background: var(--card); text-align:left; min-width:0; }
  .mi-ftile .fi { flex:none; display:grid; place-items:center; width:36px; height:36px; border-radius:50%; background: color-mix(in srgb, var(--fc) 18%, transparent); color: var(--fc); --mdc-icon-size:20px; }
  .mi-ftile.ro .fi { background:none; }
  .mi-ftile .fn { flex:1; min-width:0; } .mi-ftile .fn b { font-size:14px; font-weight:500; line-height:20px; }
  .mi-ftile .fn small { display:block; font-size:12px; line-height:16px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-variant-numeric:tabular-nums; }
  .mi-ftile > ha-icon { flex:none; color: var(--sub); --mdc-icon-size:18px; }
  /* the ring: the selected feature, the keyboard's focus, and (later) what an assistant is working on all look the same */
  .hsc-ringable { outline: 2px solid transparent; outline-offset:-1px; }
  .hsc-ringable:focus-visible, .hsc-ringable[data-ai] { outline-color: var(--primary-text-color, #212121); }
  /* the feature on show: tinted in the accent, its own border in the accent too (the border is always there, so nothing moves) */
  .mi-frow.mi-ftile[aria-pressed=true] { border-color: color-mix(in srgb, var(--primary-color, #03a9f4) 55%, transparent); background: color-mix(in srgb, var(--primary-color, #03a9f4) 8%, var(--card)); }
  .mi-ftile { cursor:pointer; }
  .mi-ftile .fi.tg { all:unset; box-sizing:border-box; cursor:pointer; flex:none; display:grid; place-items:center; width:36px; height:36px; border-radius:50%;
                     background: color-mix(in srgb, var(--fc) 18%, transparent); color: var(--fc); --mdc-icon-size:20px; transition: background-color .2s, transform .1s; }
  .mi-ftile .fi.tg:hover { background: color-mix(in srgb, var(--fc) 28%, transparent); } .mi-ftile .fi.tg:active { transform: scale(.92); }
  .mi-ftile .fi.tg:focus-visible { outline:2px solid var(--primary-text-color, #212121); outline-offset:2px; } .mi-dedit.solo { align-self:center; margin:4px 0 0; padding:8px 14px; border:0; border-radius:999px; justify-content:center; gap:6px; font-size:13px; font-weight:500; color:var(--secondary-text-color); }
  .mi-dedit.solo ha-icon { --mdc-icon-size:18px; }
  .mi-fedit { display:inline-flex !important; align-items:center; gap:6px; height:32px; padding:0 14px 0 10px; border-radius:16px; box-sizing:border-box; white-space:nowrap;
              font-size:14px; font-weight:500; color: var(--txt); background: rgba(var(--rgb-primary-text-color, 0,0,0), .06); --mdc-icon-size:18px; }
  .mi-fedit:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .1); }
  .mi-fedit:focus-visible { outline:2px solid var(--primary-color, #03a9f4); outline-offset:2px; }
  .mi-slot { position:relative; }
  .mi-slot > .mi-fact { position:absolute; right:0; bottom:-6px; z-index:1; display:flex; align-items:center; gap:8px; }  /* centred on the heading's line, outside the flow */
  @media (max-width:480px) { .mi-fact .mi-fedit span { display:none; } .mi-fact .mi-fedit { width:32px; padding:0; justify-content:center; } }  /* a phone: the pencil alone */
  .mi-slot.has-edit .mi-fh { padding-right:var(--fact-w, 230px); min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; display:block; }
  .mi-fedit.solo { flex:none; align-self:center; margin:4px 0 0; }
  .mi-solo { flex:1 1 auto; display:flex; flex-direction:column; min-height:0; }
  .mi-allb { flex:none; margin-left:auto; display:inline-flex !important; align-items:center; gap:2px; height:40px; padding:0 8px 0 12px; border-radius:999px;
             font-size:13px; font-weight:600; color: var(--sub); font-variant-numeric:tabular-nums; --mdc-icon-size:20px; }
  .mi-allb:hover, .mi-allb[aria-expanded=true] { background: var(--well); color: var(--txt); }
  .mi-drop { left:auto; right:12px; width:min(340px, calc(100% - 24px)); gap:0; padding:6px; border-radius:18px; }
  .mi-drow { display:grid !important; grid-template-columns:24px minmax(0,1fr) auto 18px; align-items:center; gap:10px; min-height:44px; padding:0 10px; border-radius:12px;
             text-align:left; color: var(--sub); --mdc-icon-size:18px; }
  .mi-drow ha-state-icon { --mdc-icon-size:22px; }
  .mi-drow:hover, .mi-drow:focus-visible { background: var(--well); }
  .mi-drow[aria-selected=true] { background: color-mix(in srgb, var(--txt) 6%, transparent); }
  .mi-drow b { font-size:14px; font-weight:600; color: var(--txt); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-drow small { font-size:13px; white-space:nowrap; font-variant-numeric:tabular-nums; }
  .mi-drow > ha-icon { color: var(--txt); }
  .mi-all { margin-left:auto; --mdc-icon-size:22px; } .mi-all[aria-pressed=true] { border-color: var(--txt); background: color-mix(in srgb, var(--txt) 6%, transparent); }
  .mi-flist { align-self:stretch; display:grid; border:1px solid var(--edge); border-radius:16px; overflow:hidden; }
  .mi-flist > * + * { border-top:1px solid var(--edge); }
  .mi-frow { display:grid !important; grid-template-columns:auto minmax(0,1fr) auto; align-items:center; gap:12px; min-height:60px; padding:0 12px 0 14px; text-align:left; color: var(--sub); --mdc-icon-size:22px; }
  .mi-frow:hover { background: var(--well); } .mi-frow.on { background: color-mix(in srgb, var(--txt) 6%, transparent); }
  .mi-frow b { display:block; font-size:14px; font-weight:600; color: var(--txt); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mi-frow small { display:block; font-size:13px; color: var(--sub); }
  .es-list { display:grid; border:1px solid var(--edge); border-radius:16px; overflow:hidden; }
  .es-list > * + * { border-top:1px solid var(--edge); }
  .es-row { display:grid; grid-template-columns:16px auto minmax(0,1fr) auto auto; align-items:center; gap:8px; min-height:52px; padding:0 4px 0 6px; background: var(--card); --mdc-icon-size:22px; }
  .es-row[draggable=true] { cursor:grab; }
  .es-row.dragging { opacity:.4; }
  .es-row .es-h { color: var(--sub); --mdc-icon-size:16px; opacity:.6; }
  .es-row .ei { color: var(--sub); }
  .es-row.main .ei { color: var(--state); }
  .es-row .en { min-width:0; } .es-row .en b { display:block; font-size:14px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .es-row .en small { display:block; font-size:12px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .es-row .en em { font-style:normal; padding:0 6px; border-radius:6px; background: color-mix(in srgb, var(--txt) 7%, transparent); }
  .es-row select { height:34px; width:auto; font-size:13px; padding:0 28px 0 10px; line-height:32px; background-position: right 6px center; background-size:18px; }
  .es-row select:disabled { opacity:1; background-image:none; padding-right:10px; border-color:transparent; color: var(--sub); }
  .es-drop { display:grid; place-items:center; min-height:52px; font-size:13px; color: var(--sub); }
  /* a small switch for the settings rows */
  .ds-sw { position:relative; flex:none; width:44px; height:26px; margin:0 6px; border-radius:999px; background: color-mix(in srgb, var(--txt) 22%, transparent); transition: background .15s; }
  .ds-sw::after { content:""; position:absolute; top:3px; left:3px; width:20px; height:20px; border-radius:50%; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.3); transition: transform .15s; }
  .ds-sw[aria-checked=true] { background: var(--primary-color, #009ac7); }
  .ds-sw[aria-checked=true]::after { transform: translateX(18px); }
  .ds-sw:focus-visible { outline:2px solid var(--txt); outline-offset:2px; }
  .ds-sw:disabled { opacity:.5; }
  .er .ec { min-width:0; }
  .ds-kv { display:flex; justify-content:space-between; gap:16px; padding:12px 14px; font-size:14px; }
  .ds-kv > span:first-child { color: var(--sub); flex:none; }
  .ds-kv > span:last-child, .ds-kv > button:last-child { text-align:right; min-width:0; overflow-wrap:anywhere; }
  .ds-kv button { color: var(--txt); text-decoration:underline; text-underline-offset:3px; }
  .ds-kv img { width:18px; height:18px; vertical-align:-4px; margin-right:6px; }
  .ds-go { display:flex !important; align-items:center; gap:12px; padding:12px 14px; font-size:14px; color: var(--txt); --mdc-icon-size:22px; }
  .ds-go > span { flex:1; min-width:0; } .ds-go small { display:block; font-size:12px; color: var(--sub); }
  .ds-go > ha-icon:first-child { color: var(--sub); }
  button.ds-go:hover, .er:hover { background: color-mix(in srgb, var(--txt) 4%, transparent); }
  .ds-confirm { display:grid; gap:10px; padding:14px; border-radius:16px; background: color-mix(in srgb, #db4437 10%, transparent); font-size:14px; }
  .ds-confirm div { display:flex; gap:8px; justify-content:flex-end; }
  .ds-confirm .mi-btn { height:40px; border-radius:12px; }
  .ds-confirm .mi-btn.warn { background: var(--error-color, #db4437); color:#fff; }
  /* the one thing in Settings that takes a device away: red, last, and asks first */
  .ds-danger { display:flex !important; align-items:center; justify-content:center; gap:8px; height:48px; margin-top:4px; border-radius:16px; font-size:14px; font-weight:600;
               color: var(--error-color, #db4437); background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent); --mdc-icon-size:20px; }
  .ds-danger:hover { background: color-mix(in srgb, var(--error-color, #db4437) 16%, transparent); }
  .ds-danger:focus-visible { outline:2px solid var(--error-color, #db4437); outline-offset:2px; }
  /* the views of the picked entity: control or reading, history, settings */
  .mi-tabs { display:flex; gap:4px; padding:8px 12px 12px; }
  .mi-au { display:block; align-self:stretch; width:100%; box-sizing:border-box; padding:4px 0 16px; }
  .mi-tabs button { flex:1; display:flex !important; flex-direction:column; align-items:center; gap:2px; padding:6px 0; border-radius:14px; font-size:12px; font-weight:600;
                    color: var(--sub); --mdc-icon-size:22px; }
  .mi-tabs button[aria-selected=true] { background: color-mix(in srgb, var(--txt) 8%, transparent); color: var(--txt); }
  /* motion: the sheet rises and fades in and out, its content fades when the entity or view changes, a pressed control settles */
  @keyframes mi-fade { from { opacity:0 } }
  @keyframes mi-rise { from { opacity:0; transform: translateY(16px) scale(.98) } }
  /* the dialog: from a little below where it settles, fading in on the way; no scaling */
  /* from a little below the place it settles (or above, for a card near the top of the screen), fading in; no scaling */
  @keyframes mi-lift { from { opacity:0; transform: translateY(var(--lift, 28px)); } 55% { opacity:1; } }
  @keyframes mi-dim { from { background-color: transparent; -webkit-backdrop-filter: blur(0); backdrop-filter: blur(0); } }
  @keyframes mi-up { from { transform: translate3d(0, 100%, 0); } }
  @keyframes mi-shade { from { background-color: rgba(0,0,0,0); } }
  @media (max-width:600px) { .mi { -webkit-backdrop-filter:none; backdrop-filter:none; } :is(.mi-sheet, .kd-sheet) { backface-visibility:hidden; } }
  @keyframes mi-settle { from { opacity:.55; transform: scale(.94) } }
  @media (prefers-reduced-motion: no-preference) {
    .mi.in { animation: mi-dim .26s ease-out; }
    .mi.in :is(.mi-sheet, .kd-sheet) { animation: mi-lift .46s cubic-bezier(.32,.72,0,1) .06s backwards; }
    @media (max-width:600px) {  /* a phone: the sheet comes up from the bottom edge, the dim without blur (a blur over the whole screen stutters) */
      .mi.in { animation: mi-shade .3s ease-out; }
      .mi.in :is(.mi-sheet, .kd-sheet) { animation: mi-up .5s cubic-bezier(.32,.72,0,1) backwards; }
    }  /* a phone: the sheet comes up from the bottom edge */
    .mi-body.swap > * { animation: mi-fade .24s ease-out; }
    .mi .settle { animation: mi-settle .28s cubic-bezier(.2,.8,.2,1); }
  }
`;

// how a feature's icon works it, where it can: toggle, press, or turn on
const HSC_TOGGLE = { light: "toggle", switch: "toggle", fan: "toggle", input_boolean: "toggle", siren: "toggle", humidifier: "toggle", automation: "toggle", remote: "toggle",
  cover: "toggle", valve: "toggle", button: "press", input_button: "press", scene: "on", script: "on" };
const HSC_CONTROLLABLE = new Set(["light", "switch", "fan", "cover", "lock", "media_player", "climate", "button", "input_boolean", "input_button", "input_number", "input_select", "input_text",
  "input_datetime", "number", "select", "text", "date", "time", "datetime", "siren", "vacuum", "lawn_mower", "valve", "humidifier", "water_heater", "alarm_control_panel", "scene", "script", "automation", "remote", "update", "camera", "assist_satellite"]);
// the card sizes, drawn small: a cell of the grid, one card in it
const SIZE_ICON = {
  auto: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><path d="M4 12 8 4l4 8M5.5 9h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="15" y="4" width="10" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2"/></svg>`,
  narrow: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><rect x="10" y="2" width="8" height="12" rx="2.5" fill="currentColor"/></svg>`,
  normal: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><rect x="6" y="2" width="16" height="12" rx="3" fill="currentColor"/></svg>`,
  wide: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><rect x="1" y="2" width="26" height="12" rx="3" fill="currentColor"/></svg>`,
  tall: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><rect x="8" y="0" width="12" height="16" rx="3" fill="currentColor"/></svg>`,
  big: `<svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true"><rect x="1" y="0" width="26" height="16" rx="3.5" fill="currentColor"/></svg>`,
};
function openDeviceDialog(host, key, primaryId, pickId, origin) {
  const prev = document.querySelector("hsc-dialog-root"); if (prev) prev.remove();
  const root = document.createElement("hsc-dialog-root");
  const sh = root.attachShadow({ mode: "open" });
  hscLayoutWire(sh);
  hscOnLayout(root, () => "dialog", () => { lastSig = ""; render("soft"); });
  sh.innerHTML = `<style>${MI_CSS}${HSC_GRAB_CSS}${HSC_LT_CSS}</style>
    <div class="mi in"><div class="mi-sheet" role="dialog" aria-modal="true" aria-labelledby="mi-t" tabindex="-1"><div class="hsc-grab" aria-hidden="true"></div>
      <header class="mi-head"><button class="mi-ib mi-hback" data-act="sub:" aria-label="Back" title="Back" hidden>${miIcon("arrow-left")}</button><div style="min-width:0"><small></small><h2 id="mi-t"></h2></div>
        <button class="mi-hpeek" data-act="to-top" title="Back to the top" hidden></button>
        <button class="mi-ib" data-act="close" aria-label="Close" title="Close">${miIcon("close")}</button></header>
      <div class="mi-body" role="tabpanel"></div>
      <div class="mi-chips" role="tablist"></div>
      <nav class="mi-tabs" role="tablist" aria-label="View"></nav>
    </div></div>`;
  artCss(sh);
  const $ = (s) => sh.querySelector(s);
  let pickOpen = false, browse = false, prevSel = null, swipeDir = 0;
  let sel = pickId || primaryId, tab = "control", lastSig = "", dragging = false;  // the main entity stays pinned; a picked one opens selected
  const hist = new Map();  // "<span ms>|<entity id>" -> [[ms, state], …] over that span, null while loading
  // the spans the history view can show; the reading view keeps the last day
  const SPANS = [[36e5, "1 h", ["1 h ago", "30 min", "Now"], "hour"], [864e5, "24 h", ["24 h ago", "12 h", "Now"], "24 hours"],
    [6048e5, "7 d", ["7 days ago", "3 days", "Now"], "7 days"], [2592e6, "30 d", ["30 days ago", "15 days", "Now"], "30 days"]];
  const spanOf = (ms) => SPANS.find((x) => x[0] === ms) || SPANS[1];
  let span = 864e5;
  const hk = (id, ms) => ms + "|" + id;
  const hass = () => host._hass;

  function loadHist(id, ms = 864e5) {
    const k = hk(id, ms);
    if (hist.has(k)) return;
    hist.set(k, null);
    const end = new Date(), start = new Date(end.getTime() - ms);
    Promise.resolve(hass().callWS({ type: "history/history_during_period", start_time: start.toISOString(), end_time: end.toISOString(),
      entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: ms > 864e5 }))
      .then((r) => (r && r[id]) || [])
      .catch(() => [])
      .then((rows) => {
        hist.set(k, rows.map((x) => [typeof x.lu === "number" ? x.lu * 1000 : Date.parse(x.last_changed || x.last_updated), x.s ?? x.state])
          .filter((p) => p[0] && p[1] !== undefined));
        lastSig = ""; render();
      });
  }
  // the device drawn large and grey behind the main entity's control; it follows the level (a blind's slats) and the target (a dial)
  function stage(extra = {}) {
    const k = devArtKey(hass(), key, primaryId), p = hass().states[primaryId];
    if (!k) return "";
    return `<div class="mi-stage" aria-hidden="true">${window.HAI_ART.art(k, 340, { ...devArtState(p), ...extra })}</div>`;
  }
  const hero = (left, right, fill) => `<div class="mi-hero" style="--v:${fill}%">${left}<div class="mi-side">${right}</div></div>`;
  const head = (big, note) => `<p class="mi-state"><b>${esc(big)}</b><small>${esc(note)}</small></p>`;
  const side = (icon, label, act, pressed) => `<button class="mi-btn wide" data-act="${act}"${pressed != null ? ` aria-pressed="${pressed}"` : ""} aria-label="${esc(label)}">${miIcon(icon)}<span>${esc(label)}</span></button>`;
  const btn = (icon, label, act, pressed) => `<button class="mi-btn" data-act="${act}"${pressed != null ? ` aria-pressed="${pressed}"` : ""} aria-label="${esc(label)}" title="${esc(label)}">${miIcon(icon)}</button>`;

  // series drawn in the open view, by entity id, for pointing at them
  const graphs = new Map();
  // a reading over the last day as a stepped line: the value holds until it changes. fill: take the space left in the view
  function chart(id, st, h, fill, ms = 864e5) {
    const k = hk(id, ms), pts = hist.get(k), sp = spanOf(ms);
    if (!hist.has(k)) loadHist(id, ms);
    if (!pts) return `<div class="mi-wait${fill ? " fill" : ""}" style="height:${h}px;${fill ? "flex:1 1 auto;min-height:160px" : ""}" aria-label="Loading history"></div>`;
    const now = Date.now(), t0 = now - ms, w = 360, H = 100;
    const nums = pts.map(([t, s]) => [Math.max(t, t0), parseFloat(s)]).filter((p) => !isNaN(p[1]));
    const cur = parseFloat(st.state); if (!isNaN(cur)) nums.push([now, cur]);
    if (nums.length < 2) return `<p class="mi-empty">No readings in the last ${sp[3]}</p>`;
    const lo = Math.min(...nums.map((p) => p[1])), hi = Math.max(...nums.map((p) => p[1]));
    const x = (t) => ((t - t0) / ms) * w, y = (v) => H - 4 - (hi === lo ? 0.5 : (v - lo) / (hi - lo)) * (H - 8);
    const line = nums.map(([t, v], i) => i ? `H${x(t).toFixed(1)}V${y(v).toFixed(1)}` : `M${x(t).toFixed(1)} ${y(v).toFixed(1)}`).join("") + `H${w}`;
    const dec = hscPrecision(hass(), st) ?? Math.min(2, (String(st.state).split(".")[1] || "").length), unit = st.attributes.unit_of_measurement || "";
    const f = (v) => v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec });
    graphs.set(id, { nums, t0, ms, lo, hi, H, y, f, unit });
    return `<div class="mi-graph${fill ? " fill" : ""}" data-graph="${esc(id)}" style="--h:${h}px">
      <div class="mi-plot"><svg class="mi-chart" viewBox="0 0 ${w} ${H}" preserveAspectRatio="none" role="img" aria-label="Over the last ${sp[3]}, from ${esc(f(lo))} to ${esc(f(hi))} ${esc(unit)}">
        <path d="${line}V${H}H${x(nums[0][0]).toFixed(1)}Z" fill="color-mix(in srgb, var(--state) 14%, transparent)"/>
        <path d="${line}" fill="none" stroke="var(--state)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
        <span class="mi-range hi">${esc(f(hi))}</span><span class="mi-range lo">${esc(f(lo))}</span>
        <span class="mi-cur"></span><span class="mi-dot"></span></div>
      <div class="mi-axis">${sp[2].map((l) => `<span>${l}</span>`).join("")}</div></div>`;
  }
  // pointing at a graph: the value at that moment takes the current value's place, with when it was
  function point(g, e) {
    const s = graphs.get(g.dataset.graph); if (!s) return;
    const r = g.querySelector(".mi-plot").getBoundingClientRect(), fr = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const t = s.t0 + fr * s.ms;
    let v = s.nums[0][1]; for (const [pt, pv] of s.nums) { if (pt <= t) v = pv; else break; }
    g.classList.add("hover");
    g.querySelector(".mi-cur").style.left = fr * 100 + "%";
    const dot = g.querySelector(".mi-dot"); dot.style.left = fr * 100 + "%"; dot.style.top = (s.y(v) / s.H) * 100 + "%";
    const when = new Date(t), mins = Math.round((Date.now() - t) / 60000);
    const ago = mins < 2 ? "now" : mins < 60 ? `${mins} min ago` : mins < 2880 ? `${Math.round(mins / 60)} h ago` : `${Math.round(mins / 1440)} days ago`;
    const time = `${mins < 1440 ? "at " + when.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : when.toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${ago}`;
    const big = sh.querySelector(`[data-big="${CSS.escape(g.dataset.graph)}"]`), note = sh.querySelector(`[data-note="${CSS.escape(g.dataset.graph)}"]`);
    if (big) { big.dataset.orig ??= big.textContent; big.textContent = s.f(v); }
    if (note) { note.dataset.orig ??= note.textContent; note.textContent = big ? time : `${s.f(v)} ${s.unit} ${time}`; }
  }
  function unpoint(g) {
    g.classList.remove("hover");
    for (const el of sh.querySelectorAll(`[data-big="${CSS.escape(g.dataset.graph)}"], [data-note="${CSS.escape(g.dataset.graph)}"]`))
      if (el.dataset.orig != null) { el.textContent = el.dataset.orig; delete el.dataset.orig; }
  }
  function timeline(id, st, ms = 864e5) {
    const k = hk(id, ms), pts = hist.get(k);
    if (!hist.has(k)) loadHist(id, ms);
    if (!pts) return `<div class="mi-wait" style="height:32px"></div>`;
    const now = Date.now(), t0 = now - ms;
    const seg = pts.length ? pts.map(([t, s], i) => [Math.max(t, t0), (pts[i + 1] ? pts[i + 1][0] : now), s]) : [[t0, now, st.state]];
    return `<div class="mi-tl" role="img" aria-label="On and off over the last ${spanOf(ms)[3]}">${seg.filter((s) => s[1] > s[0])
      .map(([a, b, s]) => `<i class="${MI_OFF.has(s) || s === "locked" ? "off" : ""}" style="flex:${((b - a) / ms).toFixed(4)}"></i>`).join("")}</div>`;
  }
  // History: pick the span; the reading (or state) as in the reading view, its graph over the span, then what changed in it.
  // Each part has the way to Home Assistant's own history or logbook, for the same entity and span.
  function historyView(id, st) {
    const h = hass(), numeric = !isNaN(parseFloat(st.state)) && miKind(st) === "reading";
    const sp = spanOf(span), k = hk(id, span), pts = hist.get(k), start = new Date(Date.now() - span).toISOString();
    if (!hist.has(k)) loadHist(id, span);
    const label = shortName(h, id, devName(h, key, primaryId)), ago = miAgo(st.last_changed);
    const seg = `<div class="mi-seg" role="radiogroup" aria-label="Span">${SPANS.map(([ms, l]) => `<button role="radio" aria-checked="${ms === span}" data-act="span:${ms}">${l}</button>`).join("")}</div>`;
    const link = (path, text) => `<button class="mi-link" data-act="go:${esc(path)}">${text}${miIcon("arrow-top-right")}</button>`;
    const q = `?entity_id=${encodeURIComponent(id)}&start_date=${encodeURIComponent(start)}`;
    let top;
    if (numeric) {
      const unit = st.attributes.unit_of_measurement || "";
      const txt = fstate(h, st).replace(new RegExp(`\\s*${unit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`), "");
      const fs = txt.length > 7 ? 32 : txt.length > 5 ? 40 : 52;
      top = `<div class="mi-hval"><p class="mi-big" style="font-size:${fs}px"><b data-big="${esc(id)}">${esc(txt)}</b>${unit ? `<span class="u">${esc(unit)}</span>` : ""}</p>
        <small class="mi-note">${esc(label)}<br><span data-note="${esc(id)}">updated ${ago}</span></small></div>${chart(id, st, 180, false, span)}`;
    } else top = `<div class="mi-hval"><p class="mi-state"><b>${esc(fstate(h, st))}</b><small>${esc(label)} · changed ${ago}</small></p></div>
        ${timeline(id, st, span)}<div class="mi-axis">${sp[2].map((l) => `<span>${l}</span>`).join("")}</div>`;
    const t0 = Date.now() - span, day = new Date(); day.setHours(0, 0, 0, 0);
    const changes = (pts || []).filter(([t]) => t > t0 + 1000);
    const log = changes.slice(-8).reverse().map(([t, s2]) => {
      const d = new Date(t), when = t >= day.getTime() ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : d.toLocaleString([], span > 6048e5 ? { day: "numeric", month: "short" } : { weekday: "short", hour: "2-digit", minute: "2-digit" });
      return `<li><time>${esc(when)}</time><span>Changed to ${esc(fstate(h, { ...st, state: s2 }))}</span></li>`;
    }).join("");
    const more = changes.length > 8 ? `<small>${changes.length} changes</small>` : "";
    return `${seg}${top}<div class="mi-hfoot">${link("/history" + q, "Full history")}</div>
      <p class="mi-h">Logbook ${more}</p>${pts ? (log ? `<ul class="mi-log">${log}</ul>` : `<p class="mi-empty">No changes in the last ${sp[3]}</p>`) : `<div class="mi-wait" style="height:120px"></div>`}
      <div class="mi-hfoot">${link("/logbook" + q, "Full logbook")}</div>`;
  }
  // What the device page has, in the sheet: the device's own settings (name, area, labels, enabled), its entities by what they
  // are with each one's settings behind a cog, where it is used, what it is, and the way to the full device page.
  // A lone entity (no device) keeps its entity settings.
  const dinfo = { loaded: false, labels: null, entry: null, related: null, diag: null };
  // Settings > Entities: one flat list in four sections. Main: the device card's button and drawing follow it (kept in the
  // person's user data). Shown: chips in this sheet. Hidden and Disabled: Home Assistant's own entity settings.
  let sub = "", regs = null, regsLoading = false, regVer = 0;
  function loadRegs(force) {
    if ((regs && !force) || regsLoading) return; regsLoading = true;
    hass().callWS({ type: "config/entity_registry/list" })
      .then((list) => { regs = list.filter((e) => e.device_id === key); })
      .catch(() => { regs = Object.values(hass().entities).filter((e) => e.device_id === key).map((e) => ({ ...e, hidden_by: e.hidden ? "user" : null, disabled_by: null })); })
      .finally(() => { regsLoading = false; regVer++; lastSig = ""; render(); });
  }
  const ES = [["main", "Main feature", "The device card's button and drawing follow it. Drop another feature here to change it."],
    ["shown", "Shown", "Tiles under the main feature in this sheet, ready to tap."], ["hidden", "Hidden", "Out of sight, still working."],
    ["disabled", "Disabled", "Turned off in Home Assistant: no state, no history."]];
  const esOf = (r) => (r.entity_id === primaryId ? "main" : r.disabled_by ? "disabled" : r.hidden_by ? "hidden" : "shown");
  const esType = (r) => (r.entity_category === "config" ? "Setting" : r.entity_category === "diagnostic" ? "Diagnostic" : ER_CTRL.has(domainOf(r.entity_id)) ? "Control" : "Sensor");
  const esName = (h, r) => r.name || r.original_name || (h.states[r.entity_id] && shortName(h, r.entity_id, devName(h, key, primaryId))) || devName(h, key, primaryId);
  function entitiesView(h, admin) {
    if (!regs) return `<div class="mi-wait" style="height:240px"></div>`;
    const dis = admin ? "" : " disabled";
    const rows = (k) => regs.filter((r) => esOf(r) === k).sort((a, b) => esName(h, a).localeCompare(esName(h, b))).map((r) => {
      const st = h.states[r.entity_id], id = r.entity_id;
      const opts = ES.filter(([v]) => k === "main" ? v === "main" : !(v === "main" && (r.disabled_by || !st))).map(([v, l]) => `<option value="${v}"${v === k ? " selected" : ""}>${l}</option>`).join("");
      return `<div class="es-row${k === "main" ? " main" : ""}" draggable="${admin && k !== "main"}" data-eid="${esc(id)}">
        <span class="es-h" aria-hidden="true">${admin && k !== "main" ? miIcon("drag-vertical") : ""}</span>
        <span class="ei">${st ? `<ha-state-icon data-sid="${esc(id)}"></ha-state-icon>` : miIcon((r.icon || r.original_icon || "mdi:shape-outline").replace(/^mdi:/, ""))}</span>
        <span class="en"><b>${esc(esName(h, r))}</b><small><em>${esType(r)}</em>${st ? ` · ${esc(fstate(h, st))}` : ""}</small></span>
        <select data-emove="${esc(id)}" aria-label="Move ${esc(esName(h, r))}"${dis}${k === "main" ? " disabled" : ""}>${opts}</select>
        ${st ? `<button class="mi-ib" data-act="eset:${esc(id)}" aria-label="Settings of ${esc(esName(h, r))}" title="Entity settings">${miIcon("cog-outline")}</button>` : `<span style="width:40px"></span>`}</div>`;
    }).join("");
    // each section: its name, an info button that says what it does, and a menu for all of its entities at once
    return `<div class="mi-form">
      ${ES.map(([k, l, hint]) => {
        const acts = admin ? esBatch(k) : [];
        return `<section class="es-sec" data-sec="${k}"><div class="es-hd"><p class="ds-sec">${l}</p>
            <span class="es-tipw"><button class="es-i" data-act="es-info:${k}" aria-label="What ${l} means" aria-expanded="${esInfo === k}" aria-describedby="es-tip-${k}">${miIcon("information-outline")}</button><span class="es-tip" role="tooltip" id="es-tip-${k}">${hint}</span></span>
            ${acts.length ? `<button class="mi-ib es-more" data-act="es-menu:${k}" aria-label="All ${l.toLowerCase()}" aria-haspopup="menu" aria-expanded="${esMenu === k}">${miIcon("dots-horizontal")}</button>` : ""}
            ${esMenu === k ? `<div class="es-menu" role="menu">${acts.map(([a2, label]) => `<button role="menuitem" data-act="es-batch:${k}:${a2}"${esArm === k + ":" + a2 ? ' class="arm"' : ""}>${esc(esArm === k + ":" + a2 ? label.confirm : label.text)}</button>`).join("")}</div>` : ""}</div>
          <div class="es-list">${rows(k) || `<div class="es-drop">${admin ? "Drag entities here" : "None"}</div>`}</div></section>`; }).join("")}
      ${regs.some((r) => r.disabled_by) ? `<small class="es-hint">Enabling an entity reloads its integration, about 30 seconds.</small>` : ""}</div>
      ${esInfo && esPhone() ? (([, l, hint]) => `<div class="es-tsheet" data-act="es-info-close"><div class="es-tcard" role="dialog" aria-modal="true" aria-labelledby="es-tt" data-act="es-noop">
        <div class="es-tgrab" aria-hidden="true"></div><b id="es-tt">${l}</b><p>${hint}</p><button class="es-tok" data-act="es-info-close">Got it</button></div></div>`)(ES.find(([x]) => x === esInfo)) : ""}`;
  }
  let esInfo = "", esMenu = "", esArm = "";
  const esPhone = () => matchMedia("(max-width:600px), (hover:none)").matches;  // a phone: a small sheet, not a tooltip
  // what a section's menu does to all of its entities; a disable asks a second tap
  function esBatch(k) {
    const n = regs.filter((r) => esOf(r) === k).length;
    if (k === "main") return HSC_PREFS.main[key] ? [["default", { text: "Use the usual main entity" }]] : [];
    if (!n) return [];
    const of = (w) => ({ text: w, confirm: `${w} (${n})? Tap again` });
    if (k === "shown") return [["hidden", { text: "Hide all" }], ["disabled", of("Disable all")]];
    if (k === "hidden") return [["shown", { text: "Show all" }], ["disabled", of("Disable all")]];
    if (k === "disabled") return [["enable", { text: "Enable all" }], ["shown", { text: "Enable and show all" }]];
    return [];
  }
  function esDoBatch(k, a2) {
    const h = hass();
    if (k === "main" && a2 === "default") { delete HSC_PREFS.main[key]; hscPrefsSave(h); primaryId = esDefaultMain(h); regVer++; lastSig = ""; return render(); }
    const ids = regs.filter((r) => esOf(r) === k).map((r) => r.entity_id);
    if (a2 === "enable") { for (const id of ids) { const r = regs.find((x) => x.entity_id === id); Object.assign(r, { disabled_by: null }); h.callWS({ type: "config/entity_registry/update", entity_id: id, disabled_by: null }).catch(() => loadRegs(true)); } regVer++; lastSig = ""; return render(); }
    for (const id of ids) esMove(id, a2);
  }
  // the main entity when none is picked: the first by kind, as the cards choose it
  function esDefaultMain(h) {
    const vis = devEntities(h, key).filter((e) => !(h.entities[e] && h.entities[e].entity_category) && DOMAIN_RANK.includes(domainOf(e)));
    vis.sort((a2, b2) => DOMAIN_RANK.indexOf(domainOf(a2)) - DOMAIN_RANK.indexOf(domainOf(b2)));
    return vis[0] || primaryId;
  }
  // move an entity to a section
  function esMove(id, to) {
    const h = hass(), r = regs.find((x) => x.entity_id === id); if (!r) return;
    const from = esOf(r); if (from === to || from === "main") return;
    const upd = (data) => { Object.assign(r, data); return h.callWS({ type: "config/entity_registry/update", entity_id: id, ...data }).catch((err) => { console.warn("home-summaries: entity update failed", err); loadRegs(true); }); };
    if (to === "main") {
      if (r.disabled_by || !h.states[id]) return;
      if (r.hidden_by) upd({ hidden_by: null });
      HSC_PREFS.main[key] = id; primaryId = id; hscPrefsSave(h);
    } else if (to === "shown") upd({ hidden_by: null, disabled_by: null });
    else if (to === "hidden") upd(r.disabled_by ? { hidden_by: "user", disabled_by: null } : { hidden_by: "user" });
    else if (to === "disabled") upd({ disabled_by: "user" });
    regVer++; lastSig = ""; render();
  }
  let confirmOff = false, confirmDel = false, delErr = "", editName = false, labOpen = false;
  async function loadDinfo() {
    if (dinfo.loaded) return; dinfo.loaded = true;
    const h = hass(), dev = h.devices[key], ws = (m) => h.callWS(m).catch(() => null);
    const entryId = dev.primary_config_entry || (dev.config_entries || [])[0];
    const [labels, entry, related] = await Promise.all([ws({ type: "config/label_registry/list" }), entryId ? ws({ type: "config_entries/get_single", entry_id: entryId }) : null,
      ws({ type: "search/related", item_type: "device", item_id: key })]);
    dinfo.labels = labels || []; dinfo.entry = entry && (entry.config_entry || entry); dinfo.related = related || {};
    // the integrations that let this device go (Home Assistant shows Delete only for those)
    const all = await Promise.all((dev.config_entries || []).map((id) => (id === entryId && entry ? Promise.resolve(entry) : ws({ type: "config_entries/get_single", entry_id: id }))));
    dinfo.removable = all.map((e) => e && (e.config_entry || e)).filter((e) => e && e.supports_remove_device);
    if (dinfo.entry && dinfo.entry.domain) { const d = await ws({ type: "diagnostics/get", domain: dinfo.entry.domain }); dinfo.diag = d && d.handlers && d.handlers.device ? entryId : null; }
    lastSig = ""; render();
  }
  function entitySettings(id, st) {
    const h = hass(), reg = h.entities[id] || {}, aId = entityArea(h, id), area = aId && h.areas[aId];
    return `<div class="mi-form">
      <label>Name<output>${esc(reg.name || st.attributes.friendly_name || id)}</output></label>
      <label>Entity ID<output>${esc(id)}</output></label>
      <div class="row"><span style="flex:none">${miIcon((area && area.icon) || "texture-box")}</span><span>Area<small>${esc((area && area.name) || "No area")}</small></span></div>
      <button class="row" data-act="eset:${esc(id)}"><span style="flex:none">${miIcon("cog")}</span><span>Entity settings<small>Name, icon, area, visible and enabled</small></span>${miIcon("chevron-right")}</button>
    </div>`;
  }
  // the device page's groups: what you control, what it measures, its settings, its diagnostics
  const ER_CTRL = new Set(["light", "switch", "fan", "cover", "lock", "climate", "media_player", "vacuum", "humidifier", "water_heater", "valve", "siren", "button", "scene", "script", "select", "number", "input_boolean", "camera", "lawn_mower", "alarm_control_panel", "remote", "text"]);
  function entityRows(h, ids) {
    return ids.map((id) => {
      const s = h.states[id], d = domainOf(id), reg = h.entities[id] || {}, on = !!activeColor(s);
      let ctl = "";
      if (s.state !== "unavailable") {
        if (["switch", "input_boolean"].includes(d)) ctl = `<button class="ds-sw" role="switch" aria-checked="${s.state === "on"}" aria-label="${esc(shortName(h, id, ""))}" data-act="etoggle:${esc(id)}"></button>`;
        else if (["select", "input_select"].includes(d)) ctl = `<select data-esel="${esc(id)}" aria-label="${esc(shortName(h, id, ""))}">${(s.attributes.options || []).map((o) => `<option${o === s.state ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
        else if (["button", "input_button"].includes(d)) ctl = `<button class="mi-btn t" style="height:36px;border-radius:12px" data-act="epress:${esc(id)}">Press</button>`;
      }
      return `<div class="er${on ? " on" : ""}"><button class="epick" data-ent="${esc(id)}" title="Open in the sheet"><span class="ei"><ha-state-icon data-sid="${esc(id)}"></ha-state-icon></span>
          <span class="en"><b>${esc(shortName(h, id, devName(h, key, primaryId)))}</b><small>${esc(fstate(h, s))}${reg.hidden ? " · hidden" : ""}</small></span></button>
        <span class="ec">${ctl}</span>
        <button class="mi-ib" data-act="eset:${esc(id)}" aria-label="Settings of ${esc(shortName(h, id, ""))}" title="Entity settings">${miIcon("cog-outline")}</button></div>`;
    }).join("");
  }
  // [kind, icon, label, [[icon, name, small, action]]]: what uses the device, and the devices that connect through it
  function relLists(h) {
    const rel = dinfo.related || {}, list = (k, path) => (rel[k] || []).map((e) => h.states[e]).filter(Boolean)
      .map((s2) => [null, s2.attributes.friendly_name || s2.entity_id, "", path(s2)]).sort((a2, b2) => a2[1].localeCompare(b2[1]));
    const kids = Object.values(h.devices).filter((d) => d.via_device_id === key)
      .map((d) => [null, d.name_by_user || d.name, [d.manufacturer, d.model].filter(Boolean).join(" "), "dev:" + d.id]).sort((a2, b2) => a2[1].localeCompare(b2[1]));
    return [["automation", "robot", "Automations", list("automation", (s2) => s2.attributes.id ? `go:/config/automation/edit/${s2.attributes.id}` : `eset:${s2.entity_id}`)],
      ["script", "script-text", "Scripts", list("script", (s2) => `go:/config/script/edit/${s2.entity_id.split(".")[1]}`)],
      ["scene", "palette", "Scenes", list("scene", (s2) => s2.attributes.id ? `go:/config/scene/edit/${s2.attributes.id}` : `eset:${s2.entity_id}`)],
      ["group", "google-circles-communities", "Groups", list("group", (s2) => `eset:${s2.entity_id}`)],
      ["devices", "lan", "Connected devices", kids]];
  }
  const back = (label) => `<button class="ds-back" data-act="sub:">${miIcon("arrow-left")}${esc(label)}</button>`;
  function infoView(h, dev) {
    const via = dev.via_device_id && h.devices[dev.via_device_id], conn = (dev.connections || [])[0], e = dinfo.entry;
    const kv = [["Manufacturer", dev.manufacturer], ["Model", [dev.model, dev.model_id && dev.model_id !== dev.model ? `(${dev.model_id})` : ""].filter(Boolean).join(" ")],
      ["Firmware", dev.sw_version], ["Hardware", dev.hw_version], ["Serial number", dev.serial_number], [conn ? conn[0].toUpperCase().replace("ZIGBEE", "Zigbee").replace("BLUETOOTH", "Bluetooth") : "", conn && conn[1]]]
      .filter(([k, v]) => k && v).map(([k, v]) => `<div class="ds-kv"><span>${esc(k)}</span><span>${esc(v)}</span></div>`);
    if (via) kv.push(`<div class="ds-kv"><span>Connected via</span><button data-act="via">${esc(via.name_by_user || via.name)}</button></div>`);
    if (e) kv.push(`<div class="ds-kv"><span>Integration</span><button data-act="go:/config/integrations/integration/${esc(e.domain)}"><img src="https://brands.home-assistant.io/_/${esc(e.domain)}/icon.png" alt="" onerror="this.remove()">${esc(e.title || e.domain)}</button></div>`);
    // diagnostics are for an issue report: here with the device's details, not on the settings themselves
    const diag = dinfo.diag ? `<div class="ds-list"><button class="ds-go" data-act="diag"><span>Download diagnostics<small>For an issue report</small></span>${miIcon("download")}</button></div>` : "";
    return `<div class="mi-form">${kv.length ? `<div class="ds-list">${kv.join("")}</div>` : `<p class="mi-empty">The integration tells nothing more about this device.</p>`}${diag}</div>`;
  }
  function relView(h, k) {
    const r = relLists(h).find(([x]) => x === k); if (!r) return "";
    const [, icon, label, items] = r;
    return `<div class="mi-form"><div class="ds-list">${items.length ? items.map(([, n, small, act]) =>
      `<button class="ds-go" data-act="${esc(act)}">${miIcon(icon)}<span>${esc(n)}${small ? `<small>${esc(small)}</small>` : ""}</span>${miIcon("chevron-right")}</button>`).join("") : `<div class="es-drop">None</div>`}</div></div>`;
  }
  function settings(id, st) {
    const h = hass(), dev = h.devices && h.devices[key];
    if (!dev) return entitySettings(id, st);
    loadDinfo(); loadRegs();
    const admin = !!(h.user && h.user.is_admin), dis = admin ? "" : " disabled";
    // name, area, labels, enabled
    const areas = Object.values(h.areas).sort((a, b) => a.name.localeCompare(b.name));
    const labels = dinfo.labels || [], mine = dev.labels || [];
    const lab = (lid) => labels.find((l) => l.label_id === lid) || { label_id: lid, name: lid };
    const lc = (c) => (c ? (/^#|rgb/.test(c) ? c : `var(--${c}-color, ${c})`) : "");
    if (sub === "entities") return entitiesView(h, admin);
    if (sub === "info") return infoView(h, dev);
    if (sub.startsWith("rel:")) return relView(h, sub.slice(4));
    let out = `<div class="mi-form">
      <div class="ds-list ds-fields">
        ${editName ? `<label class="ds-f edit"><span><small>Name</small><input data-dname value="${esc(dev.name_by_user || dev.name || "")}" placeholder="${esc(dev.name || "")}" autocomplete="off" enterkeyhint="done"></span>
          <button class="mi-ib" data-act="dname-done" aria-label="Done" title="Done">${miIcon("check")}</button></label>`
        : `<button class="ds-f" data-act="dname-edit"${dis}><span><small>Name</small><b>${esc(dev.name_by_user || dev.name || "")}</b></span>${admin ? miIcon("pencil-outline") : ""}</button>`}
        <label class="ds-f"><span><small>Area</small><b>${esc((dev.area_id && h.areas[dev.area_id] && h.areas[dev.area_id].name) || "No area")}</b></span>${admin ? miIcon("unfold-more-horizontal") : ""}
          <select data-darea aria-label="Area"${dis}><option value="">No area</option>${areas.map((a) => `<option value="${esc(a.area_id)}"${a.area_id === dev.area_id ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>
        <div class="ds-lwrap"><button class="ds-f" data-act="dlabels" aria-label="Labels: add or remove" aria-haspopup="menu" aria-expanded="${labOpen}"${dis}><span><small>Labels</small>
          ${mine.length ? `<span class="ds-lv">${mine.map((lid) => { const l = lab(lid); return `<span class="ds-label" style="--lc:${esc(lc(l.color))}"><i></i>${esc(l.name)}</span>`; }).join("")}</span>` : `<b class="none">None</b>`}</span>${admin ? `<span class="ds-plus" aria-hidden="true">${miIcon("plus")}</span>` : ""}</button>
          ${labOpen ? `<div class="es-menu ds-ldrop" role="menu" aria-label="Labels">${labels.length ? labels.slice().sort((a, b) => a.name.localeCompare(b.name)).map((l) => `<button role="menuitemcheckbox" aria-checked="${mine.includes(l.label_id)}" data-act="dlabel-tog:${esc(l.label_id)}" style="--lc:${esc(lc(l.color))}"><i></i><span>${esc(l.name)}</span>${mine.includes(l.label_id) ? miIcon("check") : ""}</button>`).join("") : `<small class="mi-hm-t">No labels yet. Make them in Settings › Areas, labels & zones.</small>`}</div>` : ""}</div>
        <div class="ds-f ds-size"><span><small>Card size</small><b>${{ auto: `Automatic (${hscAutoSize(h, key)})`, narrow: "Narrow", normal: "Normal", wide: "Wide", tall: "Tall", big: "Wide and tall" }[HSC_PREFS.size[key] || "auto"]}</b></span>
          <span class="ds-seg" role="radiogroup" aria-label="Card size">${[["auto", "Automatic"], ["narrow", "Narrow"], ["normal", "Normal"], ["wide", "Wide"], ["tall", "Tall"], ["big", "Wide and tall"]].map(([v, l]) => `<button role="radio" aria-checked="${(HSC_PREFS.size[key] || "auto") === v}" data-act="dsize:${v}" aria-label="${l}" title="${l}">${SIZE_ICON[v]}</button>`).join("")}</span></div>
      </div>
`;
    // what can grow gets its own view: device info, entities, and each kind of relationship, as one row each with a count
    const vis = devEntities(h, key);
    const parts = regs ? [[1, "main"], [vis.length - 1, "shown"], [regs.filter((r) => !r.disabled_by && r.hidden_by).length, "hidden"], [regs.filter((r) => r.disabled_by).length, "disabled"]]
      .filter(([n]) => n > 0).map(([n, w]) => `${n} ${w}`).join(" · ") : `${vis.length} shown`;
    const go = (sv, icon, label, small, n) => `<button class="ds-go" data-act="sub:${sv}"><span>${esc(label)}${small ? `<small>${esc(small)}</small>` : ""}</span>${n != null ? `<b class="ds-n">${n}</b>` : ""}${miIcon("chevron-right")}</button>`;
    const rels = relLists(h).filter(([, , , items]) => items.length);
    out += `<div class="ds-list" style="margin-top:6px">
      ${go("info", "information-outline", "Device info", [dev.manufacturer, dev.model].filter(Boolean).join(" ") || "Model, firmware, integration")}
      ${go("entities", "format-list-bulleted", "Device features", parts, regs ? regs.length : vis.length)}</div>`;
    if (rels.length) out += `<p class="ds-sec">Used in and connected to</p><div class="ds-list">${rels.map(([k, icon, label, items]) => go("rel:" + k, icon, label, "", items.length)).join("")}</div>`;
    // the way to the rest
    const url = dev.configuration_url;
    if (url) out += `<div class="ds-list" style="margin-top:6px">
      ${url ? `<button class="ds-go" data-act="visit"><span>Visit device<small>${esc(url.replace(/^homeassistant:\/\//, "").replace(/^https?:\/\//, ""))}</small></span>${miIcon("open-in-new")}</button>` : ""}
</div>`;
    out += `${!admin ? "" : confirmOff ? `<div class="ds-confirm" role="alertdialog" aria-label="Disable this device?"><span><b>Disable this device?</b> Its entities stop working and leave your dashboards until you enable it again on the device page.</span>
        <div><button class="mi-btn t" data-act="ddisable-no">Cancel</button><button class="mi-btn t warn" data-act="ddisable-yes">Disable</button></div></div>`
      : `<button class="ds-danger" data-act="ddisable">${miIcon("power")}Disable device</button>`}
    ${!admin || !(dinfo.removable && dinfo.removable.length) ? "" : confirmDel ? `<div class="ds-confirm" role="alertdialog" aria-label="Delete this device?"><span><b>Delete this device?</b> ${esc(dinfo.removable.map((e) => e.title || e.domain).join(" and "))} forgets it, with its entities, their history settings and its place in your rooms. If it is still around, it may come back as a new device.</span>
        <div><button class="mi-btn t" data-act="ddel-no">Cancel</button><button class="mi-btn t warn" data-act="ddel-yes">Delete</button></div></div>`
      : `<button class="ds-danger" data-act="ddel">${miIcon("delete-outline")}Delete device</button>`}
    ${delErr ? `<small class="es-hint" role="alert">${esc(delErr)}</small>` : ""}
    </div>`;
    return out;
  }
  // the control of the picked entity, by what it is
  function control(id, st) {
    const h = hass(), a = st.attributes, main = id === primaryId, kind = miKind(st), d = domainOf(id);
    const label = shortName(h, id, devName(h, key, primaryId)), ago = miAgo(st.last_changed), on = !MI_OFF.has(st.state);
    if (kind === "level") {
      const lk = miLevel(st), v = miLevelValue(st), off = lk !== "cover" && lk !== "number" && st.state === "off";
      const big = lk === "number" ? `<b data-lvnum>${esc(st.state)}</b> ${esc(a.unit_of_measurement || "")}` : off ? `<b data-lvnum>Off</b>` : `<b data-lvnum>${v}</b> %`;
      const what = lk === "cover" ? "Position" : lk === "fan" ? "Speed" : lk === "light" ? "Brightness" : "Value";
      const input = `<input class="pill" type="range" min="0" max="100" value="${v}" data-lv aria-label="${what}" style="--v:${v}%">`;
      const rows = { light: [btn("power", "Power", "toggle", st.state === "on"), btn("palette", "Colour", "more")],
        fan: [btn("power", "Power", "toggle", st.state === "on"), ...(a.oscillating != null ? [btn("arrow-oscillating", "Oscillate", "osc", !!a.oscillating)] : [])],
        cover: [btn("arrow-up", "Open", "c-open"), btn("stop", "Stop", "c-stop"), btn("arrow-down", "Close", "c-close")] }[lk] || [];
      return `<div class="mi-state"><p class="mi-big">${big}</p><small>${esc(what)} · changed ${ago}</small></div>
        ${main ? hero(stage(lk === "cover" || lk === "light" ? { pos: v } : {}), input, off ? 0 : v) : input}${rows.length ? `<div class="mi-row">${rows.join("")}</div>` : ""}`;
    }
    if (kind === "toggle") {
      const sw = `<button class="mi-switch" role="switch" aria-checked="${st.state === "on"}" data-act="toggle" aria-label="${esc(label)}"><span></span></button>`;
      return `${head(st.state === "on" ? "On" : "Off", `${label} · changed ${ago}`)}${main ? hero(stage(), sw, st.state === "on" ? 100 : 0) : sw}`;
    }
    if (kind === "dial") {
      const t = a.temperature ?? a.target_temp_low, cur = a.current_temperature, unit = h.config && h.config.unit_system ? h.config.unit_system.temperature : "°C";
      const lo = a.min_temp ?? 7, hi = a.max_temp ?? 35, f = typeof t === "number" ? Math.round(Math.max(0, Math.min(1, (t - lo) / (hi - lo))) * 100) : 0;
      const action = a.hvac_action ? miCap(a.hvac_action) : fstate(h, st);
      const note = [typeof cur === "number" ? `Room ${fmt(cur)} ${unit}` : "", typeof t === "number" ? `target ${fmt(t)} ${unit}` : ""].filter(Boolean).join(" · ");
      const modes = (a.hvac_modes || []).slice(0, 4).map((m) => `<button class="mi-btn t" data-act="hvac:${m}" aria-pressed="${st.state === m}">${esc(fstate(h, { ...st, state: m }))}</button>`).join("");
      const set = typeof t === "number" ? `${btn("plus", "Raise target", "t+")}<p class="mi-big"><b>${fmt(t)}</b></p>${btn("minus", "Lower target", "t-")}` : `<p class="mi-big"><b>${esc(fstate(h, st))}</b></p>`;
      return `${head(action, note || label)}${main ? hero(stage(typeof t === "number" ? { t: Math.round(t), f } : {}), set, on ? 100 : 0) : `<div class="mi-row">${set}</div>`}${modes ? `<div class="mi-row">${modes}</div>` : ""}`;
    }
    if (kind === "lock") {
      const locked = st.state === "locked";
      const right = side(locked ? "lock-open-variant" : "lock", locked ? "Unlock" : "Lock", locked ? "unlock" : "lock") + (a.supported_features & 1 ? side("door-open", "Open", "open") : "");
      return `${head(fstate(h, st), `${label} · changed ${ago}`)}${main ? hero(stage(), right, locked ? 100 : 0) : `<div class="mi-row">${right}</div>`}`;
    }
    if (kind === "media") {
      const playing = st.state === "playing";
      const title = a.media_title || fstate(h, st), note = [a.media_artist, a.app_name || a.source].filter(Boolean).join(" · ") || label;
      const right = side("skip-previous", "Previous", "prev") + side(playing ? "pause" : "play", playing ? "Pause" : "Play", "play", playing) + side("skip-next", "Next", "next");
      const vol = typeof a.volume_level === "number" ? `<input class="pill bar" type="range" min="0" max="100" value="${Math.round(a.volume_level * 100)}" data-vol aria-label="Volume" style="--v:${Math.round(a.volume_level * 100)}%">` : "";
      return `${head(title, note)}${main ? hero(stage(), right, playing ? 100 : 0) : `<div class="mi-row">${right}</div>`}${vol}`;
    }
    if (kind === "actions") {
      const cleaning = st.state === "cleaning";
      const right = side(cleaning ? "pause" : "play", cleaning ? "Pause" : "Start", cleaning ? "v-pause" : "v-start", cleaning) + side("home", "Dock", "v-dock") + side("map-marker", "Locate", "v-locate");
      return `${head(fstate(h, st), typeof a.battery_level === "number" ? `Battery ${a.battery_level} %` : `${label} · changed ${ago}`)}${main ? hero(stage(), right, cleaning ? 100 : 0) : `<div class="mi-row">${right}</div>`}`;
    }
    if (kind === "cover") {
      const right = side("arrow-up", "Open", "c-open") + side("stop", "Stop", "c-stop") + side("arrow-down", "Close", "c-close");
      return `${head(fstate(h, st), `${label} · changed ${ago}`)}${main ? hero(stage(), right, on ? 100 : 0) : `<div class="mi-row">${right}</div>`}`;
    }
    if (kind === "press") return `${head(label, `Last pressed ${miAgo(st.state) || "never"}`)}<div class="mi-row">${side(d === "scene" ? "palette" : "gesture-tap", d === "script" ? "Run" : d === "scene" ? "Activate" : "Press", "press")}</div>`;
    if (kind === "camera") {
      const src = a.entity_picture ? `${a.entity_picture}${a.entity_picture.includes("?") ? "&" : "?"}t=${Math.floor(Date.now() / 10000)}` : "";
      return `${src ? `<img class="mi-cam" src="${esc(src)}" alt="${esc(label)}">` : ""}${head(fstate(h, st), label)}`;
    }
    // a reading: the number big beside the drawing, the last day under it
    const n = parseFloat(st.state);
    if (!isNaN(n) && st.state.trim() !== "") {
      const unit = a.unit_of_measurement || "";
      const txt = fstate(h, st).replace(new RegExp(`\\s*${unit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`), "");
      const fs = txt.length > 7 ? 32 : txt.length > 5 ? 40 : 52;  // a long number stays inside the column beside the drawing
      const big = `<p class="mi-big" style="font-size:${fs}px"><b data-big="${esc(id)}">${esc(txt)}</b>${unit ? `<span class="u">${esc(unit)}</span>` : ""}</p>`;
      // the main reading and any other reading look the same; only the main one has the device drawn behind it
      return `${hero(main ? stage() : "", `${big}<small class="mi-note">${esc(label)}<br><span data-note="${esc(id)}">updated ${ago}</span></small>`, 0)}${chart(id, st, 112)}`;
    }
    return head(fstate(h, st), `${label} · changed ${ago}`);
  }

  function ents() {
    const h = hass(), cat = (id) => h.entities[id] && h.entities[id].entity_category;
    const ids = devEntities(h, key).filter((id) => h.states[id] && (!h.entities[id] || !h.entities[id].hidden));
    if (!ids.includes(primaryId) && h.states[primaryId]) ids.unshift(primaryId);
    return ids.sort((a, b) => Number(b === primaryId) - Number(a === primaryId) || Number(!!cat(a)) - Number(!!cat(b)));
  }
  // the device art sits in the middle of the control block: the hero plus the rows of buttons right under it
  function placeStage() {
    const s = sh.querySelector(".mi-stage"); if (!s) return;
    const hero = s.parentElement, top = hero.getBoundingClientRect().top;
    let bottom = hero.getBoundingClientRect().bottom;
    for (let n = hero.nextElementSibling; n && n.classList.contains("mi-row"); n = n.nextElementSibling) bottom = n.getBoundingClientRect().bottom;
    s.style.top = (bottom - top) / 2 + "px";
  }
  // "Main + list": every feature as a row with its value; a row opens it
  // Edit features: the same pill as Edit home and Edit room, beside the heading of what it edits
  const editBtn = (h, cls = "") => (h.user && h.user.is_admin ? `<button class="mi-fedit${cls}" data-act="pick-edit" aria-label="Edit what shows here" title="Edit what shows here">${miIcon("pencil-outline")}<span>Edit features</span></button>` : "");
  // rows of features with their values. toggle: the picked one is pressed, and pressing it again goes back to the main feature
  // the control's share of the view: all but a strip, where the way back to the main feature and the first other feature show
  const foldH = (b) => Math.max(240, b.clientHeight - 16 - (b.querySelector(".mi-slot") ? 198 : 190)) + "px";
  // a feature you can work (a switch, a light, a number) has its icon on a tinted disc; a reading has the bare icon
  function featureList(list, dname, toggle) {
    const h = hass();
    // under the control: the features as tiles in the tile card's manner, which people know for entities: a round tinted
    // icon, the name over the state. (The device card's layout stays the device's alone.)
    if (toggle) return `<div class="mi-fgrid${hscLayout("dialog") === "list" ? " list" : ""}">${list.map((id) => {
      const st = h.states[id], col = activeColor(st), ro = !HSC_CONTROLLABLE.has(domainOf(id)), tg = HSC_TOGGLE[domainOf(id)] && !["unavailable", "unknown"].includes(st.state), nm = shortName(h, id, dname);
      // the icon of a feature you can switch switches it, as in the tile card; the rest of the tile opens it
      const ic = tg ? `<button class="fi tg" data-tog="${esc(id)}" aria-label="${esc(`${HSC_TOGGLE[domainOf(id)] === "press" ? "Press" : col ? "Turn off" : "Turn on"} ${nm}`)}" title="${esc(HSC_TOGGLE[domainOf(id)] === "press" ? "Press" : col ? "Turn off" : "Turn on")}"><ha-state-icon data-sid="${esc(id)}"></ha-state-icon></button>`
        : `<span class="fi"><ha-state-icon data-sid="${esc(id)}"></ha-state-icon></span>`;
      return `<div class="mi-frow mi-ftile hsc-ringable${id === sel ? " on" : ""}${ro ? " ro" : ""}" role="button" tabindex="0" data-ent="${esc(id)}" aria-pressed="${id === sel}"${col ? "" : " hai-stroked"} style="--fc:${esc(col || "var(--sub)")}">
        ${ic}<span class="fn"><b>${esc(nm)}</b><small>${esc(fstate(h, st))}</small></span></div>`; }).join("")}</div>`;
    return `<div class="mi-flist">${list.map((id) => `<button class="mi-frow${id === sel ? " on" : ""}" data-ent="${esc(id)}"${toggle ? ` aria-pressed="${id === sel}"` : ""}><span class="ei"><ha-state-icon data-sid="${esc(id)}"></ha-state-icon></span>
      <span><b>${esc(shortName(h, id, dname))}${id === primaryId ? `<i class="mi-tag">Main</i>` : ""}</b><small>${esc(fstate(h, h.states[id]))}</small></span>${miIcon(toggle && id === sel ? "close" : "chevron-right")}</button>`).join("")}</div>`;
  }
  // the header's value shows once the control has scrolled out of sight
  // scrolled past the control, its value joins the device's name in the header, after the dot the tile card uses: "Desk · 962 ppm"
  let peekTxt = "";
  function peek() {
    const b = $(".mi-body"), big = b.querySelector(".mi-fold, .mi-hero, .mi-state"), h2 = $(".mi-head h2");
    const show = tab === "control" && !sub && b.scrollTop > Math.min(160, (big ? big.offsetHeight : 160) * 0.5) && peekTxt;
    let v = h2.querySelector(".mi-hv");
    if (!show) { if (v) v.remove(); return; }
    if (!v) { v = document.createElement("button"); v.className = "mi-hv"; v.dataset.act = "to-top"; v.title = "Back to the top"; h2.appendChild(v); }
    if (v.dataset.t !== peekTxt) { v.dataset.t = peekTxt; v.textContent = peekTxt; v.setAttribute("aria-label", `${peekTxt}. Back to the top`); }
  }
  // swap: true rebuilds the view (another tab, another view); "soft" is another feature of the same device, where the tiles
  // stay put, the control fades over and the view glides back up
  let heldRender = false;
  function render(swap) {
    if (dragging) return;
    { const sm = $(".mi-sheet"); if (sm && sm.dataset.drag) { heldRender = true; return; } }  // the sheet is in the finger's hand: draw after
    if (swap === "soft" && (!$(".mi-body .mi-fold") || tab !== "control")) swap = true;
    // back to the main feature: the feature you were on slides down and away, from where it stands
    let ghost = null;
    if (swap === "soft" && !swipeDir && sel === primaryId && prevSel && prevSel !== primaryId && !still()) {
      const b0 = $(".mi-body"), f0 = b0.querySelector(".mi-fold");
      if (f0) { ghost = f0.cloneNode(true); ghost.classList.add("mi-ghost"); Object.assign(ghost.style, { top: (f0.offsetTop - b0.scrollTop) + "px", width: f0.offsetWidth + "px", height: f0.offsetHeight + "px" }); }
    }
    const f = sh.activeElement;
    if (!swap && f && f.matches && f.matches(".mi-form input, .mi-form select")) return;  // a field being edited stays as typed
    const h = hass(), list = ents(), p = h.states[primaryId];
    if (!list.includes(sel)) sel = primaryId;
    const st = h.states[sel];
    if (!st || !p) return close();
    const dv = h.devices && h.devices[key];
    { const au = $(".mi-body hsc-area-automations"); if (au) au.hass = h; }  // the Automations tab keeps itself up to date
    const sig = JSON.stringify([sel, tab, sub, HSC_PREFS.size[key] || "", hscSize(h, key), confirmDel, delErr, !!(dinfo.removable && dinfo.removable.length), hscUpdates(h, key).map((u) => [u.attributes.latest_version, !!u.attributes.in_progress]), editName, labOpen, pickOpen, browse, regVer, primaryId, esInfo, esMenu, esArm, span, !!hist.get(hk(sel, tab === "history" ? span : 864e5)), tab === "settings" && dv ? [dv.name_by_user, dv.area_id, dv.labels, dinfo.loaded && !!dinfo.labels, confirmOff,
      devEntities(h, key).map((e) => h.states[e] && h.states[e].state)] : 0, ...list.map((id) => { const s = h.states[id]; return [s.state, s.last_changed, s.attributes.brightness, s.attributes.percentage,
      s.attributes.current_position, s.attributes.temperature, s.attributes.hvac_action, s.attributes.media_title, s.attributes.volume_level]; })]);
    if (sig === lastSig) return;
    lastSig = sig;
    const dname = devName(h, key, primaryId);
    // in a view of the settings, the header is the way back: the device and Settings over the view's name
    const SUBS = { entities: "Device features", info: "Device info", "rel:automation": "Automations", "rel:script": "Scripts", "rel:scene": "Scenes", "rel:group": "Groups", "rel:devices": "Connected devices" };
    const inSub = tab === "settings" && sub && SUBS[sub], inBrowse = false;
    $(".mi-hback").hidden = !inSub;
    $(".mi-head small").textContent = inSub ? `${dname} › Settings` : areaNameOf(h, primaryId) || "No area";
    $(".mi-head h2").textContent = inSub ? SUBS[sub] : dname;
    { const hp = $(".mi-hpeek"), txt = fstate(h, st); peekTxt = txt; hp.hidden = true;
      hp.setAttribute("aria-label", `${shortName(h, sel, dname)}: ${txt}. Back to the top`); peek(); }
    $(".mi").style.setProperty("--state", activeColor(st) || activeColor(p) || MI_GREY);
    // body
    const body = $(".mi-body"), top = body.scrollTop;
    let html = inBrowse ? featureList(list, dname) : tab === "history" ? historyView(sel, st) : tab === "settings" ? settings(sel, st)
      : tab === "autos" ? `<hsc-area-automations class="mi-au"></hsc-area-automations>` : control(sel, st);
    // an update for the device: said once at the top of the control view, with the button to install it
    const ups = tab === "control" ? hscUpdates(h, key) : [];
    if (ups.length) { const u = ups[0], ua = u.attributes, busy = !!ua.in_progress, admin = !!(h.user && h.user.is_admin);
      html = `<div class="mi-upd">${miIcon("arrow-up-bold")}<span><b>${busy ? "Installing update" : "Update available"}</b><small>${esc([ua.title, ua.latest_version ? `${ua.installed_version || "?"} → ${ua.latest_version}` : ""].filter(Boolean).join(" · "))}${ups.length > 1 ? ` · and ${ups.length - 1} more` : ""}</small></span>
        ${ua.release_url ? `<a class="mi-ib" href="${esc(ua.release_url)}" target="_blank" rel="noreferrer" aria-label="Release notes" title="Release notes">${miIcon("open-in-new")}</a>` : ""}
        ${admin ? `<button class="mi-btn t" data-act="upd-install:${esc(u.entity_id)}"${busy ? " disabled" : ""}>${busy ? "Installing…" : "Install"}</button>` : ""}</div>${html}`; }
    // what the device is, in a word, from its main feature: "Other switch features"
    const kindWord = { light: "light", switch: "switch", media_player: "media player", climate: "thermostat", cover: "cover", fan: "fan", lock: "lock", vacuum: "vacuum", camera: "camera",
      humidifier: "humidifier", water_heater: "water heater", valve: "valve", siren: "siren", lawn_mower: "mower", sensor: "sensor", binary_sensor: "sensor", assist_satellite: "voice assistant" }[domainOf(primaryId)] || "device";
    const away = sel !== primaryId, mainName = shortName(h, primaryId, dname), mainVal = fstate(h, h.states[primaryId]);
    const bend = `<svg viewBox="0 0 40 10" width="40" height="10" aria-hidden="true"><path d="M3 2.5 20 7.5 37 2.5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const tiles = list.filter((id) => id !== primaryId);
    // the handle takes the heading's place, in a slot of one height, so going there and back moves nothing below it
    const heading = `<p class="mi-h mi-fh">Other ${kindWord} features</p>`;
    const slot = `<div class="mi-slot${away ? "" : " has-edit"}">${away ? "" : `<div class="mi-fact">${hscLayoutToggle("dialog", true)}${editBtn(h)}</div>`}${away ? `<button class="mi-mainb wide" data-act="pick-main" aria-label="Back to ${esc(mainName)}" title="Back to ${esc(mainName)}"><svg class="bend" viewBox="0 0 44 10" width="44" height="10" aria-hidden="true"><path d="M4 3 22 7.5 40 3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : heading}</div>`;
    const feats = tab === "control" && list.length > 1 ? `${slot}${featureList(tiles, dname, true)}` : "";
    const solo = !feats && tab === "control" && !inBrowse ? editBtn(h, " solo") : "";
    const all = feats ? `<div class="mi-fold">${html}</div>${feats}` : solo ? `<div class="mi-solo">${html}</div>${solo}` : html;
    if (swap === true) body.innerHTML = all;
    else { const tpl = document.createElement("div"); tpl.innerHTML = all; hscMorph(body, tpl); }  // a value changed: patch, don't rebuild
    { const au = body.querySelector("hsc-area-automations"); if (au) { au.device = key; au.hass = h; } }
    const view = inBrowse || tab !== "control" ? "" : body.querySelector(".mi-graph, .mi-wait.fill") ? "graph" : "center", fold = body.querySelector(".mi-fold");
    const soloEl = body.querySelector(":scope > .mi-solo");
    body.dataset.view = fold || soloEl ? "" : view; body.toggleAttribute("data-fold", !!fold);
    if (soloEl) soloEl.dataset.view = view;
    // below the fold: the control takes the view but for a sliver, where the features' heading and first row peek in
    if (fold) { fold.dataset.view = view; fold.style.minHeight = foldH(body); }
    body.setAttribute("aria-label", shortName(h, sel, dname));
    body.querySelectorAll("ha-state-icon").forEach((si) => { si.hass = h; si.stateObj = si.dataset.sid ? h.states[si.dataset.sid] : st; });
    placeStage();
    if (swap === "soft") {
      body.scrollTop = top;
      const calm = still(), fd = body.querySelector(".mi-fold");
      setTimeout(() => { swipeDir = 0; }, 0);
      if (ghost) { body.appendChild(ghost); ghost.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(72px)" }], { duration: 280, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" }); setTimeout(() => ghost.remove(), 320); }
      if (body.scrollTo) body.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); else body.scrollTop = 0;
      if (fd && fd.animate && !calm) {
        // a feature tapped below rises from below into the view; the main one, coming back, settles in from just above
        const up = sel !== primaryId, across = up && prevSel && prevSel !== primaryId, kids = [...fd.children].filter((el) => !el.classList.contains("mi-upd"));
        if (across && !swipeDir) kids.forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" }));  // from one other feature to the next: a fade
        else if (swipeDir) { const d = swipeDir; kids.forEach((el) => el.animate([{ opacity: 0, transform: `translateX(${d * 64}px)` }, { opacity: 1, transform: "none" }], { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)" })); }
        else kids.forEach((el, n) => el.animate(up ? [{ opacity: 0, transform: "translateY(56px)" }, { opacity: 1, transform: "none" }] : [{ opacity: 0, transform: "translateY(-14px)" }, { opacity: 1, transform: "none" }],
          { duration: up ? 360 : 300, delay: (up ? n * 35 : 120 + n * 20), easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
        // and the tile you came from, or went to, answers


        const bb = body.querySelector(".mi-mainb:not([hidden])");
        if (bb && sel !== primaryId) bb.animate([{ opacity: 0, transform: "translateY(-6px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" });
      }
    } else if (swap) { body.scrollTop = 0; body.classList.remove("swap"); void body.offsetWidth; body.classList.add("swap"); } else body.scrollTop = top;
    $(".mi-chips").hidden = true;  // the features are below the fold, not in a bar
    // views
    const kind = miKind(st), read = !MI_CONTROLS.has(kind);
    const TABS = [["control", read ? (kind === "camera" ? "Live" : "Reading") : "Control", read ? "eye-outline" : "tune-variant"], ["history", "History", "chart-line"],
      ...(h.devices && h.devices[key] ? [["autos", "Automations", "robot-outline"]] : []), ["settings", "Settings", "cog-outline"]];
    $(".mi-tabs").hidden = inBrowse;
    { const tb = document.createElement("div"); tb.innerHTML = TABS.map(([t, l, n]) => `<button role="tab" aria-selected="${t === tab}" data-tab="${t}">${miIcon(n)}${l}</button>`).join(""); hscMorph($(".mi-tabs"), tb); }
    { const fd = body.querySelector(".mi-fold"); if (fd) fd.style.minHeight = foldH(body); }  // again, now that the bar under the body is gone
  }

  // what the buttons do
  function act(name, el) {
    const h = hass(), st = h.states[sel], a = st && st.attributes, d = domainOf(sel), call = (dom, svc, data = {}) => h.callService(dom, svc, { entity_id: sel, ...data });
    const step = (a && a.target_temp_step) || (h.config && h.config.unit_system && h.config.unit_system.temperature === "°F" ? 1 : 0.5);
    if (name === "close") return close();
    if (name === "more") { close(); return openMoreInfo(host, sel); }
    if (name === "esettings") name = "eset:" + sel;
    // an entity's own settings: Home Assistant's entity settings dialog
    if (name.startsWith("eset:")) { close(); return host.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: name.slice(5), view: "settings" }, bubbles: true, composed: true })); }
    if (name.startsWith("etoggle:")) return h.callService("homeassistant", "toggle", { entity_id: name.slice(8) });
    if (name.startsWith("epress:")) { const e = name.slice(7); return h.callService(domainOf(e), "press", { entity_id: e }); }
    if (name.startsWith("go:")) { close(); return history_push(name.slice(3)); }
    if (name.startsWith("span:")) { span = Number(name.slice(5)); lastSig = ""; return render(); }
    if (name === "pick-edit") { pickOpen = false; tab = "settings"; sub = "entities"; esInfo = esMenu = esArm = ""; loadRegs(true); lastSig = ""; return render(true); }
    if (name.startsWith("upd-install:")) return h.callService("update", "install", { entity_id: name.slice(12) });
    if (name === "to-top") { const b = $(".mi-body"); return b.scrollTo ? b.scrollTo({ top: 0, behavior: still() ? "auto" : "smooth" }) : (b.scrollTop = 0); }
    if (name === "pick-main") { prevSel = sel; sel = primaryId; pickOpen = false; lastSig = ""; return render("soft"); }
    if (name === "pick-open") { pickOpen = !pickOpen; lastSig = ""; return render(); }
    if (name === "pick-browse") { browse = !browse; lastSig = ""; return render(true); }
    if (name.startsWith("pick-step:")) { const l = ents(), i = l.indexOf(sel); sel = l[(i + Number(name.slice(10)) + l.length) % l.length]; lastSig = ""; return render(true); }
    if (name.startsWith("sub:")) { browse = false; sub = name.slice(4); esInfo = esMenu = esArm = ""; if (sub) loadRegs(true); lastSig = ""; return render(true); }
    if (name.startsWith("es-info:")) { const k = name.slice(8); esInfo = esInfo === k ? "" : k; lastSig = ""; return render(); }
    if (name === "es-info-close") { esInfo = ""; lastSig = ""; return render(); }
    if (name === "es-noop") return;
    if (name.startsWith("es-menu:")) { const k = name.slice(8); esMenu = esMenu === k ? "" : k; esArm = ""; lastSig = ""; return render(); }
    if (name.startsWith("es-batch:")) {
      const [, k, a2] = name.split(":"), item = esBatch(k).find(([x]) => x === a2);
      if (item && item[1].confirm && esArm !== k + ":" + a2) { esArm = k + ":" + a2; lastSig = ""; return render(); }
      esMenu = esArm = ""; esDoBatch(k, a2); lastSig = ""; return render();
    }
    const upd = (data) => h.callWS({ type: "config/device_registry/update", device_id: key, ...data }).catch((err) => console.warn("home-summaries: device update failed", err));
    if (name === "dname-edit") { editName = true; lastSig = ""; render(); const i = sh.querySelector("[data-dname]"); if (i) { i.focus(); i.select(); } return; }
    if (name === "dname-done") { const i = sh.querySelector("[data-dname]"); if (i) i.blur(); return; }
    if (name === "dlabels") { labOpen = !labOpen; lastSig = ""; return render(); }
    if (name.startsWith("dlabel-tog:")) { const dev = h.devices[key], id = name.slice(11), cur = dev.labels || []; return upd({ labels: cur.includes(id) ? cur.filter((l) => l !== id) : [...cur, id] }); }
    if (name.startsWith("dlabel-rm:")) { const dev = h.devices[key]; return upd({ labels: (dev.labels || []).filter((l) => l !== name.slice(10)) }); }
    if (name === "ddisable") { confirmOff = true; lastSig = ""; render(); const c = sh.querySelector(".ds-confirm"); if (c) { c.scrollIntoView({ block: "nearest" }); c.querySelector("button").focus(); } return; }
    if (name.startsWith("dsize:")) { const v = name.slice(6); if (v === "auto") delete HSC_PREFS.size[key]; else HSC_PREFS.size[key] = v; hscPrefsSave(h); lastSig = ""; return render(); }
    if (name === "ddel") { confirmDel = true; delErr = ""; lastSig = ""; render(); const c = [...sh.querySelectorAll(".ds-confirm")].pop(); if (c) { c.scrollIntoView({ block: "nearest" }); c.querySelector("button").focus(); } return; }
    if (name === "ddel-no") { confirmDel = false; lastSig = ""; return render(); }
    if (name === "ddel-yes") {
      confirmDel = false;
      (async () => { try { for (const e of dinfo.removable) await h.callWS({ type: "config/device_registry/remove_config_entry", device_id: key, config_entry_id: e.entry_id }); close(); }
        catch (err) { delErr = `Couldn't delete: ${(err && err.message) || "the integration refused"}`; lastSig = ""; render(); } })();
      return;
    }
    if (name === "ddisable-no") { confirmOff = false; lastSig = ""; return render(); }
    if (name === "ddisable-yes") { confirmOff = false; return upd({ disabled_by: "user" }); }
    if (name.startsWith("dev:")) {
      const v = name.slice(4), p = typeof hscDevices === "function" && hscDevices(h).find((x) => x.key === v);
      if (p) return openDeviceDialog(host, v, p.id);
      close(); return history_push(`/config/devices/device/${v}`);
    }
    if (name === "via") {
      const v = h.devices[key].via_device_id, p = typeof hscDevices === "function" && hscDevices(h).find((x) => x.key === v);
      if (p) return openDeviceDialog(host, v, p.id);
      close(); return history_push(`/config/devices/device/${v}`);
    }
    if (name === "visit") { const u = h.devices[key].configuration_url; if (u.startsWith("homeassistant://")) { close(); return history_push(u.slice(15)); } return window.open(u, "_blank", "noopener"); }
    if (name === "diag") {
      return h.callWS({ type: "auth/sign_path", path: `/api/diagnostics/config_entry/${dinfo.diag}/device/${key}` }).then((r) => {
        const a2 = document.createElement("a"); a2.href = r.path; a2.download = ""; document.body.appendChild(a2); a2.click(); a2.remove();
      }).catch((err) => console.warn("home-summaries: diagnostics failed", err));
    }
    if (name === "dsettings") { close(); history_push(`/config/devices/device/${key}`); return; }
    if (el) { el.classList.remove("settle"); void el.offsetWidth; el.classList.add("settle"); }
    if (name === "toggle") return call(["light", "switch", "fan", "input_boolean", "siren", "humidifier"].includes(d) ? d : "homeassistant", "toggle");
    if (name === "osc") return call("fan", "oscillate", { oscillating: !a.oscillating });
    if (name.startsWith("hvac:")) return call("climate", "set_hvac_mode", { hvac_mode: name.slice(5) });
    if (name === "t+" || name === "t-") { const t = a.temperature ?? a.target_temp_low; return call("climate", "set_temperature", { temperature: Math.round((t + (name === "t+" ? step : -step)) * 10) / 10 }); }
    if (name === "lock" || name === "unlock" || name === "open") return call("lock", name);
    if (name === "prev") return call("media_player", "media_previous_track");
    if (name === "next") return call("media_player", "media_next_track");
    if (name === "play") return call("media_player", "media_play_pause");
    if (name === "v-start") return call("vacuum", "start");
    if (name === "v-pause") return call("vacuum", "pause");
    if (name === "v-dock") return call("vacuum", "return_to_base");
    if (name === "v-locate") return call("vacuum", "locate");
    if (name === "c-open") return call("cover", "open_cover");
    if (name === "c-stop") return call("cover", "stop_cover");
    if (name === "c-close") return call("cover", "close_cover");
    if (name === "press") return call(d, d === "scene" || d === "script" ? "turn_on" : "press");
  }
  function history_push(path) { history.pushState(null, "", path); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
  function setLevel(v) {
    const h = hass(), st = h.states[sel], a = st.attributes, d = domainOf(sel), lk = miLevel(st), call = (dom, svc, data = {}) => h.callService(dom, svc, { entity_id: sel, ...data });
    if (lk === "light") return v === 0 ? call("light", "turn_off") : call("light", "turn_on", { brightness_pct: v });
    if (lk === "fan") return v === 0 ? call("fan", "turn_off") : call("fan", "set_percentage", { percentage: v });
    if (lk === "cover") return call("cover", "set_cover_position", { position: v });
    if (lk === "number") { const lo = a.min ?? 0, hi = a.max ?? 100, s = a.step || 1; return call(d, "set_value", { value: Math.round((lo + (v / 100) * (hi - lo)) / s) * s }); }
  }

  const sheet = $(".mi-sheet");
  sheet.addEventListener("click", (e) => {
    const tog = e.target.closest("[data-tog]");
    if (tog) { e.stopPropagation(); const id = tog.dataset.tog, d = domainOf(id), how = HSC_TOGGLE[d], hh = hass();
      if (how === "press") hh.callService(d, "press", { entity_id: id }); else if (how === "on") hh.callService(d, "turn_on", { entity_id: id }); else hh.callService(d, "toggle", { entity_id: id });
      return; }
    const t = e.target.closest("[data-ent],[data-tab],[data-act]");
    if (esMenu && !(t && t.dataset.act && /^es-(menu|batch):/.test(t.dataset.act))) { esMenu = esArm = ""; lastSig = ""; render(); }
    if (esInfo && !esPhone() && !(t && t.dataset.act && /^es-info/.test(t.dataset.act))) { esInfo = ""; lastSig = ""; render(); }
    if (labOpen && !(t && t.dataset.act && /^dlabel/.test(t.dataset.act))) { labOpen = false; lastSig = ""; render(); }
    if (pickOpen && !(t && (t.dataset.act === "pick-open" || t.closest(".mi-pop, .mi-sgrid")))) { pickOpen = false; lastSig = ""; render(); }
    if (!t) return;
    // an entity row in the settings opens that entity's control; a chip keeps the view
    if (t.dataset.ent) { const row = t.closest(".er, .mi-frow"), was = pickOpen; browse = false; pickOpen = false;
      if (t.dataset.ent !== sel || row || was) { const soft = t.matches(".mi-ftile"); prevSel = sel; sel = t.matches(".mi-frow[aria-pressed=true]") ? primaryId : t.dataset.ent; if (row) tab = "control"; lastSig = ""; render(soft ? "soft" : true); } return; }
    if (t.dataset.tab) { if (t.dataset.tab !== tab || sub) { tab = t.dataset.tab; sub = ""; lastSig = ""; render(true); } return; }
    act(t.dataset.act, t);
  });
  let dragId = null;
  sheet.addEventListener("dragstart", (e) => { const r = e.target.closest && e.target.closest(".es-row[draggable=true]"); if (!r) return; dragId = r.dataset.eid; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", dragId); r.classList.add("dragging"); });
  sheet.addEventListener("dragend", () => { dragId = null; sh.querySelectorAll(".dragging, .es-over").forEach((x) => x.classList.remove("dragging", "es-over")); });
  sheet.addEventListener("dragover", (e) => { const s2 = dragId && e.target.closest && e.target.closest(".es-sec"); if (!s2) return; e.preventDefault(); sh.querySelectorAll(".es-over").forEach((x) => x !== s2 && x.classList.remove("es-over")); s2.classList.add("es-over"); });
  sheet.addEventListener("drop", (e) => { const s2 = dragId && e.target.closest && e.target.closest(".es-sec"); if (!s2) return; e.preventDefault(); const id = dragId; dragId = null; esMove(id, s2.dataset.sec); });
  sheet.addEventListener("pointermove", (e) => { const g = e.target.closest && e.target.closest(".mi-graph"); if (g) point(g, e); });
  sheet.addEventListener("pointerdown", (e) => { const g = e.target.closest && e.target.closest(".mi-graph"); if (g) point(g, e); });
  sheet.addEventListener("pointerout", (e) => { const g = e.target.closest && e.target.closest(".mi-graph"); if (g && !g.contains(e.relatedTarget)) unpoint(g); });
  sheet.addEventListener("input", (e) => {
    const t = e.target;
    if (t.matches("[data-lv]")) {
      dragging = true;
      const v = +t.value, st = hass().states[sel], lk = miLevel(st);
      t.style.setProperty("--v", v + "%");
      const num = sh.querySelector("[data-lvnum]");
      if (num && lk !== "number") { num.textContent = v === 0 && lk !== "cover" ? "Off" : String(v); num.nextSibling && (num.nextSibling.textContent = v === 0 && lk !== "cover" ? "" : " %"); }
      if (sel === primaryId && (lk === "cover" || lk === "light") && (window.HAI_ART.devices[devArtKey(hass(), key, primaryId)] || {}).pos) { const s = sh.querySelector(".mi-stage"); if (s) { s.outerHTML = stage({ pos: v }); placeStage(); } }
    }
    if (t.matches("[data-vol]")) { dragging = true; t.style.setProperty("--v", t.value + "%"); }
  });
  sheet.addEventListener("focusout", (e) => { if (e.target.matches && e.target.matches("[data-dname]")) setTimeout(() => { editName = false; lastSig = ""; render(); }, 0); });
  sheet.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".mi-ftile")) { e.preventDefault(); e.target.click(); } });
  sheet.addEventListener("keydown", (e) => { if (e.target.matches && e.target.matches("[data-dname]") && e.key === "Escape") { e.stopPropagation(); const dev = hass().devices[key]; e.target.value = dev.name_by_user || dev.name || ""; e.target.blur(); } });
  sheet.addEventListener("change", (e) => {
    const t = e.target, h = hass(), upd = (data) => h.callWS({ type: "config/device_registry/update", device_id: key, ...data }).catch((err) => console.warn("home-summaries: device update failed", err));
    if (t.matches("[data-dname]")) { const dev = h.devices[key], v = t.value.trim(); t.blur(); if (v !== (dev.name_by_user || dev.name || "")) upd({ name_by_user: v && v !== dev.name ? v : null }); }
    if (t.matches("[data-darea]")) { t.blur(); upd({ area_id: t.value || null }); }
    if (t.matches("[data-dlabel]") && t.value) { const v = t.value; t.blur(); upd({ labels: [...(h.devices[key].labels || []), v] }); }
    if (t.matches("[data-emove]")) { t.blur(); return esMove(t.dataset.emove, t.value); }
    if (t.matches("[data-esel]")) { t.blur(); const id = t.dataset.esel; h.callService(domainOf(id), "select_option", { entity_id: id, option: t.value }); }
    if (t.matches("[data-lv]")) { dragging = false; lastSig = ""; setLevel(+t.value); }
    if (t.matches("[data-vol]")) { dragging = false; lastSig = ""; hass().callService("media_player", "volume_set", { entity_id: sel, volume_level: +t.value / 100 }); }
  });

  const timer = setInterval(() => render(), 1000);
  let closing = false;
  // On a wide screen the dialog opens over the card that opened it, centred on it as far as the window allows: it rises
  // into place from a little lower and fades in (mi-lift). On a phone it is a bottom sheet from the bottom edge.
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lift = 28;
  function place() {
    if (!origin || !origin.isConnected || matchMedia("(max-width:600px)").matches) return;
    const c = origin.getBoundingClientRect(), W = sheet.offsetWidth, H = sheet.offsetHeight, m = 16;
    const left = Math.max(m, Math.min(innerWidth - W - m, c.left + c.width / 2 - W / 2)), top = Math.max(m, Math.min(innerHeight - H - m, c.top + c.height / 2 - H / 2));
    Object.assign(sheet.style, { position: "fixed", left: left + "px", top: top + "px", margin: "0" });
    lift = c.top + c.height / 2 < top + H / 2 - 24 ? -28 : 28;  // a card above the dialog's middle: it drops in from above
    sheet.style.setProperty("--lift", lift + "px");
  }
  function close(now, ms) {
    if (closing) return;
    closing = true;
    clearInterval(timer);
    document.removeEventListener("keydown", onKey); window.removeEventListener("hsc-layout", root.__hscLo);
    const done = () => root.remove();
    if ((now === true) || still()) return done();
    hscSheetOut($(".mi"), sheet, now, done, ms);
  }
  hscSheetDrag(sheet, [sh.querySelector(".hsc-grab"), sh.querySelector(".mi-head")], (now, ms) => close(now, ms), [sh.querySelector(".mi-body")]);
  sh.addEventListener("hsc-leave", () => close(true));  // went to a Home Assistant page: the dialog goes
  sheet.addEventListener("hsc-drag-end", () => { if (heldRender) { heldRender = false; render(); } });
  sh.querySelector(".mi-body").addEventListener("scroll", peek, { passive: true });
  // swipe the control sideways: the next feature (left) or the one before (right), the main one first.
  // A finger on a touch screen, or two fingers on a trackpad (they arrive as sideways scrolling).
  { const b = sh.querySelector(".mi-body"); let sx = null, sy = 0;
    const step = (dir) => {  // dir 1: the next feature, -1: the one before
      const l = ents(), order = [primaryId, ...l.filter((x) => x !== primaryId)], i = order.indexOf(sel), n = i + dir;
      if (i < 0 || n < 0 || n >= order.length) {  // nothing further that way: a small nudge says so
        const fd = b.querySelector(".mi-fold"); if (fd && fd.animate && !still()) fd.animate([{ transform: "none" }, { transform: `translateX(${dir > 0 ? -14 : 14}px)` }, { transform: "none" }], { duration: 260, easing: "ease-out" }); return; }
      prevSel = sel; sel = order[n]; swipeDir = dir; lastSig = ""; render("soft");
    };
    const onControl = (t) => tab === "control" && !sub && t && t.closest && t.closest(".mi-fold") && !t.closest("input, select, textarea, .mi-graph, .mi-upd");
    b.addEventListener("touchstart", (e) => { const t = e.target;
      sx = e.touches.length === 1 && onControl(t) && !t.closest("button") ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
    b.addEventListener("touchend", (e) => {
      if (sx === null) return; const c = e.changedTouches[0], dx = c.clientX - sx, dy = c.clientY - sy; sx = null;
      if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      step(dx < 0 ? 1 : -1);
    }, { passive: true });
    // trackpad: add up the sideways scrolling of one gesture; past a threshold, one step, then nothing more until the
    // fingers lift and the momentum dies out (a pause in the events), so one swipe never skips two features
    let acc = 0, spent = false, quiet = null;
    b.addEventListener("wheel", (e) => {
      if (e.ctrlKey || !onControl(e.target)) return;  // ctrl: a pinch zoom
      const dx = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
      if (Math.abs(dx) <= Math.abs(e.deltaY)) { if (!spent) acc = 0; return; }  // mostly up and down: the body scrolls as usual
      e.preventDefault();  // over the control, a sideways swipe is ours, not the browser's Back or Forward
      clearTimeout(quiet); quiet = setTimeout(() => { acc = 0; spent = false; }, 180);
      if (spent) return;
      acc += dx;
      if (Math.abs(acc) >= 80) { spent = true; const d = acc > 0 ? 1 : -1; acc = 0; step(d); }
    }, { passive: false });
  }
  // the fold follows the body's height (the sheet opening, the keyboard, a turned phone)
  if (window.ResizeObserver) new ResizeObserver(() => { const b = sh.querySelector(".mi-body"), fd = b && b.querySelector(".mi-fold"); if (fd) fd.style.minHeight = foldH(b); }).observe(sh.querySelector(".mi-body"));
  const onKey = (e) => {
    if (e.key === "Enter" && e.target === root && sh.activeElement && sh.activeElement.matches("[data-dname]")) sh.activeElement.blur();
    if (e.key === "Escape") close();
  };
  document.addEventListener("keydown", onKey);
  $(".mi").addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
  document.body.appendChild(root);
  render();
  place();
  sheet.focus();
}

// ---- src/43-summary-sheet.js
// ---------------------------------------------------------------------------
// The summary sheet: what a summary (in the summary bar or on an area card) is counting, with a shortcut on each row
// that flips it (a light off, media paused, a cover closed, a lock locked), and one for all of them at once.
// Rows stay in the list after they are flipped, greyed, so a flip can be undone; the list is the one the sheet opened with.
// A row opens its device's more-info sheet. Unlocking is never a one-tap shortcut: it stays in the device's sheet.
const SS_TOGGLE = ["light", "switch", "fan", "input_boolean", "siren", "humidifier"];
// the shortcut for an entity in its current state: { icon, label, run, off } where off says the shortcut turns something off
function ssAction(st) {
  const d = domainOf(st.entity_id), s = st.state, id = st.entity_id;
  if (s === "unavailable" || s === "unknown") return null;
  if (SS_TOGGLE.includes(d)) return { toggle: true, on: s === "on", off: s === "on", run: (h) => h.callService(d, "toggle", { entity_id: id }), label: s === "on" ? "Turn off" : "Turn on" };
  if (d === "media_player") {
    if (s === "playing") return { icon: "pause", label: "Pause", off: true, run: (h) => h.callService(d, "media_pause", { entity_id: id }) };
    if (s === "off") return { icon: "power", label: "Turn on", run: (h) => h.callService(d, "turn_on", { entity_id: id }) };
    return { icon: "play", label: "Play", run: (h) => h.callService(d, "media_play", { entity_id: id }) };
  }
  if (d === "cover") {
    if (s === "open" || s === "opening") return { icon: "arrow-down", label: "Close", off: true, run: (h) => h.callService(d, "close_cover", { entity_id: id }) };
    return { icon: "arrow-up", label: "Open", run: (h) => h.callService(d, "open_cover", { entity_id: id }) };
  }
  if (d === "lock") return s === "unlocked" || s === "open" ? { icon: "lock", label: "Lock", off: true, run: (h) => h.callService(d, "lock", { entity_id: id }) } : null;
  if (d === "climate") {
    if (s !== "off") return { icon: "power", label: "Turn off", off: true, run: (h) => h.callService(d, "turn_off", { entity_id: id }) };
    return { icon: "power", label: "Turn on", run: (h) => h.callService(d, "turn_on", { entity_id: id }) };
  }
  if (d === "vacuum") {
    if (s === "cleaning") return { icon: "home", label: "Dock", off: true, run: (h) => h.callService(d, "return_to_base", { entity_id: id }) };
    return null;
  }
  return null;
}
// what "all of them" says, by what the shortcuts do
function ssAllLabel(acts) {
  const kinds = new Set(acts.map((a) => (a.toggle ? "off" : a.label)));
  if (kinds.size === 1) return { off: "Turn all off", Pause: "Pause all", Close: "Close all", Lock: "Lock all", Dock: "Dock all", "Turn off": "Turn all off" }[[...kinds][0]] || "Turn all off";
  return "Turn all off";
}

const SS_CSS = `
  .ss-sheet { --panel: var(--card); display:grid; grid-template-rows:auto minmax(0,1fr) auto; width:min(440px, calc(100% - 32px)); max-height:min(720px, calc(100% - 48px));
              background: var(--card); color: var(--txt); border-radius:28px; box-shadow:0 24px 64px rgba(0,0,0,.4); outline:none; overflow:hidden; }
  @media (max-width:600px) { .ss-sheet { width:100%; max-height:90%; border-radius:28px 28px 0 0; } }
  .ss-head { display:grid; grid-template-columns:auto minmax(0,1fr) auto; align-items:center; gap:12px; padding:16px 12px 12px 20px; }
  .ss-chip { width:40px; height:40px; border-radius:12px; display:grid; place-items:center; color: var(--c); background: color-mix(in srgb, var(--c) 14%, transparent); --mdc-icon-size:24px; }
  .ss-head h2 { margin:0; font-size:18px; font-weight:600; line-height:24px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ss-head small { display:block; font-size:13px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ss-list { overflow-y:auto; padding:0 8px 12px; scrollbar-width:thin; border-top:1px solid var(--edge); }
  .ss-area { display:flex; align-items:center; gap:6px; margin:0; padding:14px 12px 4px; font-size:13px; font-weight:600; color: var(--sub); --mdc-icon-size:16px; }
  .ss-row { display:flex; align-items:center; gap:12px; padding:6px 6px 6px 12px; border-radius:16px; min-height:56px; box-sizing:border-box; }
  .ss-row:hover { background: var(--well); }
  .ss-open { display:flex !important; align-items:center; gap:12px; flex:1; min-width:0; align-self:stretch; border-radius:12px; }
  .ss-open:focus-visible { outline:2px solid var(--txt); outline-offset:2px; }
  .ss-ic { width:36px; height:36px; border-radius:50%; flex:none; display:grid; place-items:center; --mdc-icon-size:20px;
           color: var(--sub); background: color-mix(in srgb, var(--sub) 14%, transparent); transition: color .3s, background .3s; }
  .ss-row.on .ss-ic { color: var(--c); background: color-mix(in srgb, var(--c) 14%, transparent); }
  .ss-t { flex:1; min-width:0; }
  .ss-n, .ss-s { display:block; }
  .ss-n { font-size:15px; line-height:20px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ss-s { font-size:13px; line-height:18px; color: var(--sub); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ss-row:not(.on) .ss-n { color: var(--sub); }
  /* the shortcut: a switch for things that turn on and off, a round button for the rest, a chevron when there is none */
  .ss-sw { flex:none; position:relative; width:52px; height:32px; border-radius:16px; background: color-mix(in srgb, var(--txt) 16%, transparent); transition: background .2s; }
  .ss-sw::after { content:""; position:absolute; top:4px; left:4px; width:24px; height:24px; border-radius:50%; background: var(--card); box-shadow:0 1px 3px rgba(0,0,0,.25); transition: transform .2s cubic-bezier(.2,.8,.2,1); }
  .ss-sw[aria-checked=true] { background: var(--c); } .ss-sw[aria-checked=true]::after { transform: translateX(20px); }
  .ss-btn { flex:none; display:flex !important; align-items:center; gap:6px; height:40px; padding:0 14px 0 10px; border-radius:20px; font-size:13px; font-weight:600; --mdc-icon-size:20px;
            color: var(--txt); background: color-mix(in srgb, var(--txt) 7%, transparent); }
  .ss-row.on .ss-btn { color: var(--c); background: color-mix(in srgb, var(--c) 16%, transparent); }
  .ss-go { flex:none; width:40px; display:grid; place-items:center; color: var(--sub); --mdc-icon-size:20px; }
  .ss-sw:focus-visible, .ss-btn:focus-visible, .ss-all:focus-visible { outline:2px solid var(--txt); outline-offset:2px; }
  .ss-foot { padding:12px 16px 16px; border-top:1px solid var(--edge); }
  .ss-all { display:flex !important; align-items:center; justify-content:center; gap:8px; width:100%; height:48px; border-radius:16px; font-size:15px; font-weight:600;
            color: var(--card); background: var(--c); --mdc-icon-size:22px; }
  .ss-all[disabled] { opacity:.4; cursor:default; }
  .ss-empty { display:flex; flex-direction:column; align-items:center; gap:8px; padding:24px 20px 28px; color: var(--sub); font-size:14px; text-align:center; --mdc-icon-size:32px; }
`;

function openSummaryDialog(host, hass, title, subtitle, ids, color, icon) {
  ids = (ids || []).filter((id) => hass.states[id]);
  const prev = document.querySelector("hsc-dialog-root"); if (prev) prev.remove();
  const root = document.createElement("hsc-dialog-root");
  const sh = root.attachShadow({ mode: "open" });
  sh.innerHTML = `<style>${MI_CSS}${SS_CSS}</style>
    <div class="mi in" style="--c:${color || "var(--primary-color)"}"><div class="ss-sheet" role="dialog" aria-modal="true" aria-labelledby="ss-t" tabindex="-1">
      <header class="ss-head"><span class="ss-chip"><ha-icon icon="${esc(icon || "mdi:format-list-bulleted")}"></ha-icon></span>
        <div style="min-width:0"><h2 id="ss-t">${esc(title)}</h2><small></small></div>
        <button class="mi-ib" data-close aria-label="Close" title="Close">${miIcon("close")}</button></header>
      <div class="ss-list"></div>
      <div class="ss-foot" hidden><button class="ss-all"></button></div>
    </div></div>`;
  const $ = (s) => sh.querySelector(s);
  const h = () => host._hass;
  // group by area when the list spans more than one
  const areaOf = (id) => entityArea(hass, id) || "";
  const areas = [...new Set(ids.map(areaOf))];
  const grouped = areas.length > 1;
  const order = grouped ? areas.slice().sort((a, b) => ((hass.areas[a] || {}).name || "~").localeCompare((hass.areas[b] || {}).name || "~")) : [""];
  const nameOf = (st) => (h().formatEntityName ? h().formatEntityName(st) : st.attributes.friendly_name || st.entity_id);
  let lastSig = "";

  function render() {
    const hs = h(), sts = ids.map((id) => hs.states[id]).filter(Boolean);
    const sig = JSON.stringify(sts.map((s) => [s.state, s.attributes.hvac_action]));
    if (sig === lastSig) return;
    lastSig = sig;
    const acts = new Map(sts.map((s) => [s.entity_id, ssAction(s)]));
    // a row is still to do while its shortcut would turn something off; without a shortcut, while Home Assistant calls it active
    const isOn = (s) => { const a = acts.get(s.entity_id); return a ? !!a.off : !!activeColor(s); };
    const active = sts.filter(isOn);
    // the scope, and once something has been flipped, how many are left
    $(".ss-head small").textContent = [active.length < sts.length ? `${active.length} of ${sts.length} left` : "", subtitle].filter(Boolean).join(" · ");
    const list = $(".ss-list"), top = list.scrollTop;
    list.innerHTML = sts.length ? "" : `<div class="ss-empty">${miIcon("check-circle-outline")}Nothing here right now.</div>`;
    for (const aId of order) {
      const rows = sts.filter((s) => !grouped || areaOf(s.entity_id) === aId);
      if (!rows.length) continue;
      if (grouped) {
        const a = hass.areas[aId];
        const hd = document.createElement("p"); hd.className = "ss-area";
        hd.innerHTML = `${miIcon(((a && a.icon) || "mdi:texture-box").replace(/^mdi:/, ""))}<span></span>`;
        hd.querySelector("span").textContent = (a && a.name) || "No area";
        list.appendChild(hd);
      }
      for (const st of rows) {
        const id = st.entity_id, act = acts.get(id), on = isOn(st);
        const row = document.createElement("div"); row.className = "ss-row" + (on ? " on" : ""); row.dataset.id = id;
        const c = activeColor(st) || (act && act.off ? activeColor({ ...st, state: "on" }) : null);
        if (c) row.style.setProperty("--c", c);
        row.innerHTML = `<button class="ss-open" data-open="${esc(id)}"><span class="ss-ic"${on ? "" : " hai-stroked"}></span><span class="ss-t"><span class="ss-n"></span><span class="ss-s"></span></span></button>`;
        const si = document.createElement("ha-state-icon"); si.hass = hs; si.stateObj = st; row.querySelector(".ss-ic").appendChild(si);
        row.querySelector(".ss-n").textContent = nameOf(st);
        row.querySelector(".ss-s").textContent = fstate(hs, st);
        row.querySelector(".ss-open").setAttribute("aria-label", `${nameOf(st)}: ${fstate(hs, st)}. Open`);
        let ctl;
        if (act && act.toggle) {
          ctl = document.createElement("button"); ctl.className = "ss-sw"; ctl.setAttribute("role", "switch"); ctl.setAttribute("aria-checked", String(act.on));
          ctl.setAttribute("aria-label", nameOf(st));
        } else if (act) {
          ctl = document.createElement("button"); ctl.className = "ss-btn"; ctl.innerHTML = `${miIcon(act.icon)}<span></span>`; ctl.querySelector("span").textContent = act.label;
          ctl.setAttribute("aria-label", `${act.label} ${nameOf(st)}`);
        } else {
          ctl = document.createElement("span"); ctl.className = "ss-go"; ctl.innerHTML = miIcon("chevron-right"); ctl.setAttribute("aria-hidden", "true");
        }
        if (act) ctl.dataset.flip = id;
        row.appendChild(ctl);
        list.appendChild(row);
      }
    }
    list.scrollTop = top;
    // all of them: the shortcuts that turn something off, while two or more are left
    const offs = sts.map((s) => acts.get(s.entity_id)).filter((a) => a && a.off);
    const foot = $(".ss-foot"), all = $(".ss-all");
    foot.hidden = !(ids.length > 1 && sts.some((s) => acts.get(s.entity_id)));
    all.disabled = offs.length < 1;
    all.innerHTML = `${miIcon(offs.length && !offs[0].toggle ? offs[0].icon : "power")}<span>${esc(offs.length ? ssAllLabel(offs) : "All done")}</span>`;
  }

  const sheet = $(".ss-sheet");
  sheet.addEventListener("click", (e) => {
    const t = e.target.closest("[data-flip],[data-open],[data-close],.ss-all");
    if (!t) return;
    if (t.hasAttribute("data-close")) return close();
    if (t.dataset.flip) {
      const st = h().states[t.dataset.flip], act = st && ssAction(st);
      if (act) { act.run(h()); t.classList.remove("settle"); void t.offsetWidth; t.classList.add("settle"); }
      return;
    }
    if (t.dataset.open) {
      const id = t.dataset.open, ent = h().entities[id], dev = ent && ent.device_id;
      close(true);
      return dev && h().devices && h().devices[dev] ? openDeviceDialog(host, dev, id) : openMoreInfo(host, id);
    }
    if (t.classList.contains("ss-all") && !t.disabled) {
      // one call per service, with every entity it applies to
      const calls = new Map();
      for (const id of ids) {
        const st = h().states[id], act = st && ssAction(st);
        if (!act || !act.off) continue;
        const d = domainOf(id), svc = act.toggle ? "turn_off" : { Pause: "media_pause", Close: "close_cover", Lock: "lock", "Turn off": "turn_off", Dock: "return_to_base" }[act.label];
        const k = d + "." + svc; if (!calls.has(k)) calls.set(k, []); calls.get(k).push(id);
      }
      for (const [k, list] of calls) { const [d, svc] = k.split("."); h().callService(d, svc, { entity_id: list }); }
      t.classList.remove("settle"); void t.offsetWidth; t.classList.add("settle");
    }
  });

  const timer = setInterval(render, 500);
  let closing = false;
  function close(now) {
    if (closing) return;
    closing = true;
    clearInterval(timer);
    document.removeEventListener("keydown", onKey);
    if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) return root.remove();
    $(".mi").classList.remove("in"); $(".mi").classList.add("out");
    setTimeout(() => root.remove(), 180);
  }
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  $(".mi").addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
  document.body.appendChild(root);
  render();
  sheet.focus();
}

// ---- src/44-kind.js
// ---------------------------------------------------------------------------
// Kinds of device (ha-icons benchmark, 8 Dec): a summary opens its kind in a dialog, and a room's heading opens a page
// of that kind in every area. Both show device cards under each area's name, which links to the area.
//
// The dialog: a summary's pictogram (the summary bar, an area card's counts) opens a small dashboard of those cards,
// in every area or in one, with a count and what you would do to all of them at the bottom: turn all off or on,
// pause or play all, lock all. A card in it opens its more-info sheet on top.

// where an area's page is: the navigation_base a card was given (the area grid passes it on), remembered for the dialog
let HSC_NAV = "";
const hscNavBase = (host) => (host && host._config && host._config.navigation_base) || HSC_NAV;
function hscNavigate(path) {
  history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
}

// Every device with something to show, one entry per device: its main entity first, as on an area's page
function hscDevices(hass) {
  const groups = new Map();
  for (const st of Object.values(hass.states)) {
    const id = st.entity_id, reg = hass.entities[id];
    if (!reg || reg.hidden || reg.entity_category) continue;
    if (!DOMAIN_RANK.includes(domainOf(id))) continue;
    const key = reg.device_id || id;
    (groups.get(key) || groups.set(key, []).get(key)).push(st);
  }
  const out = [];
  for (const [key, sts] of groups) {
    sts.sort((a, b) => DOMAIN_RANK.indexOf(domainOf(a.entity_id)) - DOMAIN_RANK.indexOf(domainOf(b.entity_id))
      || Number(a.state === "unavailable") - Number(b.state === "unavailable"));
    hscPickFirst(hass, key, sts);
    const p = sts[0], d = domainOf(p.entity_id);
    out.push({ key, id: p.entity_id, sts, area: entityArea(hass, p.entity_id) || "", group: (GROUPS.find(([, ds]) => ds.includes(d)) || ["Other"])[0] });
  }
  return out;
}
// areas in floor order, then by name; devices without an area last
function hscAreaOrder(hass, ids) {
  const fl = (a) => { const f = a && a.floor_id && hass.floors && hass.floors[a.floor_id]; return f ? (f.level ?? 0) : 999; };
  return [...ids].sort((x, y) => {
    const a = hass.areas[x], b = hass.areas[y];
    if (!a || !b) return Number(!a) - Number(!b);
    return fl(a) - fl(b) || a.name.localeCompare(b.name);
  });
}

// The kinds a summary can open. match: is this device of the kind; acts: the dialog's actions, [icon, label, service run]
const isOpening = (st) => domainOf(st.entity_id) === "binary_sensor" && ["door", "window", "garage_door", "opening"].includes(st.attributes.device_class);
// A device belongs to a kind when any of its shown entities is of that kind, not only its main one (a voice assistant's
// LED matrix is a light that is on, though the device's main entity is its media player). pick: the entity of the kind
// the card leads with: one that is on, else the main entity if it is of the kind, else the first.
function kindPick(v, of, on) {
  const hits = v.sts.filter(of); if (!hits.length) return null;
  return (hits.find(on) || hits.find((x) => x.entity_id === v.id) || hits[0]).entity_id;
}
const CLIMATE_D = ["climate", "humidifier", "water_heater", "fan"];
const KINDS = {
  lights: { title: "Lights", pick: (v) => kindPick(v, (x) => domainOf(x.entity_id) === "light", (x) => x.state === "on"), unit: "on",
    acts: [["lightbulb-off", "Turn all off", "off"], ["lightbulb-on", "Turn all on", "on"]] },
  media: { title: "Media players", pick: (v) => kindPick(v, (x) => domainOf(x.entity_id) === "media_player", (x) => x.state === "playing"), unit: "playing",
    acts: [["pause", "Pause all", "pause"], ["play", "Play all", "play"]] },
  security: { title: "Security", pick: (v) => kindPick(v, (x) => ["cover", "lock"].includes(domainOf(x.entity_id)) || isOpening(x), (x) => ["unlocked", "open", "opening", "on"].includes(x.state)),
    acts: [["lock", "Lock all", "lock"]] },
  climate: { title: "Climate", pick: (v) => kindPick(v, (x) => CLIMATE_D.includes(domainOf(x.entity_id)), (x) => !!activeColor(x))
      || (domainOf(v.id) === "sensor" ? kindPick(v, (x) => x.attributes.device_class === "temperature", () => false) : null),
    unit: "on", acts: [["power", "Turn all off", "off"], ["power", "Turn all on", "on"]] },
  maintenance: { title: "Maintenance" },
  energy: { title: "Energy" },
};
// an area card's counts by what they count
const KIND_OF = { lights: "lights", media: "media", heating: "climate", cooling: "climate", open: "security", unlocked: "security", problem: "maintenance", maintenance: "maintenance", security: "security", climate: "climate", energy: "energy" };

// What one action does to one device: the service to call on its main entity, or null when it would change nothing
function kindStep(hass, v, act) {
  const st = hass.states[v.id]; if (!st || st.state === "unavailable") return null;
  const d = domainOf(v.id), s = st.state;
  if (act === "lock") return d === "lock" && (s === "unlocked" || s === "open") ? ["lock", "lock"] : null;
  if (act === "pause") return d === "media_player" && s === "playing" ? [d, "media_pause"] : null;
  if (act === "play") return d === "media_player" && ["paused", "idle", "on"].includes(s) ? [d, "media_play"] : null;
  const can = ["light", "switch", "fan", "input_boolean", "climate", "humidifier", "media_player"].includes(d);
  if (!can) return null;
  const on = d === "climate" ? s !== "off" : d === "media_player" ? s !== "off" && s !== "standby" : s === "on";
  if (act === "off") return on ? [d, "turn_off"] : null;
  if (act === "on") return on ? null : [d, "turn_on"];
  return null;
}
// is a device counted as on, playing or unlocked, for the line at the bottom
function kindOn(hass, kind, v) {
  const st = hass.states[v.id]; if (!st) return false;
  if (kind === "security") return domainOf(v.id) === "lock" ? st.state === "unlocked" || st.state === "open" : false;
  if (kind === "media") return st.state === "playing";
  return !!activeColor(st) || (domainOf(v.id) === "climate" && st.state !== "off");
}

// the devices of a kind, in one area or all of them, as [[area id, [device]]]; ids: what the summary counts, for kinds with no rule
function kindAreas(hass, kind, areaId, ids) {
  const K = KINDS[kind] || {};
  let devs = hscDevices(hass);
  if (K.pick) devs = devs.map((v) => { const id = K.pick(v); return id ? { ...v, main: v.id, id } : null; }).filter(Boolean);
  if (!K.pick) {
    const want = new Set((ids || []).map((id) => (hass.entities[id] && hass.entities[id].device_id) || id));
    const have = new Set(devs.map((v) => v.key));
    devs = devs.filter((v) => want.has(v.key));
    // a counted entity of a device with nothing else to show (an update, a problem sensor): the entity itself
    for (const id of ids || []) {
      const key = (hass.entities[id] && hass.entities[id].device_id) || id;
      if (!have.has(key) && hass.states[id]) { devs.push({ key, id, sts: [hass.states[id]], area: entityArea(hass, id) || "", group: "Other" }); have.add(key); }
    }
  }
  if (areaId) devs = devs.filter((v) => v.area === areaId);
  const by = new Map();
  for (const v of devs) (by.get(v.area) || by.set(v.area, []).get(v.area)).push(v);
  for (const list of by.values()) list.sort((a, b) => devName(hass, a.key, a.id).localeCompare(devName(hass, b.key, b.id)));
  return hscAreaOrder(hass, by.keys()).map((a) => [a, by.get(a)]);
}

const KD_CSS = `
  /* a column, so the list scrolls inside the sheet's max height (a grid row of 1fr does not, without a set height) */
  .kd-sheet { --panel: var(--card); position:relative; display:flex; flex-direction:column; width:min(880px, calc(100% - 32px)); max-height:min(760px, calc(100% - 48px));
              background: var(--card); color: var(--txt); border-radius:28px; box-shadow:0 24px 64px rgba(0,0,0,.4); outline:none; overflow:hidden; }
  @media (max-width:600px) { .kd-sheet { width:100%; max-height:90%; border-radius:28px 28px 0 0; } .kd-sheet .mi-head { padding-top:22px !important; } .kd-foot { padding-bottom:max(24px, calc(env(safe-area-inset-bottom) + 12px)) !important; } }
  .kd-sheet > .mi-head, .kd-foot { flex:none; }
  .kd-body { flex:1 1 auto; min-height:0; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; overflow-y:auto; padding:0 20px 20px; scrollbar-width:thin; container-type:inline-size; }
  /* half-column tracks as on the pages: two cards a row on a phone (each exactly half), three in the wider sheet */
  .kd-body .dgrid { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-flow: row dense; }
  @container (min-width: 520px) { .kd-body .dgrid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
  .kd-body .dcard2 { --ha-card-background: var(--card); }
  .kd-area { display:flex; margin:16px 0 8px; }
  .kd-area:first-child { margin-top:8px; }
  .kd-al { display:flex !important; align-items:center; gap:6px; margin-inline:-8px; padding:4px 6px 4px 8px; border-radius:10px;
           font-size:18px; font-weight:700; line-height:24px; color: var(--txt); --mdc-icon-size:20px; }
  .kd-al ha-icon { color: var(--sub); }
  button.kd-al:hover { background: var(--well); }
  button.kd-al:focus-visible { outline:2px solid var(--txt); outline-offset:2px; }
  .kd-foot { display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding:12px 16px 16px 24px; border-top:1px solid var(--edge); }
  .kd-foot > span { margin-right:auto; font-size:14px; color: var(--sub); }
  .kd-foot .mi-btn { height:48px; border-radius:16px; --mdc-icon-size:20px; }
  .kd-foot .mi-btn[disabled] { opacity:.4; cursor:default; }
  .kd-empty { padding:24px 4px; color: var(--sub); }
`;

function openKindDialog(host, kind, areaId, ids, origin) {
  kind = KIND_OF[kind] || kind;
  const K = KINDS[kind] || { title: kind };
  const prev = document.querySelector("hsc-kind-root"); if (prev) prev.remove();
  const root = document.createElement("hsc-kind-root");
  const sh = root.attachShadow({ mode: "open" });
  const h = () => host._hass;
  const area = areaId && h().areas[areaId];
  sh.innerHTML = `<style>${MI_CSS}${DEVICE_CSS}${SHORTCUT_CSS}${KD_CSS}${HSC_GRAB_CSS}</style>
    <div class="mi in"><div class="kd-sheet" role="dialog" aria-modal="true" aria-labelledby="kd-t" tabindex="-1"><div class="hsc-grab" aria-hidden="true"></div>
      <header class="mi-head" style="padding-top:20px"><div style="min-width:0"><h2 id="kd-t"></h2></div><span></span>
        <button class="mi-ib" data-close aria-label="Close" title="Close">${miIcon("close")}</button></header>
      <div class="kd-body"></div><footer class="kd-foot" hidden></footer>
    </div></div>`;
  const $ = (s) => sh.querySelector(s);
  $("#kd-t").textContent = K.title;
  // the title only: the area headings below already say where (and one area's dialog shows just that heading)
  const base = hscNavBase(host);
  let lastSig = "";

  function render() {
    { const ks = sh.querySelector(".kd-sheet"); if (ks && ks.dataset.drag) return; }  // in the finger's hand: the next tick draws
    const hs = h(), list = kindAreas(hs, kind, areaId, ids), devs = list.flatMap(([, d]) => d);
    const sig = JSON.stringify(devs.map((v) => v.sts.map((s) => [s.entity_id, s.state, s.attributes.brightness, s.attributes.hvac_action, s.attributes.current_position, s.attributes.media_title, s.entity_id.startsWith("camera.") ? 1 : s.attributes.entity_picture, s.attributes.rgb_color, s.attributes.color_temp_kelvin, s.attributes.percentage, s.attributes.is_volume_muted, s.attributes.temperature])));
    if (sig === lastSig) return;
    lastSig = sig;
    const body = $(".kd-body"), top = body.scrollTop;
    body.innerHTML = devs.length ? "" : `<div class="kd-empty">Nothing here right now.</div>`;
    for (const [aId, ds] of list) {
      const a = hs.areas[aId];
      const hd = document.createElement("h3"); hd.className = "kd-area";
      const link = a && base;
      hd.innerHTML = `<${link ? `button data-area="${esc(aId)}"` : "span"} class="kd-al"><ha-icon icon="${esc((a && a.icon) || "mdi:texture-box")}"></ha-icon><span></span>${link ? `<ha-icon icon="mdi:chevron-right"></ha-icon>` : ""}</${link ? "button" : "span"}>`;
      hd.querySelector(".kd-al > span").textContent = a ? a.name : "No area";
      body.appendChild(hd);
      const grid = document.createElement("div"); grid.className = "dgrid";
      for (const v of ds) { const m = deviceModel(hs, v.key, v.main || v.id); if (m) grid.appendChild(buildDeviceCard(host, m, { root: sh, lead: v.id !== m.id ? v.id : null })); }
      body.appendChild(grid);
    }
    body.scrollTop = top;
    // the count, and what you would do to all of them; an action that would change nothing is greyed out
    const foot = $(".kd-foot");
    foot.hidden = !devs.length;
    if (!devs.length) return;
    const on = devs.filter((v) => kindOn(hs, kind, v)).length;
    const line = kind === "security" ? (on ? `${on} unlocked` : devs.some((v) => domainOf(v.id) === "lock") ? "All locked" : `${devs.length} device${devs.length > 1 ? "s" : ""}`)
      : K.unit ? `${on} of ${devs.length} ${K.unit}` : `${devs.length} device${devs.length > 1 ? "s" : ""}`;
    foot.innerHTML = `<span>${esc(line)}</span>` + (K.acts || []).map(([icon, label, act]) =>
      `<button class="mi-btn wide" data-act="${act}"${devs.some((v) => kindStep(hs, v, act)) ? "" : " disabled"}>${miIcon(icon)}${esc(label)}</button>`).join("");
  }

  const sheet = $(".kd-sheet");
  sheet.addEventListener("click", (e) => {
    const t = e.target.closest("[data-close],[data-area],[data-act]");
    if (!t) return;
    if (t.hasAttribute("data-close")) return close();
    if (t.dataset.area) { close(true); return hscNavigate(base + t.dataset.area); }
    if (t.dataset.act && !t.disabled) {
      // one call per service, with every entity it applies to
      const hs = h(), calls = new Map();
      for (const [, ds] of kindAreas(hs, kind, areaId, ids)) for (const v of ds) {
        const step = kindStep(hs, v, t.dataset.act); if (!step) continue;
        const k = step.join("."); if (!calls.has(k)) calls.set(k, []); calls.get(k).push(v.id);
      }
      for (const [k, list] of calls) { const [d, svc] = k.split("."); hs.callService(d, svc, { entity_id: list }); }
    }
  });

  hscSheetDrag(sheet, [sh.querySelector(".hsc-grab"), sh.querySelector(".mi-head")], (now, ms) => close(now, ms), [sh.querySelector(".kd-body")]);
  const timer = setInterval(render, 500);
  let closing = false;
  function close(now, ms) {
    if (closing) return;
    closing = true;
    clearInterval(timer);
    document.removeEventListener("keydown", onKey); window.removeEventListener("resize", place);
    if (now === true) return root.remove();
    hscSheetOut($(".mi"), sheet, now, () => root.remove(), ms);
  }
  // Escape closes the device sheet on top first
  const onKey = (e) => { if (e.key === "Escape" && !document.querySelector("hsc-dialog-root")) close(); };
  document.addEventListener("keydown", onKey);
  $(".mi").addEventListener("click", (e) => { if (e.target === e.currentTarget) close(); });
  document.body.appendChild(root);
  render();
  // On a wide screen the sheet opens over the summary that opened it, centred on it as far as the window allows, rising
  // into place from a little lower (or dropping from above, for a summary above its middle), as the device dialog does
  let placed = false, at = origin && origin.getBoundingClientRect();  // where it was tapped (the summary may redraw meanwhile)
  function place() {
    if (!at || matchMedia("(max-width:600px)").matches) { if (placed) { Object.assign(sheet.style, { position: "", left: "", top: "", margin: "" }); placed = false; } return; }
    if (origin && origin.isConnected) at = origin.getBoundingClientRect();
    const c = at, W = sheet.offsetWidth, H = sheet.offsetHeight, m = 16;
    const left = Math.max(m, Math.min(innerWidth - W - m, c.left + c.width / 2 - W / 2)), top = Math.max(m, Math.min(innerHeight - H - m, c.top + c.height / 2 - H / 2));
    Object.assign(sheet.style, { position: "fixed", left: left + "px", top: top + "px", margin: "0" });
    if (!placed) sheet.style.setProperty("--lift", (c.top + c.height / 2 < top + H / 2 - 24 ? -28 : 28) + "px");
    placed = true;
  }
  place();
  // it grows as its content arrives: keep it inside the window
  new ResizeObserver(() => { if (!closing) place(); }).observe(sheet);
  window.addEventListener("resize", place);
  sheet.focus();
}

// The kind page, opened from a room's heading: that kind of device in every area. It reads the kind (and an area, to stay
// in one) from the address: <kind page>?kind=Lights&from=<area id>. Put it alone in a subview.
class KindDeviceGrid extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._sig = null; if (this._config.navigation_base) HSC_NAV = this._config.navigation_base; }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  connectedCallback() {
    this._onLoc = () => { this._sig = null; this._struct = null; if (this._hass) this.hass = this._hass; };
    window.addEventListener("location-changed", this._onLoc); window.addEventListener("popstate", this._onLoc);
  }
  disconnectedCallback() {
    window.removeEventListener("location-changed", this._onLoc); window.removeEventListener("popstate", this._onLoc); hscHeader(this, false);
    clearTimeout(this._hscLater);
  }
  set hass(hass) {
    this._hass = hass;
    window.__hscHass = hass; hscUpdStart(hass);
    if (this._config.hide_header) hscHeader(this, true);
    const q = new URLSearchParams(location.search), kind = q.get("kind") || "", from = q.get("from") || "", only = q.get("area") || "";
    const doms = (GROUPS.find(([g]) => g === kind) || [, []])[1];
    // all: true lists every device, whatever its kind (a test page for the cards)
    const devs = this._config.all ? hscDevices(hass).filter((v) => !only || v.area === only) : hscDevices(hass).map((v) => { const id = kindPick(v, (x) => doms.includes(domainOf(x.entity_id)), (x) => !!activeColor(x)); return id ? { ...v, main: v.id, id } : null; })
      .filter((v) => v && (!only || v.area === only));
    const cardSig = (v) => JSON.stringify([v.id, v.main, v.sts.map((s) => [s.entity_id, s.state, s.attributes.brightness, s.attributes.hvac_action, s.attributes.current_position, s.attributes.media_title, s.entity_id.startsWith("camera.") ? 1 : s.attributes.entity_picture, s.attributes.rgb_color, s.attributes.color_temp_kelvin, s.attributes.percentage, s.attributes.is_volume_muted, s.attributes.temperature])]);
    hscOnLayout(this, () => "kind", () => { this._sig = this._struct = null; if (this._hass) this.hass = this._hass; });
    const sig = JSON.stringify([hscLayout("kind"), hscGroup("kind"), kind, from, only, devs.map(cardSig)]);
    if (sig === this._sig) return;
    if (hscHold(this)) return;  // a finger on the page: draw once it lifts
    this._sig = sig;
    // the same devices in the same places: only the cards whose device changed are drawn again
    const mode = hscGroup("kind");
    const struct = JSON.stringify([mode, kind, from, only, devs.map((v) => [v.key, v.area, v.id])]);
    if (struct === this._struct && this._cards) {
      for (const v of devs) {
        const c = this._cards.get(v.key), cs = cardSig(v);
        if (!c || c.sig === cs) continue;
        const m = deviceModel(hass, v.key, v.main || v.id); if (!m) continue;
        const el = buildDeviceCard(this, m, { lead: v.id !== m.id ? v.id : null, list: hscLayout("kind") === "list" });
        c.el.replaceWith(el); c.el = el; c.sig = cs;
      }
      return;
    }
    this._struct = struct;
    this._render(hass, kind, from, only, devs, cardSig);
  }
  _render(hass, kind, from, only, devs, cardSig) {
    const list = hscLayout("kind") === "list";
    this._cards = new Map();
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const base = hscNavBase(this), back = hass.areas[from] ? hass.areas[from].name : "Home";
    const by = new Map();
    for (const v of devs) (by.get(v.area) || by.set(v.area, []).get(v.area)).push(v);
    this.shadowRoot.innerHTML = `<style>${DEVICE_CSS}${SHORTCUT_CSS}
        :host { display:block; container-type:inline-size; }${HSC_GLASS_CSS}
        .hdr { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; } .hl { min-width:0; } .hdr > .hsc-gl { margin-bottom:8px; flex:none; }
        .back { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:6px; margin:-6px 0 8px -6px; padding:6px 10px 6px 6px;
                border-radius:999px; font-size:14px; color: var(--secondary-text-color); --mdc-icon-size:20px; }
        .back:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); }
        .back:focus-visible, .al:focus-visible { outline:2px solid var(--primary-color); }
        .sub { font-size:16px; color: var(--secondary-text-color); }
        h1 { margin:0 0 8px; font-size:clamp(28px, 6cqi, 40px); font-weight:700; letter-spacing:-1px; line-height:1.1; color: var(--primary-text-color); }
        h2 { display:flex; margin:24px 4px 10px; }
        .al { all:unset; box-sizing:border-box; display:flex; align-items:center; gap:6px; margin-inline:-8px; padding:2px 6px 2px 8px; border-radius:10px;
              font-size:20px; font-weight:700; line-height:26px; color: var(--primary-text-color); --mdc-icon-size:20px; }
        .al ha-icon { color: var(--secondary-text-color); }
        button.al { cursor:pointer; } button.al:hover { background: rgba(var(--rgb-primary-text-color, 0,0,0), .05); }
        .empty { color: var(--secondary-text-color); padding:8px 4px; }
      </style>
      <div class="hdr"><div class="hl"><button class="back"><ha-icon icon="mdi:arrow-left"></ha-icon><span></span></button>${only && hass.areas[only] ? `<div class="sub"></div>` : ""}<h1></h1></div>${hscViewMenu("kind")}</div>
      ${devs.length ? "" : `<div class="empty">No ${esc(kind.toLowerCase() || "devices")} in any area.</div>`}`;
    this.shadowRoot.querySelector(".back span").textContent = back;
    hscLayoutWire(this.shadowRoot);
    this.shadowRoot.querySelector("h1").textContent = this._config.all ? this._config.title || `All devices (${devs.length})` : kind || "Devices";
    const sub = this.shadowRoot.querySelector(".sub"); if (sub) sub.textContent = hass.areas[only].name;
    this.shadowRoot.querySelector(".back").addEventListener("click", () => (from && base ? hscNavigate(base + from) : history.back()));
    // the groups: by room (rooms in the home's order), or one grid
    const mode = hscGroup("kind"), byName = (x, y) => devName(hass, x.key, x.id).localeCompare(devName(hass, y.key, y.id));
    let groups;
    if (mode === "none") groups = [{ devs: devs.slice() }];
    else groups = hscAreaOrder(hass, by.keys()).map((aId) => { const a = hass.areas[aId];
      return { title: a ? a.name : "No area", icon: (a && a.icon) || "mdi:texture-box", go: a && base ? base + aId : null, devs: by.get(aId) }; });
    for (const g of groups) {
      if (g.title) {
        const hd = document.createElement("h2"), link = !!g.go;
        hd.innerHTML = `<${link ? "button" : "span"} class="al"><ha-icon icon="${esc(g.icon)}"></ha-icon><span></span>${link ? `<ha-icon icon="mdi:chevron-right"></ha-icon>` : ""}</${link ? "button" : "span"}>`;
        hd.querySelector(".al > span").textContent = g.title;
        if (link) hd.querySelector(".al").addEventListener("click", () => hscNavigate(g.go));
        this.shadowRoot.appendChild(hd);
      }
      const grid = document.createElement("div"); grid.className = "dgrid" + (list ? " list" : "");
      for (const v of g.devs.sort(byName)) {
        const m = deviceModel(hass, v.key, v.main || v.id); if (!m) continue;
        const el = buildDeviceCard(this, m, { lead: v.id !== m.id ? v.id : null, list });
        grid.appendChild(el); this._cards.set(v.key, { el, sig: cardSig ? cardSig(v) : "" });
      }
      this.shadowRoot.appendChild(grid);
    }
  }
}

// ---- src/45-reading-fx.js
// ---------------------------------------------------------------------------
// Backgrounds under a reading (Dec 2026, canvas "Device card: reading backgrounds"). A device whose main entity only
// reports shows its value where the button would be; the card's surface behind it can say something about that value:
// where it is going (trend), how full (level, gauge), how good (comfort glow, air halo), how fast (flow), how bright
// (light), what just happened (pulse). One per card, and none when the value is unremarkable: a comfortable room,
// good air and zero watts draw nothing (a plain number with history still gets its trend).
const HSC_FX = false;  // off (10 Dec 2026: too much on a dashboard). The code stays; true brings every effect back. Branch reading-backgrounds has it on.
const FX_TREND = new Map();  // entity id → { at, pts: [[ms, value]] | null }, so a card drawn again does not fetch again
const FX_TREND_TTL = 10 * 60 * 1000;
let FX_N = 0;  // unique ids for SVG gradients, one per drawn trend

const fxClamp = (v, a, b) => Math.max(a, Math.min(b, v));
function fxBand(v, warn, err, words) {
  return v >= err ? { tone: "var(--error-color, #db4437)", word: words[1] } : v >= warn ? { tone: "var(--warning-color, #ffa600)", word: words[0] } : null;
}

// What a reading gets, or null. word: a word for the state line, so colour is never the only signal.
function readingFx(hass, st) {
  if (!HSC_FX || !st || ["unavailable", "unknown"].includes(st.state)) return null;
  const d = domainOf(st.entity_id), a = st.attributes, dc = a.device_class, u = a.unit_of_measurement || "", n = parseFloat(st.state);
  if (d === "binary_sensor") {
    if (st.state !== "on" || !["motion", "occupancy", "presence", "sound", "vibration", "moving"].includes(dc)) return null;
    return { kind: "pulse", age: Math.max(0, (Date.now() - new Date(st.last_changed).getTime()) / 1000), tone: activeColor(st) || COLOR.security };
  }
  if (d !== "sensor" || !isFinite(n) || st.state === "") return null;
  if (dc === "temperature") {
    const c = u.includes("F") ? (n - 32) / 1.8 : u === "K" ? n - 273.15 : n;
    if (c > 24) return { kind: "glow", tone: COLOR.heating, word: "Warm" };
    if (c < 18) return { kind: "glow", tone: COLOR.cooling, word: "Cool" };
    return { kind: "trend" };
  }
  if (dc === "humidity") return { kind: "level", p: fxClamp(n, 0, 100) };
  if (dc === "battery" && u === "%") {
    const tone = n <= 10 ? "var(--error-color, #db4437)" : n <= 20 ? "var(--warning-color, #ffa600)" : "var(--success-color, #43a047)";
    return { kind: "gauge", p: fxClamp(n, 0, 100), tone, word: n <= 20 ? "Low" : "" };
  }
  if (dc === "moisture" && u === "%") return { kind: "gauge", p: fxClamp(n, 0, 100), tone: n < 20 ? "var(--warning-color, #ffa600)" : COLOR.cooling, word: n < 20 ? "Dry" : "" };
  if (dc === "carbon_dioxide") { const b = fxBand(n, 1000, 1500, ["Stuffy", "Poor"]); return b && { kind: "halo", ...b }; }
  if (dc === "pm25") { const b = fxBand(n, 35, 55, ["Moderate", "Poor"]); return b && { kind: "halo", ...b }; }
  if (dc === "aqi") { const b = fxBand(n, 101, 151, ["Moderate", "Poor"]); return b && { kind: "halo", ...b }; }
  if (dc === "power") {
    const w = u === "kW" ? n * 1000 : u === "MW" ? n * 1e6 : n;
    if (w <= 1) return null;
    return { kind: "flow", dur: fxClamp(1.9 - Math.log10(w) * 0.35, 0.35, 1.9) };  // faster as it rises: 10 W slow, 3 kW quick
  }
  if (dc === "illuminance") {
    if (n < 1) return null;
    return { kind: "light", s: fxClamp(Math.log10(n) / 5, 0.15, 1) };  // 10 lx faint, 100 000 lx full sun
  }
  if (a.state_class === "measurement") return { kind: "trend" };
  return null;
}

function readingFxEl(fx) {
  const el = document.createElement("div");
  el.className = "dfx " + fx.kind; el.setAttribute("aria-hidden", "true");
  if (fx.tone) el.style.setProperty("--fc", fx.tone);
  if (fx.kind === "glow" || fx.kind === "halo") el.innerHTML = "<i></i>";
  if (fx.kind === "level") {
    el.style.setProperty("--p", fx.p + "%");
    el.innerHTML = `<i class="fill"></i><svg class="wave" viewBox="0 0 528 10" preserveAspectRatio="none"><path d="M0 5 Q33 0 66 5 T132 5 T198 5 T264 5 T330 5 T396 5 T462 5 T528 5 V10 H0 Z"/></svg>`;
  }
  if (fx.kind === "flow") {
    el.style.setProperty("--fd", fx.dur.toFixed(2) + "s");
    el.innerHTML = `<svg><line x1="0" x2="100%" y1="53%" y2="53%"/><line x1="0" x2="100%" y1="65%" y2="65%"/><line x1="0" x2="100%" y1="77%" y2="77%"/></svg>`;
  }
  if (fx.kind === "light") { el.style.setProperty("--s", fx.s.toFixed(2)); el.innerHTML = `<i class="sun"></i><i class="rays"></i>`; }
  if (fx.kind === "pulse") {
    // rings for two minutes after it turned on (three seconds each, counted from when it changed), then one quiet ring
    const left = 120 - fx.age, n = Math.ceil(left / 3);
    if (n > 0) el.style.setProperty("--fn", String(n)); else el.classList.add("still");
    el.innerHTML = `<i><b></b><b></b><b></b></i>`;
  }
  return el;
}

// an open ring round the value: three quarters of a circle, filled to the value
function readingGauge(rv, fx) {
  const C = 2 * Math.PI * 34, arc = C * 0.75, on = (arc * fx.p) / 100;
  rv.classList.add("gauge"); rv.style.setProperty("--gc", fx.tone);
  rv.insertAdjacentHTML("afterbegin", `<svg class="ring" viewBox="0 0 76 76" aria-hidden="true">
    <circle cx="38" cy="38" r="34" stroke-dasharray="${arc.toFixed(1)} ${C.toFixed(1)}"/>
    <circle class="on" cx="38" cy="38" r="34" stroke-dasharray="${on.toFixed(1)} ${C.toFixed(1)}"/></svg>`);
}

// the last 24 hours as a soft area, fetched once per ten minutes per entity and drawn into the card when it arrives
function readingTrend(hass, el, st) {
  const id = st.entity_id, c = FX_TREND.get(id);
  const draw = (pts) => {
    if (!el.parentNode) return;
    const now = Date.now(), from = now - 864e5, cur = parseFloat(st.state);
    const p = pts.filter((x) => x[0] >= from).concat([[now, cur]]);
    if (p.length < 3) return;
    let lo = Math.min(...p.map((x) => x[1])), hi = Math.max(...p.map((x) => x[1]));
    if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
    const xy = p.map(([t, v]) => [((t - from) / 864e5) * 100, 36 - ((v - lo) / (hi - lo)) * 28]);
    const line = "M" + xy.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L");
    const g = "hscfx" + ++FX_N;
    el.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="currentColor" stop-opacity=".2"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      <path d="${line} L100 40 L0 40 Z" fill="url(#${g})"/><path class="ln" d="${line}"/></svg>`;
  };
  if (c && c.pts && Date.now() - c.at < FX_TREND_TTL) return draw(c.pts);
  if (c && !c.pts && Date.now() - c.at < 30000) return;  // a fetch is on its way
  if (c && c.pts) draw(c.pts);  // stale: draw what there is, then refresh
  if (!hass.callWS) return;
  FX_TREND.set(id, { at: Date.now(), pts: c ? c.pts : null });
  const end = new Date(), start = new Date(end.getTime() - 864e5);
  Promise.resolve(hass.callWS({ type: "history/history_during_period", start_time: start.toISOString(), end_time: end.toISOString(),
    entity_ids: [id], minimal_response: true, no_attributes: true }))
    .then((r) => (r && r[id]) || []).catch(() => [])
    .then((rows) => {
      let pts = rows.map((x) => [typeof x.lu === "number" ? x.lu * 1000 : Date.parse(x.last_changed || x.last_updated), parseFloat(x.s ?? x.state)])
        .filter((x) => x[0] && isFinite(x[1]));
      if (pts.length > 96) { const step = pts.length / 96; pts = Array.from({ length: 96 }, (_, i) => pts[Math.floor(i * step)]).concat([pts[pts.length - 1]]); }
      FX_TREND.set(id, { at: Date.now(), pts });
      if (el.isConnected) draw(pts);
    });
}

// Puts a reading's background on a card that shows a reading (.rv). Called once the card is built.
function applyReadingFx(hass, card, st, fx) {
  const rv = card.querySelector(".dbot > .rv");
  if (!fx || !rv || card.classList.contains("hasfeed") || card.classList.contains("haspanel") || card.classList.contains("narrow")) return;
  card.classList.add("hasfx");
  if (fx.kind === "gauge") return readingGauge(rv, fx);
  const el = readingFxEl(fx);
  card.prepend(el);
  if (fx.kind === "trend") readingTrend(hass, el, st);
}

// ---- src/46-controls.js
// ---------------------------------------------------------------------------
// One pattern for every entity's big control (prototype, on its own test page for now; the device sheet still uses
// its older layouts). Three zones, always in this order:
//   1. the state: large, with one quiet line of context
//   2. one primary control, picked from six blocks by what the entity does:
//      slider (a level) · switch (on or off) · stepper (a set-point) · actions (things to press) ·
//      picker (a choice, or typed input) · readout (nothing to do: a chart, a timeline, a picture)
//   3. options: chips in one style (modes, presets, colour, source…), grouped under small labels
// The slider, the switch and the stepper share one footprint (a tall pill), so devices read alike at a glance.

const CX_COLORS = [["Warm", null, 2700], ["Neutral", null, 4000], ["Cool", null, 6000], ["Red", [255, 59, 48]], ["Orange", [255, 149, 0]], ["Yellow", [255, 214, 10]], ["Green", [52, 199, 89]],
  ["Teal", [48, 176, 199]], ["Blue", [0, 122, 255]], ["Purple", [175, 82, 222]], ["Pink", [255, 45, 85]]];
const cxCap = (s) => String(s || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
const cxEsc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cxNum = (n) => (Math.round(n * 10) / 10).toString();

// what the entity is, as a block and its particulars
function cxModel(hass, st) {
  const id = st.entity_id, d = id.split(".")[0], a = st.attributes, s = st.state, name = a.friendly_name || id;
  const gone = s === "unavailable" || s === "unknown";
  const say = (x) => (hass.formatEntityState ? hass.formatEntityState({ ...st, state: x }) : cxCap(x));
  const chipset = (label, list, cur, act) => (list && list.length ? { label, chips: list.map((m) => ({ text: cxCap(m), on: m === cur, a: `${act}:${m}` })) } : null);
  const m = { d, name, gone, state: gone ? "Unavailable" : say(s), note: "", block: "readout", opts: [] };
  if (gone) { m.block = "none"; return m; }
  const slider = (v, label, act, unit = "%") => { m.block = "slider"; m.v = Math.round(v); m.sl = { label, act }; m.state = `${Math.round(v)}${unit === "%" ? " %" : ""}`; };
  if (d === "light") {
    const dim = (a.supported_color_modes || []).some((x) => x !== "onoff"), on = s === "on";
    if (dim) { slider(on ? ((a.brightness ?? 255) / 255) * 100 : 0, "Brightness", "bright"); if (!on) m.state = "Off"; m.note = on ? "Brightness" : "Drag up to turn on"; }
    else { m.block = "switch"; m.on = on; }
    const modes = a.supported_color_modes || [], col = modes.some((x) => ["hs", "rgb", "rgbw", "rgbww", "xy"].includes(x)), ct = modes.includes("color_temp") || col;
    if (ct || col) m.opts.push({ label: "Colour", swatches: CX_COLORS.filter(([, rgb]) => (rgb ? col : ct)).map(([n, rgb, k]) => ({ text: n, css: rgb ? `rgb(${rgb.join(",")})` : hscKelvin(k), a: rgb ? `rgb:${rgb.join(",")}` : `kelvin:${k}`,
      on: on && (rgb ? String(a.rgb_color) === String(rgb) && a.color_mode !== "color_temp" : a.color_mode === "color_temp" && Math.abs((a.color_temp_kelvin || 0) - k) < 300) })) });
    if (a.effect_list && a.effect_list.length) m.opts.push(chipset("Effect", a.effect_list.slice(0, 8), a.effect, "effect"));
  } else if (d === "fan") {
    const on = s === "on";
    if (typeof a.percentage === "number" || (a.supported_features & 1)) { slider(on ? (a.percentage ?? 100) : 0, "Speed", "fanpct"); if (!on) m.state = "Off"; m.note = on ? "Speed" : "Drag up to turn on"; }
    else { m.block = "switch"; m.on = on; }
    const more = [];
    if (a.oscillating != null) more.push({ text: "Oscillate", on: !!a.oscillating, a: "osc" });
    if (a.direction) more.push({ text: a.direction === "reverse" ? "Reverse" : "Forward", on: a.direction === "reverse", a: "dir" });
    if (more.length) m.opts.push({ label: "Airflow", chips: more });
    m.opts.push(chipset("Preset", a.preset_modes, a.preset_mode, "fanpreset"));
  } else if (d === "cover" || d === "valve") {
    const moving = s === "opening" || s === "closing";
    if (typeof a.current_position === "number") { slider(a.current_position, "Position", d === "cover" ? "coverpos" : "valvepos"); m.state = a.current_position === 0 ? "Closed" : a.current_position === 100 ? "Open" : `${a.current_position} % open`; m.note = moving ? cxCap(s) : "Position";
      if (moving) m.opts.push({ label: "", chips: [{ text: "Stop", icon: "mdi:stop", a: "stop" }] }); }
    else if (d === "valve") { m.block = "switch"; m.on = s === "open"; }
    else { m.block = "actions"; m.acts = [{ icon: "mdi:arrow-up", text: "Open", a: "open" }, { icon: "mdi:stop", text: "Stop", a: "stop" }, { icon: "mdi:arrow-down", text: "Close", a: "close" }]; }
  } else if (["switch", "input_boolean", "siren", "remote", "automation"].includes(d)) {
    m.block = "switch"; m.on = s === "on";
    if (d === "automation") { m.note = a.last_triggered ? "Ran before" : "Never ran"; m.opts.push({ label: "", chips: [{ text: "Run now", icon: "mdi:play", a: "trigger" }] }); }
  } else if (d === "climate" || d === "water_heater" || d === "humidifier") {
    const hum = d === "humidifier", t = hum ? a.humidity : a.temperature ?? a.target_temp_low, unit = hum ? "%" : "°";
    const lo = hum ? a.min_humidity ?? 0 : a.min_temp ?? 7, hi = hum ? a.max_humidity ?? 100 : a.max_temp ?? 35, step = hum ? 5 : a.target_temp_step || 0.5;
    const off = s === "off";
    if (typeof t === "number") { m.block = "stepper"; m.st = { v: t, lo, hi, step, unit, off }; }
    m.state = hum ? (off ? "Off" : `Target ${t} %`) : a.hvac_action ? cxCap(a.hvac_action) : say(s);
    const cur = hum ? a.current_humidity : a.current_temperature;
    m.note = typeof cur === "number" ? `Now ${cxNum(cur)}${hum ? " %" : "°"}` : "";
    if (d === "climate") { m.opts.push(chipset("Mode", a.hvac_modes, s, "hvac")); m.opts.push(chipset("Preset", a.preset_modes, a.preset_mode, "preset")); m.opts.push(chipset("Fan", a.fan_modes, a.fan_mode, "fanmode")); }
    if (d === "water_heater") m.opts.push(chipset("Mode", a.operation_list, a.operation_mode || s, "opmode"));
    if (hum) { m.opts.push({ label: "", chips: [{ text: off ? "Turn on" : "Turn off", icon: "mdi:power", on: !off, a: "toggle" }] }); m.opts.push(chipset("Mode", a.available_modes, a.mode, "hummode")); }
  } else if (d === "number" || d === "input_number") {
    const lo = a.min ?? 0, hi = a.max ?? 100, v = parseFloat(s);
    m.block = "slider"; m.v = Math.round(((v - lo) / (hi - lo || 1)) * 100); m.sl = { label: name, act: "number", lo, hi, step: a.step || 1 }; m.state = `${s}${a.unit_of_measurement ? " " + a.unit_of_measurement : ""}`;
  } else if (d === "media_player") {
    const play = s === "playing", off = s === "off" || s === "standby";
    m.block = "actions";
    m.acts = off ? [{ icon: "mdi:power", text: "Turn on", a: "mpon", main: true }] : [{ icon: "mdi:skip-previous", text: "Previous", a: "prev" }, { icon: play ? "mdi:pause" : "mdi:play", text: play ? "Pause" : "Play", a: "playpause", main: true }, { icon: "mdi:skip-next", text: "Next", a: "next" }];
    m.state = a.media_title || say(s); m.note = [a.media_artist, a.app_name || a.source].filter(Boolean).join(" · ");
    if (!off && typeof a.volume_level === "number") m.opts.push({ label: "Volume", range: { v: Math.round(a.volume_level * 100), a: "vol", muted: !!a.is_volume_muted } });
    if (!off) m.opts.push(chipset("Source", (a.source_list || []).slice(0, 8), a.source, "source"));
  } else if (d === "lock") {
    const locked = s === "locked";
    m.block = "actions"; m.acts = [{ icon: locked ? "mdi:lock-open-variant" : "mdi:lock", text: locked ? "Unlock" : "Lock", a: locked ? "unlock" : "lock", main: true }, ...(a.supported_features & 1 ? [{ icon: "mdi:door-open", text: "Open door", a: "unlatch" }] : [])];
  } else if (d === "vacuum" || d === "lawn_mower") {
    const busy = s === "cleaning" || s === "mowing";
    m.block = "actions"; m.acts = [{ icon: busy ? "mdi:pause" : "mdi:play", text: busy ? "Pause" : "Start", a: busy ? "pause" : "start", main: true }, { icon: "mdi:home-import-outline", text: "Dock", a: "dock" }, ...(d === "vacuum" ? [{ icon: "mdi:map-marker", text: "Locate", a: "locate" }] : [])];
    m.note = typeof a.battery_level === "number" ? `Battery ${a.battery_level} %` : "";
    if (d === "vacuum") m.opts.push(chipset("Power", a.fan_speed_list, a.fan_speed, "vacfan"));
  } else if (d === "alarm_control_panel") {
    const armed = s.startsWith("armed");
    m.block = "actions"; m.acts = armed || s === "pending" || s === "triggered" ? [{ icon: "mdi:shield-off-outline", text: "Disarm", a: "disarm", main: true }]
      : [{ icon: "mdi:shield-home-outline", text: "Arm home", a: "armhome" }, { icon: "mdi:shield-lock-outline", text: "Arm away", a: "armaway", main: true }, { icon: "mdi:shield-moon-outline", text: "Arm night", a: "armnight" }];
  } else if (["button", "input_button", "scene", "script"].includes(d)) {
    m.block = "actions"; m.acts = [{ icon: d === "scene" ? "mdi:palette-outline" : d === "script" ? "mdi:play" : "mdi:gesture-tap", text: d === "scene" ? "Activate" : d === "script" ? "Run" : "Press", a: "press", main: true }];
    m.state = name; m.note = d === "script" && s === "on" ? "Running" : "";
  } else if (d === "update") {
    const on = s === "on";
    m.state = on ? "Update available" : "Up to date"; m.note = [a.installed_version, on ? a.latest_version : ""].filter(Boolean).join(" → ");
    if (on) { m.block = "actions"; m.acts = [{ icon: "mdi:arrow-up-bold", text: a.in_progress ? "Installing…" : "Install", a: "install", main: true, off: !!a.in_progress }, { icon: "mdi:debug-step-over", text: "Skip", a: "skip" }]; }
    else m.block = "none";
  } else if (d === "select" || d === "input_select") { m.block = "picker"; m.pick = { options: a.options || [], cur: s };
  } else if (d === "text" || d === "input_text") { m.block = "picker"; m.pick = { input: "text", cur: s };
  } else if (["date", "time", "datetime", "input_datetime"].includes(d)) {
    const type = d === "date" || (d === "input_datetime" && a.has_date && !a.has_time) ? "date" : d === "time" || (d === "input_datetime" && !a.has_date) ? "time" : "datetime-local";
    m.block = "picker"; m.pick = { input: type, cur: type === "datetime-local" ? s.replace(" ", "T").slice(0, 16) : s };
  } else if (d === "camera") { m.block = "readout"; m.read = { picture: a.entity_picture };
  } else if (d === "binary_sensor") { m.block = "readout"; m.read = { timeline: true, on: s === "on" };
  } else {
    const n = parseFloat(s);
    if (!isNaN(n) && s.trim() !== "") { const u = a.unit_of_measurement || ""; m.state = `${typeof hscPrecision === "function" ? n.toFixed(hscPrecision(hass, st)) : s}`; m.unit = u; m.read = { chart: true }; }
    else m.read = {};
  }
  m.opts = m.opts.filter(Boolean);
  return m;
}

// what an action asks of Home Assistant
function cxAct(hass, st, act, val) {
  const id = st.entity_id, d = id.split(".")[0], a = st.attributes, [k, ...rest] = act.split(":"), p = rest.join(":"), call = (dom, svc, data = {}) => hass.callService(dom, svc, { entity_id: id, ...data });
  const T = {
    bright: () => (val <= 0 ? call("light", "turn_off") : call("light", "turn_on", { brightness_pct: val })),
    rgb: () => call("light", "turn_on", { rgb_color: p.split(",").map(Number) }), kelvin: () => call("light", "turn_on", { color_temp_kelvin: +p }), effect: () => call("light", "turn_on", { effect: p }),
    fanpct: () => (val <= 0 ? call("fan", "turn_off") : call("fan", "set_percentage", { percentage: val })), osc: () => call("fan", "oscillate", { oscillating: !a.oscillating }),
    dir: () => call("fan", "set_direction", { direction: a.direction === "reverse" ? "forward" : "reverse" }), fanpreset: () => call("fan", "set_preset_mode", { preset_mode: p }),
    coverpos: () => call("cover", "set_cover_position", { position: val }), valvepos: () => call("valve", "set_valve_position", { position: val }),
    open: () => call(d, d === "valve" ? "open_valve" : "open_cover"), close: () => call(d, d === "valve" ? "close_valve" : "close_cover"), stop: () => call(d, d === "valve" ? "stop_valve" : "stop_cover"),
    toggle: () => (d === "valve" ? call("valve", st.state === "open" ? "close_valve" : "open_valve") : call(d === "automation" ? "automation" : "homeassistant", "toggle")), trigger: () => call("automation", "trigger"),
    step: () => (d === "humidifier" ? call("humidifier", "set_humidity", { humidity: val }) : call(d, "set_temperature", { temperature: val })),
    hvac: () => call("climate", "set_hvac_mode", { hvac_mode: p }), preset: () => call("climate", "set_preset_mode", { preset_mode: p }), fanmode: () => call("climate", "set_fan_mode", { fan_mode: p }),
    opmode: () => call("water_heater", "set_operation_mode", { operation_mode: p }), hummode: () => call("humidifier", "set_mode", { mode: p }),
    number: () => call(d, "set_value", { value: val }),
    prev: () => call("media_player", "media_previous_track"), next: () => call("media_player", "media_next_track"), playpause: () => call("media_player", "media_play_pause"), mpon: () => call("media_player", "turn_on"),
    vol: () => call("media_player", "volume_set", { volume_level: val / 100 }), mute: () => call("media_player", "volume_mute", { is_volume_muted: !a.is_volume_muted }), source: () => call("media_player", "select_source", { source: p }),
    lock: () => call("lock", "lock"), unlock: () => call("lock", "unlock"), unlatch: () => call("lock", "open"),
    start: () => call(d, d === "vacuum" ? "start" : "start_mowing"), pause: () => call(d, "pause"), dock: () => call(d, d === "vacuum" ? "return_to_base" : "dock"), locate: () => call("vacuum", "locate"), vacfan: () => call("vacuum", "set_fan_speed", { fan_speed: p }),
    disarm: () => call(d, "alarm_disarm"), armhome: () => call(d, "alarm_arm_home"), armaway: () => call(d, "alarm_arm_away"), armnight: () => call(d, "alarm_arm_night"),
    press: () => call(d, d === "scene" || d === "script" ? "turn_on" : "press"), install: () => call("update", "install"), skip: () => call("update", "skip"),
    pick: () => call(d, "select_option", { option: p }), input: () => call(d, d.startsWith("input_") ? (d === "input_datetime" ? "set_datetime" : "set_value") : "set_value", d === "input_datetime" ? (val.includes("T") ? { datetime: val.replace("T", " ") } : val.includes(":") ? { time: val } : { date: val }) : { [d === "date" ? "date" : d === "time" ? "time" : d === "datetime" ? "datetime" : "value"]: val }),
  };
  if (T[k]) T[k]();
}

const CX_CSS = `
  .cx { --acc: var(--cx-color, var(--primary-color, #03a9f4)); display:flex; flex-direction:column; align-items:center; gap:16px; color: var(--primary-text-color, #212121); }
  .cx button, .cx input { font:inherit; }
  :where(.cx button) { all:unset; box-sizing:border-box; cursor:pointer; -webkit-tap-highlight-color:transparent; }
  .cx :focus-visible { outline:2px solid var(--primary-text-color, #212121); outline-offset:2px; }
  /* 1 state */
  .cx-state { align-self:stretch; text-align:center; min-height:54px; }
  .cx-state b { display:block; font-size:28px; line-height:34px; font-weight:600; letter-spacing:-.01em; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-variant-numeric:tabular-nums; }
  .cx-state b u { text-decoration:none; font-size:16px; font-weight:400; color: var(--secondary-text-color, #727272); margin-left:4px; }
  .cx-state small { display:block; min-height:18px; font-size:13px; line-height:18px; color: var(--secondary-text-color, #727272); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  /* 2 primary: the tall pill, shared by slider, switch and stepper */
  .cx-main { display:grid; place-items:center; min-height:200px; align-self:stretch; }
  .cx-main > .cx-list, .cx-main > .cx-field, .cx-main > .cx-chart, .cx-main > .cx-tl, .cx-main > .cx-pic, .cx-main > .cx-axis { justify-self:stretch; }
  .cx-main:has(.cx-axis) { align-content:center; gap:14px; }
  .cx-pill { position:relative; width:96px; height:200px; border-radius:28px; overflow:hidden; background: color-mix(in srgb, var(--acc) 16%, var(--ha-card-background, var(--card-background-color, #fff))); }
  .cx-pill.off { background: color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent); }
  input.cx-range { all:unset; position:absolute; inset:0; width:100%; height:100%; writing-mode:vertical-lr; direction:rtl; cursor:ns-resize; touch-action:none; --h: max(var(--v), 30px);
     background: linear-gradient(to top, transparent calc(var(--h) - 18px), #fff 0, #fff calc(var(--h) - 13px), transparent 0) center / 36px 100% no-repeat, linear-gradient(to top, var(--acc) var(--v), transparent 0); }
  input.cx-range::-webkit-slider-thumb { -webkit-appearance:none; width:96px; height:6px; opacity:0; } input.cx-range::-moz-range-thumb { opacity:0; border:0; }
  .cx-switch { display:block; width:100%; height:100%; }
  .cx-switch i { position:absolute; left:8px; right:8px; height:92px; border-radius:20px; background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.18); bottom:8px; transition: transform .22s cubic-bezier(.2,.8,.2,1); display:grid; place-items:center; color: var(--secondary-text-color, #727272); --mdc-icon-size:24px; }
  .cx-pill:not(.off) .cx-switch i { transform: translateY(-92px); color: var(--acc); }
  .cx-pill:not(.off).sw { background: var(--acc); }
  .cx-step { display:grid; grid-template-rows:56px 1fr 56px; height:100%; text-align:center; }
  .cx-step button { display:grid; place-items:center; --mdc-icon-size:24px; color: var(--primary-text-color, #212121); }
  .cx-step button:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 6%, transparent); } .cx-step button:active { background: color-mix(in srgb, var(--primary-text-color, #212121) 12%, transparent); }
  .cx-step button[disabled] { opacity:.3; cursor:default; }
  .cx-step b { align-self:center; font-size:28px; font-weight:600; font-variant-numeric:tabular-nums; } .cx-step b u { text-decoration:none; font-size:16px; font-weight:400; color: var(--secondary-text-color, #727272); }
  /* actions: round buttons with their word under; the main one is filled */
  .cx-acts { display:flex; justify-content:center; align-items:center; gap:8px; }
  .cx-act { display:flex !important; flex-direction:column; align-items:center; gap:8px; width:64px; font-size:12px; line-height:15px; text-align:center; color: var(--secondary-text-color, #727272); }
  .cx-act span { display:grid; place-items:center; width:56px; height:56px; border-radius:50%; background: color-mix(in srgb, var(--primary-text-color, #212121) 7%, transparent); color: var(--primary-text-color, #212121); --mdc-icon-size:26px; transition: transform .1s, background-color .2s; }
  .cx-act.main span { width:72px; height:72px; background: var(--acc); color:#fff; --mdc-icon-size:30px; } .cx-act.main { width:80px; }
  .cx-act:hover span { filter:brightness(.96); } .cx-act:active span { transform: scale(.94); } .cx-act[disabled] { opacity:.45; cursor:default; }
  /* picker */
  .cx-list { align-self:stretch; display:grid; max-height:216px; overflow-y:auto; border-radius:18px; border:1px solid var(--divider-color, rgba(0,0,0,.12)); }
  .cx-list button { display:flex !important; align-items:center; gap:10px; min-height:44px; padding:0 14px; font-size:15px; --mdc-icon-size:18px; }
  .cx-list button + button { border-top:1px solid var(--divider-color, rgba(0,0,0,.08)); } .cx-list button:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 4%, transparent); }
  .cx-list button span { flex:1; } .cx-list button[aria-checked=true] { font-weight:600; } .cx-list button ha-icon { color: var(--acc); }
  input.cx-field { all:unset; box-sizing:border-box; align-self:stretch; width:100%; height:52px; padding:0 16px; border-radius:16px; font-size:17px; background: color-mix(in srgb, var(--primary-text-color, #212121) 6%, transparent); }
  input.cx-field:focus { box-shadow: inset 0 0 0 2px var(--acc); }
  /* readout */
  .cx-chart, .cx-tl, .cx-pic { align-self:stretch; width:100%; border-radius:18px; overflow:hidden; background: color-mix(in srgb, var(--primary-text-color, #212121) 4%, transparent); }
  .cx-chart svg { display:block; width:100%; height:120px; } .cx-chart path.l { fill:none; stroke: var(--acc); stroke-width:2; vector-effect:non-scaling-stroke; } .cx-chart path.f { fill: color-mix(in srgb, var(--acc) 14%, transparent); }
  .cx-tl { display:flex; height:36px; } .cx-tl i { background: var(--acc); } .cx-tl i.o { background:transparent; }
  .cx-pic { aspect-ratio:16/9; display:grid; place-items:center; color: var(--secondary-text-color, #727272); } .cx-pic img { width:100%; height:100%; object-fit:cover; }
  .cx-axis { align-self:stretch; display:flex; justify-content:space-between; margin-top:-10px; font-size:11px; color: var(--secondary-text-color, #727272); }
  /* 3 options */
  .cx-opts { align-self:stretch; display:grid; grid-template-columns:minmax(0, 1fr); gap:12px; min-width:0; }
  .cx-grp { min-width:0; }
  .cx-grp > small { display:block; margin:0 0 6px 2px; font-size:12px; font-weight:600; color: var(--secondary-text-color, #727272); }
  .cx-chips { display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; padding-bottom:1px; margin:0 -16px; padding-left:16px; padding-right:16px; -webkit-mask-image: linear-gradient(to right, transparent, #000 14px, #000 calc(100% - 20px), transparent); mask-image: linear-gradient(to right, transparent, #000 14px, #000 calc(100% - 20px), transparent); } .cx-chips::-webkit-scrollbar { display:none; }
  .cx-chip { flex:none; display:inline-flex !important; align-items:center; gap:6px; height:36px; padding:0 14px; border-radius:18px; font-size:14px; font-weight:500; white-space:nowrap; --mdc-icon-size:18px;
             background: color-mix(in srgb, var(--primary-text-color, #212121) 7%, transparent); color: var(--primary-text-color, #212121); transition: background-color .2s, color .2s; }
  .cx-chip[aria-pressed=true] { background: var(--acc); color:#fff; }
  .cx-chip i.sw { width:16px; height:16px; margin-left:-4px; border-radius:50%; background: var(--c); box-shadow: inset 0 0 0 1px rgba(0,0,0,.12); }
  .cx-chip[aria-pressed=true] i.sw { box-shadow: 0 0 0 2px #fff; }
  .cx-vol { display:flex; align-items:center; gap:10px; } .cx-vol button { display:grid; place-items:center; width:36px; height:36px; border-radius:50%; --mdc-icon-size:20px; color: var(--secondary-text-color, #727272); }
  .cx-vol input { all:unset; flex:1; height:36px; border-radius:18px; cursor:ew-resize; touch-action:none; background: linear-gradient(to right, var(--acc) var(--v), color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent) 0); }
  .cx-vol input::-webkit-slider-thumb { -webkit-appearance:none; width:6px; height:36px; opacity:0; } .cx-vol input::-moz-range-thumb { opacity:0; border:0; }
  @media (prefers-reduced-motion: reduce) { .cx-switch i { transition:none; } }`;

// The control, as an element; redraw() after the state changed. opts.points: [[t, value]…] for a reading's chart.
function hscControl(getHass, getState, opts = {}) {
  const el = document.createElement("div"); el.className = "cx";
  let dragging = false;
  const html = () => {
    const hass = getHass(), st = getState(), m = cxModel(hass, st), E = cxEsc;
    const state = `<div class="cx-state" aria-live="polite"><b>${E(m.state)}${m.unit ? `<u>${E(m.unit)}</u>` : ""}</b><small>${E(m.note)}</small></div>`;
    let main = "";
    if (m.block === "slider") main = `<div class="cx-pill${m.v <= 0 ? " off" : ""}"><input class="cx-range" type="range" min="0" max="100" value="${m.v}" data-range="${m.sl.act}" aria-label="${E(m.sl.label)}" style="--v:${m.v}%"${m.sl.lo != null ? ` data-lo="${m.sl.lo}" data-hi="${m.sl.hi}" data-step="${m.sl.step}"` : ""}></div>`;
    else if (m.block === "switch") main = `<div class="cx-pill sw${m.on ? "" : " off"}"><button class="cx-switch" role="switch" aria-checked="${m.on}" data-a="toggle" aria-label="${E(m.name)}"><i><ha-icon icon="mdi:power"></ha-icon></i></button></div>`;
    else if (m.block === "stepper") { const s = m.st; main = `<div class="cx-pill${s.off ? " off" : ""}"><div class="cx-step" role="group" aria-label="Target"><button data-step="${Math.min(s.hi, s.v + s.step)}" aria-label="Raise"${s.v >= s.hi ? " disabled" : ""}><ha-icon icon="mdi:plus"></ha-icon></button>
      <b>${cxNum(s.v)}<u>${s.unit}</u></b><button data-step="${Math.max(s.lo, s.v - s.step)}" aria-label="Lower"${s.v <= s.lo ? " disabled" : ""}><ha-icon icon="mdi:minus"></ha-icon></button></div></div>`; }
    else if (m.block === "actions") main = `<div class="cx-acts">${m.acts.map((x) => `<button class="cx-act${x.main ? " main" : ""}" data-a="${x.a}"${x.off ? " disabled" : ""}><span><ha-icon icon="${x.icon}"></ha-icon></span>${E(x.text)}</button>`).join("")}</div>`;
    else if (m.block === "picker") main = m.pick.options ? `<div class="cx-list" role="radiogroup" aria-label="${E(m.name)}">${m.pick.options.map((o) => `<button role="radio" aria-checked="${o === m.pick.cur}" data-a="pick:${E(o)}"><span>${E(o)}</span>${o === m.pick.cur ? `<ha-icon icon="mdi:check"></ha-icon>` : ""}</button>`).join("")}</div>`
      : `<input class="cx-field" type="${m.pick.input}" value="${E(m.pick.cur)}" data-input aria-label="${E(m.name)}">`;
    else if (m.block === "readout" && m.read) {
      if (m.read.picture !== undefined) main = `<div class="cx-pic">${m.read.picture ? `<img alt="" src="${E(m.read.picture)}">` : `<ha-icon icon="mdi:video-off-outline"></ha-icon>`}</div>`;
      else if (m.read.timeline) { const segs = opts.segments || [[40, 0], [8, 1], [30, 0], [5, 1], [17, m.read.on ? 1 : 0]]; main = `<div class="cx-tl" role="img" aria-label="On and off over the last day">${segs.map(([w, on]) => `<i class="${on ? "" : "o"}" style="flex:${w}"></i>`).join("")}</div><div class="cx-axis"><span>24 h ago</span><span>Now</span></div>`; }
      else if (m.read.chart) { const pts = opts.points || Array.from({ length: 40 }, (_, i) => [i, 50 + 30 * Math.sin(i / 5) + 10 * Math.sin(i * 1.7)]), ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
        const P = pts.map((p, i) => `${i ? "L" : "M"}${((i / (pts.length - 1)) * 300).toFixed(1)} ${(90 - ((p[1] - lo) / (hi - lo || 1)) * 80).toFixed(1)}`).join("");
        main = `<div class="cx-chart"><svg viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label="The last day"><path class="f" d="${P}L300 100L0 100Z"/><path class="l" d="${P}"/></svg></div><div class="cx-axis"><span>24 h ago</span><span>Now</span></div>`; }
    }
    const opt = m.opts.map((g) => `<div class="cx-grp">${g.label ? `<small>${E(g.label)}</small>` : ""}${g.range ? `<div class="cx-vol"><button data-a="mute" aria-label="${g.range.muted ? "Unmute" : "Mute"}"><ha-icon icon="mdi:${g.range.muted ? "volume-off" : "volume-high"}"></ha-icon></button><input type="range" min="0" max="100" value="${g.range.v}" data-range="${g.range.a}" aria-label="${E(g.label)}" style="--v:${g.range.v}%"></div>`
      : `<div class="cx-chips">${(g.swatches || g.chips).map((c) => `<button class="cx-chip" aria-pressed="${!!c.on}" data-a="${E(c.a)}">${c.css ? `<i class="sw" style="--c:${c.css}"></i>` : c.icon ? `<ha-icon icon="${c.icon}"></ha-icon>` : ""}${E(c.text)}</button>`).join("")}</div>`}</div>`).join("");
    return `${state}${main ? `<div class="cx-main">${main}</div>` : ""}${opt ? `<div class="cx-opts">${opt}</div>` : ""}`;
  };
  const redraw = () => { if (dragging) return; const tpl = document.createElement("div"); tpl.innerHTML = html(); if (typeof hscMorph === "function" && el.firstChild) hscMorph(el, tpl); else el.innerHTML = tpl.innerHTML; };
  const real = (r) => (r.dataset.lo != null ? +(+r.dataset.lo + (r.value / 100) * (r.dataset.hi - r.dataset.lo)).toFixed(4) : +r.value);
  el.addEventListener("click", (e) => { const b = e.target.closest("[data-a], [data-step]"); if (!b || b.disabled) return; if (b.dataset.step != null) cxAct(getHass(), getState(), "step", +b.dataset.step); else cxAct(getHass(), getState(), b.dataset.a); });
  el.addEventListener("input", (e) => { const r = e.target; if (!r.matches("[data-range]")) return; dragging = true; r.style.setProperty("--v", r.value + "%");
    const pill = r.closest(".cx-pill"); if (pill) { pill.classList.toggle("off", +r.value <= 0); const b = el.querySelector(".cx-state b"); if (b) b.firstChild.nodeValue = r.dataset.lo != null ? String(real(r)) : +r.value <= 0 && /bright|fanpct/.test(r.dataset.range) ? "Off" : `${r.value} %`; } });
  el.addEventListener("change", (e) => { const r = e.target; dragging = false; if (r.matches("[data-range]")) cxAct(getHass(), getState(), r.dataset.range, real(r)); else if (r.matches("[data-input]")) cxAct(getHass(), getState(), "input", r.value); });
  el.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("[data-input]")) e.target.blur(); });
  redraw();
  el.redraw = redraw;
  return el;
}

// ---------------------------------------------------------------------------
// The test page: one of every kind, with made-up entities you can work (nothing is sent to Home Assistant)
class ControlGallery extends HTMLElement {
  setConfig(c) { this._config = c || {}; }
  getCardSize() { return 20; }
  getGridOptions() { return { columns: "full" }; }
  set hass(h) { this._real = h; if (!this._built) this._build(); }
  _build() {
    this._built = true;
    const now = new Date().toISOString(), S = (id, state, attributes = {}) => ({ entity_id: id, state, attributes, last_changed: now });
    const modes = ["brightness", "color_temp", "hs"];
    const groups = [
      ["Slider", "A level you drag", [S("light.colour", "on", { friendly_name: "Colour light", brightness: 180, supported_color_modes: modes, color_mode: "hs", rgb_color: [255, 149, 0], effect_list: ["None", "Colorloop", "Candle"], effect: "None" }),
        S("light.dim", "off", { friendly_name: "Dimmable light, off", supported_color_modes: ["brightness"] }), S("fan.f", "on", { friendly_name: "Fan", percentage: 66, oscillating: false, direction: "forward", preset_modes: ["auto", "sleep", "breeze"], preset_mode: "auto" }),
        S("cover.blind", "opening", { friendly_name: "Blind, moving", current_position: 40 }), S("valve.v", "open", { friendly_name: "Valve with position", current_position: 100 }), S("number.n", "35", { friendly_name: "Number", min: 10, max: 60, step: 5, unit_of_measurement: "s" })]],
      ["Switch", "On or off", [S("switch.s", "on", { friendly_name: "Switch" }), S("light.onoff", "off", { friendly_name: "On/off light", supported_color_modes: ["onoff"] }), S("automation.a", "on", { friendly_name: "Automation", last_triggered: now }),
        S("siren.s", "off", { friendly_name: "Siren" }), S("valve.simple", "closed", { friendly_name: "Valve" }), S("input_boolean.b", "on", { friendly_name: "Helper toggle" })]],
      ["Stepper", "A set-point you nudge", [S("climate.c", "heat", { friendly_name: "Thermostat", temperature: 21, current_temperature: 19.6, hvac_action: "heating", min_temp: 7, max_temp: 30, target_temp_step: 0.5, hvac_modes: ["off", "heat", "cool", "auto", "dry", "fan_only"], preset_modes: ["none", "eco", "away", "boost"], preset_mode: "eco", fan_modes: ["auto", "low", "high"], fan_mode: "auto" }),
        S("water_heater.w", "eco", { friendly_name: "Water heater", temperature: 48, current_temperature: 44, min_temp: 30, max_temp: 65, target_temp_step: 1, operation_list: ["off", "eco", "performance"], operation_mode: "eco" }),
        S("humidifier.h", "on", { friendly_name: "Humidifier", humidity: 45, current_humidity: 38, min_humidity: 30, max_humidity: 80, available_modes: ["auto", "sleep", "strong"], mode: "auto" })]],
      ["Actions", "Things you press", [S("media_player.m", "playing", { friendly_name: "Speaker", media_title: "Midnight City", media_artist: "M83", app_name: "Spotify", volume_level: 0.4, is_volume_muted: false, source_list: ["Spotify", "AirPlay", "Line in"], source: "Spotify" }),
        S("media_player.off", "off", { friendly_name: "TV, off" }), S("lock.l", "locked", { friendly_name: "Lock", supported_features: 1 }), S("cover.gate", "closed", { friendly_name: "Gate, no position" }),
        S("vacuum.v", "docked", { friendly_name: "Vacuum", battery_level: 86, fan_speed_list: ["quiet", "balanced", "turbo"], fan_speed: "balanced" }), S("lawn_mower.m", "mowing", { friendly_name: "Mower" }),
        S("alarm_control_panel.a", "disarmed", { friendly_name: "Alarm" }), S("button.b", now, { friendly_name: "Restart" }), S("scene.s", now, { friendly_name: "Movie night" }), S("script.s", "off", { friendly_name: "Good night" }),
        S("update.u", "on", { friendly_name: "Firmware", installed_version: "1.4.2", latest_version: "1.5.0" })]],
      ["Picker", "A choice, or typed input", [S("select.s", "Eco", { friendly_name: "Wash programme", options: ["Quick", "Eco", "Cotton", "Wool", "Rinse"] }), S("input_text.t", "Living room", { friendly_name: "Text" }),
        S("input_datetime.d", "07:30:00", { friendly_name: "Wake-up time", has_time: true, has_date: false }), S("date.d", "2026-12-24", { friendly_name: "Date" })]],
      ["Readout", "Nothing to do", [S("sensor.co2", "962", { friendly_name: "CO2", unit_of_measurement: "ppm", device_class: "carbon_dioxide" }), S("binary_sensor.w", "on", { friendly_name: "Window", device_class: "window" }),
        S("camera.c", "idle", { friendly_name: "Camera" }), S("sensor.txt", "Washing", { friendly_name: "Text sensor" }), S("update.ok", "off", { friendly_name: "Up to date", installed_version: "2.0" }), S("light.gone", "unavailable", { friendly_name: "Unavailable light", supported_color_modes: ["brightness"] })]],
    ];
    const states = {}; groups.forEach(([, , list]) => list.forEach((s) => { states[s.entity_id] = s; }));
    const WORDS = { window: ["Closed", "Open"] };
    const tiles = new Map();
    const set = (id, state, attrs) => { const s = states[id]; states[id] = { ...s, state: state ?? s.state, attributes: { ...s.attributes, ...(attrs || {}) } }; const t = tiles.get(id); if (t) t.redraw(); };
    // a stand-in for Home Assistant: each service changes the made-up entity the way the real one would
    const hass = { states, config: { unit_system: { temperature: "°C" } }, entities: {},
      formatEntityState: (s) => (s.entity_id.startsWith("binary_sensor.") ? (WORDS[s.attributes.device_class] || ["Off", "On"])[s.state === "on" ? 1 : 0] : cxCap(s.state)),
      callService: (dom, svc, data) => { const id = data.entity_id, s = states[id], a = s.attributes, d = id.split(".")[0];
        const A = { turn_on: () => (d === "light" ? set(id, "on", { ...(data.brightness_pct != null ? { brightness: Math.round(data.brightness_pct * 2.55) } : {}), ...(data.rgb_color ? { rgb_color: data.rgb_color, color_mode: "hs" } : {}), ...(data.color_temp_kelvin ? { color_temp_kelvin: data.color_temp_kelvin, color_mode: "color_temp" } : {}), ...(data.effect ? { effect: data.effect } : {}) }) : d === "media_player" ? set(id, "idle", { volume_level: 0.3 }) : set(id, d === "scene" ? new Date().toISOString() : "on")),
          turn_off: () => set(id, "off"), toggle: () => set(id, s.state === "on" ? "off" : "on"), set_percentage: () => set(id, "on", { percentage: data.percentage }), oscillate: () => set(id, null, { oscillating: data.oscillating }), set_direction: () => set(id, null, { direction: data.direction }),
          set_preset_mode: () => set(id, null, { preset_mode: data.preset_mode }), set_cover_position: () => set(id, data.position ? "open" : "closed", { current_position: data.position }), set_valve_position: () => set(id, data.position ? "open" : "closed", { current_position: data.position }),
          open_cover: () => set(id, "open"), close_cover: () => set(id, "closed"), stop_cover: () => set(id, a.current_position === 0 ? "closed" : "open"), open_valve: () => set(id, "open"), close_valve: () => set(id, "closed"),
          set_temperature: () => set(id, null, { temperature: data.temperature }), set_humidity: () => set(id, null, { humidity: data.humidity }), set_hvac_mode: () => set(id, data.hvac_mode, { hvac_action: data.hvac_mode === "off" ? "off" : data.hvac_mode === "cool" ? "cooling" : "heating" }),
          set_fan_mode: () => set(id, null, { fan_mode: data.fan_mode }), set_operation_mode: () => set(id, data.operation_mode, { operation_mode: data.operation_mode }), set_mode: () => set(id, null, { mode: data.mode }),
          set_value: () => set(id, String(data.value)), set_datetime: () => set(id, data.time || data.date || data.datetime), select_option: () => set(id, data.option),
          media_play_pause: () => set(id, s.state === "playing" ? "paused" : "playing"), media_next_track: () => set(id, null, { media_title: "Next song" }), media_previous_track: () => set(id, null, { media_title: "Previous song" }),
          volume_set: () => set(id, null, { volume_level: data.volume_level }), volume_mute: () => set(id, null, { is_volume_muted: data.is_volume_muted }), select_source: () => set(id, null, { source: data.source }),
          lock: () => set(id, "locked"), unlock: () => set(id, "unlocked"), open: () => set(id, "open"), start: () => set(id, "cleaning"), start_mowing: () => set(id, "mowing"), pause: () => set(id, "paused"), return_to_base: () => set(id, "docked"), dock: () => set(id, "docked"), locate: () => {},
          set_fan_speed: () => set(id, null, { fan_speed: data.fan_speed }), alarm_disarm: () => set(id, "disarmed"), alarm_arm_home: () => set(id, "armed_home"), alarm_arm_away: () => set(id, "armed_away"), alarm_arm_night: () => set(id, "armed_night"),
          press: () => set(id, new Date().toISOString()), trigger: () => set(id, null, { last_triggered: new Date().toISOString() }), install: () => { set(id, null, { in_progress: true }); setTimeout(() => set(id, "off", { in_progress: false, installed_version: a.latest_version }), 1500); }, skip: () => set(id, "off") };
        if (dom === "homeassistant" && svc === "toggle") return A.toggle();
        if (A[svc]) A[svc](); } };
    const sh = this.attachShadow({ mode: "open" });
    sh.innerHTML = `<style>${CX_CSS}
      :host { display:block; font-family: var(--ha-font-family-body, Roboto, sans-serif); }
      h2 { margin:28px 4px 2px; font-size:20px; font-weight:600; color: var(--primary-text-color); } h2:first-of-type { margin-top:4px; } h2 + p { margin:0 4px 12px; font-size:14px; color: var(--secondary-text-color); }
      .g { display:grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap:12px; align-items:start; }
      .t { box-sizing:border-box; padding:16px; border-radius:28px; background: var(--ha-card-background, var(--card-background-color, #fff)); border:1px solid var(--divider-color, #e0e0e0); }
      .t > small { display:block; margin-bottom:10px; font-size:12px; font-weight:600; letter-spacing:.04em; text-transform:uppercase; color: var(--secondary-text-color); }
      .lead { margin:0 4px 8px; font-size:14px; line-height:20px; color: var(--secondary-text-color); }</style>
      <p class="lead">Every kind of entity in one pattern: the state, one primary control, then options. These are made-up entities; you can work them, and nothing is sent to your home.</p><div class="all"></div>`;
    const all = sh.querySelector(".all");
    for (const [title, sub, list] of groups) {
      all.insertAdjacentHTML("beforeend", `<h2>${title}</h2><p>${sub}</p>`);
      const g = document.createElement("div"); g.className = "g";
      for (const s of list) { const t = document.createElement("div"); t.className = "t"; t.innerHTML = `<small>${cxEsc(s.attributes.friendly_name)}</small>`;
        const c = hscControl(() => hass, () => states[s.entity_id]); tiles.set(s.entity_id, c); t.appendChild(c); g.appendChild(t); }
      all.appendChild(g);
    }
  }
}

// ---- src/90-register.js
if (!customElements.get("kind-device-grid")) customElements.define("kind-device-grid", d01Patch(KindDeviceGrid));
if (!customElements.get("control-gallery")) customElements.define("control-gallery", ControlGallery);
if (!customElements.get("area-device-grid")) customElements.define("area-device-grid", d01Patch(AreaDeviceGrid));

if (!customElements.get("home-summary-card")) customElements.define("home-summary-card", d01Patch(HomeSummaryCard));
if (!customElements.get("area-summary-card")) customElements.define("area-summary-card", d01Patch(AreaSummaryCard));
if (!customElements.get("area-summary-grid")) customElements.define("area-summary-grid", d01Patch(AreaSummaryGrid));
window.customCards = window.customCards || [];
window.customCards.push(
  { type: "home-summary-card", name: "Home summary", description: "Summaries of the whole home: category over value." },
  { type: "area-summary-card", name: "Area summary", description: "An area with its share of the home summaries: state over count." }
);

// ---- src/95-ha-icons.js
// ---------------------------------------------------------------------------
// Redrawn icons (github.com/marcinbauer-ohf/ha-icons), loaded from its published build.
// Registers the icon sets "hai:" (filled) and "hais:" (stroked) for any card, and swaps
// mdi: icons for the redrawn ones inside these prototype cards only.
const HAI_BASE = "https://marcinbauer-ohf.github.io/ha-icons/";
const HAI = { filled: null, stroked: null, aliases: null, loading: null, pending: new Set() };
function haiLoad() {
  if (!HAI.loading) {
    const get = (f) => fetch(HAI_BASE + f, { cache: "force-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    HAI.loading = Promise.all([get("filled.json"), get("outline-aliases.json")]).then(([filled, aliases]) => {
      HAI.filled = filled; HAI.aliases = aliases;
      for (const el of HAI.pending) if (el.isConnected) { haiSwap(el); el.requestUpdate && el.requestUpdate(); }
      HAI.pending.clear();
    });
  }
  return HAI.loading;
}
async function haiStroked() {
  if (!HAI.stroked) HAI.stroked = await fetch(HAI_BASE + "stroked.json", { cache: "force-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return HAI.stroked;
}
window.customIcons = window.customIcons || {};
window.customIcons.hai = {
  getIcon: async (name) => { await haiLoad(); const d = HAI.filled[name]; return d ? { path: d } : undefined; },
  getIconList: async () => { await haiLoad(); return Object.keys(HAI.filled).map((name) => ({ name })); },
};
window.customIcons.hais = {
  getIcon: async (name) => { const s = await haiStroked(); const d = s[name]; return d ? { path: d } : undefined; },
  getIconList: async () => { const s = await haiStroked(); return Object.keys(s).map((name) => ({ name })); },
};
const HAI_SCOPE = new Set(["home-summary-card", "area-summary-card", "area-summary-grid", "area-device-grid",
  "favorite-devices-card", "discovered-devices-card", "hsc-dialog-root", "hsc-kind-root", "kind-device-grid", "hsc-tabbar", "control-gallery"]);
// Dashboards that hold these cards: there every icon on the page is swapped, the built-in
// heading and shortcut cards included (a floor heading sits next to the area cards)
const HAI_DASH = new Set();
const haiDash = () => location.pathname.split("/")[1] || "";
function haiDeep(root, out) {
  for (const n of root.querySelectorAll("*")) { if (n.localName === "ha-icon") out.push(n); if (n.shadowRoot) haiDeep(n.shadowRoot, out); }
  return out;
}
function haiSweep() {
  const run = () => { for (const el of haiDeep(document.body, [])) if (haiInScope(el)) { const was = el.icon; haiSwap(el); if (el.icon !== was && el.requestUpdate) el.requestUpdate(); } };
  haiLoad().then(() => { run(); setTimeout(run, 600); });
}
function haiInScope(el) {
  let n = el;
  for (let i = 0; i < 30 && n; i++) {
    const host = n.getRootNode && n.getRootNode().host;
    if (!host) return false;
    if (HAI_SCOPE.has(host.localName)) {
      const d = haiDash();
      if (d && !HAI_DASH.has(d) && location.pathname.split("/").length > 2) { HAI_DASH.add(d); haiSweep(); }
      return true;
    }
    if (host.localName === "ha-panel-lovelace") return HAI_DASH.has(haiDash());
    n = host;
  }
  return false;
}
// mdi:name -> hai:name (filled), or hais:base for an "-outline" icon that the set draws as its stroked variant
// An icon inside an element marked hai-stroked (a reading, or something off) takes the stroked drawing
function haiWantsStroked(el) {
  let n = el;
  for (let i = 0; i < 4 && n; i++) {
    if (n.closest && n.closest("[hai-stroked]")) return true;
    const h = n.getRootNode && n.getRootNode().host; if (!h) return false; n = h;
  }
  return false;
}
function haiSwap(el) {
  const icon = el.icon;
  if (typeof icon !== "string" || !icon.startsWith("mdi:")) return;
  const name = icon.slice(4);
  if (haiWantsStroked(el)) {
    const base = (HAI.aliases && HAI.aliases[name]) || name.replace(/-outline$/, "");
    if (!HAI.stroked) {
      HAI.pending.add(el);
      haiStroked().then(() => { for (const e of HAI.pending) if (e.isConnected) { haiSwap(e); e.requestUpdate && e.requestUpdate(); } HAI.pending.clear(); });
      return;
    }
    if (HAI.stroked[base]) { el.icon = "hais:" + base; return; }
  }
  if (HAI.filled && HAI.filled[name]) el.icon = "hai:" + name;
  else if (HAI.aliases && HAI.aliases[name]) el.icon = "hais:" + HAI.aliases[name];
  else if (name.endsWith("-outline")) {
    // an outline icon with no alias still has a stroked drawing under its base name
    const base = name.slice(0, -8);
    if (HAI.stroked) { if (HAI.stroked[base]) el.icon = "hais:" + base; }
    else haiStroked().then(() => { if (el.isConnected && el.icon === icon && HAI.stroked[base]) { el.icon = "hais:" + base; el.requestUpdate && el.requestUpdate(); } });
  }
}
customElements.whenDefined("ha-icon").then(() => {
  const proto = customElements.get("ha-icon").prototype;
  if (proto.__haiPatched) return;
  proto.__haiPatched = true;
  const orig = proto.willUpdate;
  proto.willUpdate = function (changed) {
    if (haiInScope(this)) {
      if (HAI.filled) haiSwap(this);
      else { HAI.pending.add(this); haiLoad(); }
    }
    return orig ? orig.call(this, changed) : undefined;
  };
});
haiLoad();
