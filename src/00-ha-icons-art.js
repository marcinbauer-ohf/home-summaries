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
