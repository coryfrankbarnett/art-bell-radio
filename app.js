/* Overnight — Art Bell's nights, on shelves of poster art.
   Show list: catalogue.json, rebuilt weekly from the Internet Archive. Search: search/*.json, a word index of the
   transcripts (single words only). Audio streams from archive.org; downloads stay on the phone. */
'use strict';
/* Poster art is cut like a linocut: one block of ink (k) printed on a ground (p), with lines carved out of it,
   and one spot colour (s). Carved lines wobble slightly and vary in weight, as they would from a gouge.
   Every subject is drawn on the same frame: standing things share a ground line (y 256), floating things
   centre on y 170. Each motif's carving is seeded by the motif, so a poster always looks the same. */
const INK = '#17141E', PAPER = '#ECE1CB';
const SPOT = { red:'#D9432E', ochre:'#E3A33A', teal:'#2E8C86', cobalt:'#3552B8', rose:'#E06A8A', violet:'#8A63D2', olive:'#8A9A3B', sky:'#4FA3D1' };
const SPOTS = Object.keys(SPOT);
const C = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const E = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const R = (x, y, w, h, r = 0) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const F = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`;
const S = (d, col, w, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const CL = (id, clip, inner) => `<clipPath id="lc-${id}">${[].concat(clip).map(d => `<path d="${d}"/>`).join('')}</clipPath><g clip-path="url(#lc-${id})">${inner}</g>`;
const rand = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const f1 = n => Math.round(n * 10) / 10;
/* carved strokes across a box, each a little uneven */
function cuts(x0, y0, x1, y1, gap, w, col, seed, wob = 1.6, grow = 0){
  const r = rand(seed); let out = '', i = 0;
  for(let y = y0; y < y1; y += gap, i++){
    const ww = (w + grow * i) * (.75 + r() * .5);
    out += `<path d="M${x0} ${f1(y + (r() - .5) * wob)}Q${(x0 + x1) / 2} ${f1(y + (r() - .5) * wob * 2)} ${x1} ${f1(y + (r() - .5) * wob)}" stroke="${col}" stroke-width="${f1(ww)}" stroke-linecap="round" fill="none"/>`;
  }
  return out;
}
const cross = (x, y, r, col) => S(`M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}`, col, 1.7);
function sky(seed, col, n = 7, y1 = 120){
  const r = rand(seed); let out = '';
  for(let i = 0; i < n; i++){ const x = f1(20 + r() * 260), y = f1(16 + r() * y1); out += i % 3 ? `<circle cx="${x}" cy="${y}" r="${f1(1 + r() * 1.2)}" fill="${col}"/>` : cross(x, y, 4 + r() * 2, col); }
  return out;
}
const ARCH = (x, top, w, base) => `M${x} ${base}V${top + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${base}`;
const GHOST = 'M150 70C106 70 82 104 82 148V222q17 26 34 0t34 0t34 0t34 0V148C218 104 194 70 150 70Z';
const PRINT = `${E(0, -4, 27, 40)}${E(0, 30, 21, 26)}${C(-21, -58, 9)}${C(-5, -66, 8)}${C(10, -66, 7)}${C(23, -59, 6.5)}${C(31, -47, 6)}`;
const HILLS = 'M-80 256Q40 236 150 250T380 244V340H-80Z';   // wider than the frame, so it still reaches both edges when scaled

const MOTIF = {
  saucer:c => { const beam = 'M126 172L84 256H216L174 172Z', disc = E(150, 162, 104, 24);
    return sky(11, c.k) + F(C(236, 70, 24), c.s) + CL('sb', beam, cuts(70, 178, 230, 262, 7, 3, c.k, 3, 2, .12))
      + F(HILLS, c.k) + CL('sh', HILLS, cuts(-80, 262, 380, 340, 7, 2, c.p, 8, 3))
      + F('M110 156a40 36 0 0 1 80 0Z', c.k) + S('M122 142q10-14 26-16', c.p, 2.6)
      + F(disc, c.s) + CL('sd', disc, cuts(40, 168, 260, 192, 5, 2.2, c.k, 5, 1)) + S(disc, c.k, 3)
      + F(C(96, 161, 4.5) + C(150, 166, 4.5) + C(204, 161, 4.5), c.p); },
  ghost:c => { const folds = [[186, 108, 3.4], [200, 122, 3.8], [174, 150, 2.6], [112, 198, 2.2], [146, 210, 2.2]]
      .map(([x, y, w]) => S(`M${x} ${y}C${x + 10} ${y + 40} ${x - 8} ${y + 90} ${x + 4} 252`, c.p, w)).join('');
    return sky(12, c.k) + F(C(224, 80, 32), c.s) + S('M44 268Q150 254 256 268', c.k, 2, ' opacity=".5"')
      + F(GHOST, c.k) + CL('gf', GHOST, folds) + S('M104 118q12-30 40-36', c.p, 2.6)
      + F(E(128, 148, 11, 17) + E(172, 148, 11, 17) + E(150, 190, 8, 11), c.p); },
  foot:c => { const sole = E(0, -4, 27, 40) + E(0, 30, 21, 26), ridges = CL('ft', sole, cuts(-30, -30, 30, 58, 6, 1.1, c.p, 27, 1.4));
    return F(C(230, 72, 28), c.s) + `<g transform="translate(150 178) rotate(-8) scale(1.5)">${F(PRINT, c.k)}${ridges}</g>`
      + S('M60 256l6-14 4 14M76 256l4-10 4 10M222 256l5-13 5 13M238 256l4-9 4 9', c.k, 2.4) + S('M40 257H260', c.k, 2.4); },
  planet:c => `<g transform="rotate(-16 150 170)">${S(E(150, 170, 116, 28), c.k, 8)}${F(C(150, 170, 58), c.s)}`
    + CL('pl', C(150, 170, 58), cuts(86, 178, 214, 232, 7, 1.8, c.k, 21, 1.2, .35)) + S(C(150, 170, 58), c.k, 3)
    + S('M34 170A116 28 0 0 0 266 170', c.k, 8) + `</g>` + sky(13, c.k, 9, 130),
  eye:c => { const alm = 'M58 170A118 118 0 0 1 242 170A118 118 0 0 1 58 170Z';
    const lash = [-128, -112, -97, -83, -68, -52].map(a => { const t = a * Math.PI / 180, x = 150 + 118 * Math.cos(t), y = 243.9 + 118 * Math.sin(t); return `M${f1(x)} ${f1(y)}L${f1(x + 18 * Math.cos(t))} ${f1(y + 18 * Math.sin(t))}`; }).join('');
    const rays = Array.from({ length: 24 }, (_, i) => { const t = i * Math.PI / 12; return `M${f1(150 + 18 * Math.cos(t))} ${f1(170 + 18 * Math.sin(t))}L${f1(150 + 37 * Math.cos(t))} ${f1(170 + 37 * Math.sin(t))}`; }).join('');
    return S(lash, c.k, 4) + F(alm, c.p) + F(C(150, 170, 41), c.s) + S(rays, c.k, 1.6) + F(C(150, 170, 15), c.k) + F(C(138, 158, 6), c.p) + S(alm, c.k, 6); },
  portal:c => sky(14, c.k, 6, 70) + F(ARCH(70, 80, 160, 256) + 'Z', c.k) + S(ARCH(80, 90, 140, 256), c.p, 2.6) + S(ARCH(90, 100, 120, 256), c.p, 1.6)
    + F(ARCH(112, 130, 76, 256) + 'Z', c.s) + CL('po', ARCH(112, 130, 76, 256) + 'Z', cuts(112, 220, 188, 256, 6, 1.6, c.k, 4, 1, .3))
    + F(C(150, 206, 6) + 'M142 256L145 216H155L158 256Z', c.k) + S('M30 257H270', c.k, 2.6),
  hourglass:c => { const glass = 'M106 92H194C194 132 160 152 154 172C160 192 194 212 194 248H106C106 212 140 192 146 172C140 152 106 132 106 92Z';
    return CL('hg', glass, F('M100 128H200V172H100Z', c.s) + cuts(100, 130, 200, 170, 6, 1.4, c.k, 7, .8) + F('M112 250Q150 204 188 250Z', c.s))
      + S('M150 172V236', c.s, 3) + S(glass, c.k, 4.5) + S('M118 100q2 30 26 54', c.k, 1.6, ' opacity=".6"')
      + F(R(92, 92, 9, 156, 3) + R(199, 92, 9, 156, 3), c.k) + F(R(84, 76, 132, 18, 5) + R(84, 246, 132, 18, 5), c.k)
      + S('M92 85H208M92 255H208', c.p, 1.8); },
  volcano:c => { const fan = Array.from({ length: 9 }, (_, i) => `M${122 + i * 7} 148L${54 + i * 24} 256`).join('');
    return F(C(132, 104, 18) + C(162, 86, 24) + C(190, 112, 16), c.k) + S('M126 106a8 8 0 0 1 12-6M156 88a12 12 0 0 1 16-6M186 114a7 7 0 0 1 10-4', c.p, 2.2)
      + F('M38 256L118 140H182L262 256Z', c.k) + CL('vo', 'M38 256L118 140H182L262 256Z', S(fan, c.p, 1.6))
      + F('M118 140H182L174 154H126Z', c.s) + F('M136 152q6 30-2 56q12-16 10-56ZM164 152q-2 22 8 40q-2-22 2-40Z', c.s); },
  pyramid:c => { const rays = Array.from({ length: 13 }, (_, i) => { const t = (-180 + i * 15) * Math.PI / 180; return `M${f1(150 + 70 * Math.cos(t))} ${f1(120 + 70 * Math.sin(t))}L${f1(150 + 126 * Math.cos(t))} ${f1(120 + 126 * Math.sin(t))}`; }).join('');
    return S(rays, c.k, 3) + F(C(150, 120, 56), c.s) + F('M-80 236H380V340H-80Z', c.k) + CL('pg', 'M-80 236H380V340H-80Z', cuts(-80, 250, 380, 340, 7, 2.2, c.p, 4, 2))
      + F('M150 76L56 236L150 248L244 236Z', c.k) + CL('pyl', 'M150 76L56 236L150 248Z', cuts(40, 92, 160, 250, 9, 2.6, c.p, 2, 0))
      + CL('pyr', 'M150 76L150 248L244 236Z', cuts(140, 100, 250, 250, 15, 1.6, c.p, 6, 0)); },
  allseeing:c => { const hole = 'M150 120a24 24 0 0 1 13 44L172 214H128L137 164A24 24 0 0 1 150 120Z';
    const screw = (x, y) => F(C(x, y, 6), c.p) + S(`M${x - 4} ${y + 4}L${x + 4} ${y - 4}`, c.k, 1.8);
    return F(C(150, 166, 92), c.k) + S(C(150, 166, 82), c.p, 3) + S(C(150, 166, 76), c.p, 1.4)
      + F(hole, c.s) + CL('ks', hole, cuts(120, 176, 180, 216, 6, 1.6, c.k, 9, .8, .25))
      + screw(150, 96) + screw(150, 236) + screw(80, 166) + screw(220, 166); },
  bolt:c => F(R(112, 236, 76, 20, 3), c.k) + S('M118 243H182', c.p, 1.8) + F(R(132, 128, 36, 110, 4), c.k)
    + CL('tc', R(132, 128, 36, 110, 4), cuts(126, 134, 174, 234, 5, 1.5, c.p, 15, .6))
    + F(E(150, 120, 50, 16), c.k) + S('M110 116q40-14 80 0', c.p, 2.2)
    + S('M196 118L222 104L214 92L244 78L236 66L262 52M222 104L240 108M104 118L78 102L86 90L56 80L64 66L38 56M78 102L60 108M150 104L144 82L158 70L150 46', c.s, 4)
    + S('M30 257H270', c.k, 2.6),
  comet:c => sky(16, c.k, 9, 240) + F('M170 178L34 76L208 160Z', c.k) + F('M182 172L64 88L200 164Z', c.s) + S('M150 150L70 92M170 150L92 92', c.p, 1.6)
    + F('M190 196L96 176L198 214Z', c.k)
    + F(C(196, 186, 30), c.k) + S(C(196, 186, 21), c.p, 2.4) + S(C(196, 186, 12), c.p, 1.6) + F(C(196, 186, 4), c.s),
  tower:c => { const xl = y => 150 - 28 * (y - 96) / 160, xr = y => 150 + 28 * (y - 96) / 160;
    let zz = 'M' + f1(xl(112) + 2) + ' 112'; for(let y = 132, s = 1; y <= 252; y += 20, s ^= 1) zz += `L${f1((s ? xr(y) - 2 : xl(y) + 2))} ${y}`;
    const waves = [22, 40, 58].map(r => { const a = 42 * Math.PI / 180; return `M${f1(150 + r * Math.cos(-a))} ${f1(92 + r * Math.sin(-a))}A${r} ${r} 0 0 1 ${f1(150 + r * Math.cos(a))} ${f1(92 + r * Math.sin(a))}M${f1(150 - r * Math.cos(-a))} ${f1(92 + r * Math.sin(-a))}A${r} ${r} 0 0 0 ${f1(150 - r * Math.cos(a))} ${f1(92 + r * Math.sin(a))}`; }).join('');
    return S('M150 112L70 256M150 112L230 256', c.k, 1.4) + F('M150 96L178 256H122Z', c.k) + CL('tw', 'M150 96L178 256H122Z', S(zz, c.p, 1.8))
      + S(waves, c.s, 6) + F(C(150, 92, 8), c.s) + S('M40 257H260', c.k, 2.6); },
  crescent:c => { const moon = 'M188 92A80 80 0 1 0 188 248A64 64 0 1 1 188 92Z';
    return sky(17, c.k, 10, 250) + F(moon, c.k) + CL('cr', moon, [86, 95, 105, 116].map((r, i) => S(C(188, 170, r), c.p, 2.6 - i * .4)).join(''))
      + F('M214 102q0 16 16 16q-16 0-16 16q0-16-16-16q16 0 16-16Z', c.s) + F(C(236, 226, 11), c.s); },
  pumpkin:c => { const L = E(116, 196, 44, 60), Rr = E(184, 196, 44, 60), M = E(150, 196, 46, 64);
    return S('M140 114q-22-10-28 6q-4 14 10 12', c.k, 2.4) + F('M144 134L140 110Q150 104 158 108L156 134Z', c.k)
      + F('M158 120q26-22 52-6q-26 20-52 6Z', c.k) + S('M164 120q20-6 38-6', c.p, 1.4)
      + F(L + Rr, c.s) + F(M, c.s) + CL('pk', [L, Rr], cuts(60, 214, 240, 258, 6, 1.5, c.k, 19, 1, .2)) + S(L + Rr + M, c.k, 3); },
  blackhole:c => `<g transform="rotate(-12 150 170)">${[132, 148].map((rx, i) => S(E(150, 170, rx, rx / 4), c.k, 1.3, ` opacity="${.55 - i * .2}"`)).join('')}`
    + S(E(150, 170, 112, 27), c.s, 11) + F(C(150, 170, 50), c.k) + S(C(150, 170, 43), c.p, 1.4)
    + S('M38 170A112 27 0 0 0 262 170', c.s, 11) + S('M44 174A106 23 0 0 0 256 174', c.k, 1.6) + `</g>` + sky(18, c.k, 8, 100),
  mesa:c => { const mesa = 'M30 256L52 202H160L172 230L186 256Z', cact = `${R(196, 132, 28, 124, 14)}M196 214H182a12 12 0 0 1-12-12V170a10 10 0 0 1 20 0V194h6ZM224 194h10V160a10 10 0 0 1 20 0V196a12 12 0 0 1-12 12H224Z`;
    let ribs = ''; for(let x = 176; x <= 252; x += 7) ribs += `M${x} 128V256`;
    return F(C(108, 196, 48), c.s) + F(mesa, c.k) + CL('ms', mesa, cuts(30, 212, 190, 256, 8, 2, c.p, 23, 1.4)) + F(cact, c.k) + CL('ct', cact, S(ribs, c.p, 1.3)) + S('M20 257H280', c.k, 2.6); }
};

/* Every drawing is brought to the same visual size and centre: [scale, centre x, centre y] of what it draws.
   Measured from each motif's own outline (ground lines, rays and stars left out), so a wide eye and a tall
   hourglass read as the same size on a shelf. */
const NORM = { saucer:[.87, 153, 151], ghost:[.85, 150, 160], foot:[.88, 159, 155], planet:[.97, 150, 170], eye:[1.2, 150, 161],
  portal:[1.1, 150, 168], hourglass:[1.15, 150, 170], volcano:[.96, 150, 159], pyramid:[.94, 145, 156], allseeing:[1, 150, 166],
  bolt:[.85, 150, 151], comet:[1.1, 130, 146], tower:[1.02, 150, 155], crescent:[1.17, 168, 170], pumpkin:[1.1, 150, 183],
  blackhole:[1, 150, 170], mesa:[1, 142, 192] };

/* Each subject: its motif and a few printings [ground, spot] */
const LOOK = {
  encounters:{ m:'saucer', p:[['paper','red'],['ink','red'],['paper','teal']] },
  ghosts:{ m:'ghost', p:[['ink','red'],['ink','teal'],['ink','ochre']] },
  cryptids:{ m:'foot', p:[['paper','ochre'],['paper','red'],['ink','ochre']] },
  space:{ m:'planet', p:[['ink','ochre'],['paper','red'],['ink','rose']] },
  mind:{ m:'eye', p:[['paper','cobalt'],['paper','red'],['ink','teal']] },
  beyond:{ m:'portal', p:[['paper','ochre'],['ink','rose'],['paper','red']] },
  time:{ m:'hourglass', p:[['paper','red'],['ink','ochre'],['paper','teal']] },
  prophecy:{ m:'volcano', p:[['paper','red'],['ink','red'],['paper','ochre']] },
  ancient:{ m:'pyramid', p:[['paper','red'],['paper','ochre'],['ink','red']] },
  secrets:{ m:'allseeing', p:[['paper','red'],['ink','ochre'],['paper','teal']] },
  science:{ m:'bolt', p:[['ink','cobalt'],['paper','cobalt'],['ink','ochre']] },
  sky:{ m:'comet', p:[['ink','red'],['paper','cobalt'],['ink','ochre']] },
  openlines:{ m:'tower', p:[['paper','red'],['ink','red'],['paper','cobalt']] },
  halloween:{ m:'pumpkin', p:[['ink','ochre'],['paper','red'],['ink','red']] },
  darkmatter:{ m:'blackhole', p:[['paper','rose'],['ink','teal'],['paper','red']] },
  desert:{ m:'mesa', p:[['paper','red'],['paper','ochre'],['ink','rose']] },
  night:{ m:'crescent', p:[['ink','ochre'],['paper','cobalt'],['ink','red']] }
};
/* Collections and programmes use their own printings. A show (vary) takes its colour from its guest, so the same
   guest always prints the same way and the next guest along prints differently. */
const printing = (kind, seed, vary) => { const L = LOOK[kind] || LOOK.night; let [g, s] = L.p[seed % L.p.length];
  if(vary){ const grounds = [...new Set(L.p.map(x => x[0]))]; g = grounds[(seed >>> 3) % grounds.length]; s = SPOTS[seed % SPOTS.length]; } return { L, bg:g === 'ink' ? INK : PAPER, c:{ k:g === 'ink' ? PAPER : INK, p:g === 'ink' ? INK : PAPER, s:SPOT[s] } }; };

function posterSVG(kind, seed, layout, vary){
  const { L, bg, c } = printing(kind, seed, vary);
  let sc = 1, dx = 0, dy = -8;
  if(layout === 'hero'){ sc = .74; dx = 62; dy = 58; }          // leaves the top left clear for a title
  if(layout === 'banner'){ sc = .7; dx = 88; dy = 14; }         // leaves the left side clear
  if(layout === 'tile'){ sc = .66; dx = 46; dy = -44; }         // lifts the art clear of the name at the bottom left
  const [ns, nx, ny] = NORM[L.m] || [1, 150, 170];
  const tf = `translate(${150 + dx} ${170 + dy}) scale(${Math.round(sc * ns * 1000) / 1000}) translate(${-nx} ${-ny})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice"><rect width="300" height="300" fill="${bg}"/><g transform="${tf}">${MOTIF[L.m](c)}</g></svg>`;
}
function posterBg(kind, seed, vary){ return printing(kind, seed, vary).bg; }
const shade = (hex, t) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, m = v => Math.round(v * (1 - t)); return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join(''); };

const PROGS = {
  cc:{ name:'Coast to Coast AM', short:'Coast to Coast', look:'night', about:'The nightly flagship, broadcast from Art’s home in Pahrump, Nevada.' },
  dl:{ name:'Dreamland', short:'Dreamland', look:'sky', about:'The weekend companion show Art created, named after Area 51.' },
  gg:{ name:'Ghost to Ghost', short:'Ghost to Ghost', look:'halloween', about:'The Halloween nights: listeners’ own ghost stories, one caller after another.' },
  dm:{ name:'Dark Matter', short:'Dark Matter', look:'darkmatter', about:'Art’s return on Sirius XM in autumn 2013.' },
  md:{ name:'Midnight in the Desert', short:'Midnight in the Desert', look:'desert', about:'His last show, streamed from the desert in 2015.' }
};
const PROG_ORDER = ['cc','dl','gg','dm','md'];
const COLS = [
  { k:'encounters', name:'Close Encounters', blurb:'Saucers, abductions and lights in the sky', rx:/\b(ufos?|flying saucers?|abduct\w*|aliens?|roswell|area 51|greys|grays|contactees?|black triangles?|phoenix lights|men in black|disclosure|extraterrestrials?|close encounters?)\b/ },
  { k:'ghosts', name:'Ghosts & Hauntings', blurb:'Spirits, poltergeists and things in the dark', rx:/\b(ghosts?|haunt\w*|poltergeists?|evp|shadow people|demons?|possession|exorcis\w*|spirits?)\b/ },
  { k:'cryptids', name:'Cryptids', blurb:'Bigfoot, Mothman and the creatures that got away', rx:/\b(bigfoot|sasquatch|yeti|skunk ape|cryptozoolog\w*|chupacabras?|mothman|loch ness|dogman|thunderbirds?|sea monsters?|skinwalkers?)\b/ },
  { k:'space', name:'Mars, the Moon & NASA', blurb:'Faces on Mars, moon anomalies and what NASA saw', rx:/\b(mars|cydonia|the moon|nasa|hoagland|apollo|seti|lunar)\b/ },
  { k:'mind', name:'The Psychic Mind', blurb:'Remote viewing, psychics and the edges of perception', rx:/\b(remote view\w*|psychics?|telepath\w*|astral|lucid dream\w*|out-of-body|out of body|precogni\w*|clairvoyan\w*)\b/ },
  { k:'beyond', name:'Beyond Death', blurb:'Near-death experiences, past lives and the afterlife', rx:/\b(near-death|near death|nde'?s?|afterlife|reincarnation|past li(?:fe|ves)|angels?|heaven)\b/ },
  { k:'time', name:'Time & Other Worlds', blurb:'Time travellers, time slips and parallel worlds', rx:/\b(time travel\w*|time slips?|parallel universes?|philadelphia experiment|montauk|other dimensions?)\b/ },
  { k:'prophecy', name:'Prophecy & Earth Changes', blurb:'Predictions, pole shifts, superstorms and quakes', rx:/\b(prophec\w*|predictions?|nostradamus|earth changes|pole shift|doomsday|apocalypse|end times|y2k|earthquakes?|volcano\w*|superstorm|tsunamis?|ice ages?)\b/ },
  { k:'sky', name:'Comets & Cosmic Threats', blurb:'Hale-Bopp, asteroids and what’s coming', rx:/\b(comets?|asteroids?|hale-bopp|planet x|nibiru|solar flares?|solar activity|sunspots?|meteors?)\b/ },
  { k:'ancient', name:'Ancient Mysteries', blurb:'Pyramids, Atlantis, giants and Mel’s Hole', rx:/\b(pyramids?|sphinx|egypt\w*|atlantis|lemuria|ancient astronauts?|anunnaki|sumer\w*|crystal skulls?|giants|mel'?s hole|hollow earth|stonehenge|maya\w*)\b/ },
  { k:'secrets', name:'Secrets & Conspiracies', blurb:'Mind control, black helicopters and what they won’t tell you', rx:/\b(conspirac\w*|illuminati|new world order|mind control|mk-?ultra|haarp|chemtrails?|jfk|black helicopters?|underground bases?|dulce|mj-12|majestic|secret societ\w*)\b/ },
  { k:'science', name:'Science on the Edge', blurb:'Free energy, Tesla, anti-gravity and stranger science', rx:/\b(free energy|tesla|zero-point|zero point|anti-?gravity|cold fusion|nanotech\w*|cloning|genetic\w*|scalar)\b/ },
  { k:'openlines', name:'Open Lines', blurb:'Nights handed over to the callers', rx:/\b(open lines|wild card|area 51 caller)\b/ }
];
const COL = Object.fromEntries(COLS.map(c => [c.k, c]));

/* ================= Helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
function niceDate(d, long){ if(!d) return 'Date unknown'; const [y, m, dd] = d.split('-').map(Number); if(!m) return String(y); const M = long ? MONTHS[m - 1] : MONTHS[m - 1].slice(0, 3); return dd ? `${dd} ${M} ${y}` : `${M} ${y}`; }
const clock = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const dur = s => { const m = Math.round((s || 0) / 60); if(!m) return ''; const h = Math.floor(m / 60); return h ? `${h} hr${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`; };
const mb = b => b > 1e9 ? (b / 1073741824).toFixed(1) + ' GB' : Math.max(1, Math.round(b / 1048576)) + ' MB';
const plural = (n, w) => `${n.toLocaleString('en-GB')} ${w}${n === 1 ? '' : 's'}`;
function hashStr(s){ let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const dayHash = salt => hashStr(new Date().toDateString() + salt);
let toastT;
function toast(msg, ms = 2600){ const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
const IC = {
  play:'<svg viewBox="0 0 24 24"><path class="f" d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12.2-7.4a1 1 0 0 0 0-1.72L8.5 3.74A1 1 0 0 0 7 4.6z"/></svg>',
  pause:'<svg viewBox="0 0 24 24"><rect class="f" x="5.5" y="4" width="4.6" height="16" rx="1.3"/><rect class="f" x="13.9" y="4" width="4.6" height="16" rx="1.3"/></svg>',
  fwd:'<svg viewBox="0 0 28 28"><path d="M19.6 7.6A9.4 9.4 0 1 0 23.4 15"/><path d="M23.4 3.8v4.6h-4.6"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  gear:'<svg viewBox="0 0 24 24"><g transform="translate(12 12) scale(.8) translate(-12 -12)"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></g></svg>',
  dl:'<svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5l4.5 4.5 4.5-4.5M5 19.75h14"/></svg>',
  done:'<svg viewBox="0 0 24 24"><path d="M5 19.75h14"/><path d="m7.25 10.75 3.5 3.5 6.5-7"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="m12 4 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 17.3 6.8 20l1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  starOn:'<svg viewBox="0 0 24 24"><path class="f" d="m12 4 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 17.3 6.8 20l1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  queue:'<svg viewBox="0 0 24 24"><path d="M3.75 4.25h12.5M3.75 10h12.5M3.75 15.75h7"/><path d="M15.5 12.75v8l6-4z" class="f"/></svg>',
  next:'<svg viewBox="0 0 24 24"><path d="M4 6h11M4 11h11M4 16h6"/><path d="M17 13v7M13.5 16.5h7"/></svg>',
  last:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 11h16M4 16h8"/><path d="M17 15v6M14 18h6"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  grip:'<svg viewBox="0 0 24 24"><path d="M5 9h14M5 15h14"/></svg>',
  check:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7 5.3-5.6"/></svg>',
  info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.1"/></svg>',
  grid:'<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
  trash:'<svg viewBox="0 0 24 24"><path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l.8 13a1.5 1.5 0 0 0 1.5 1.5h6.4a1.5 1.5 0 0 0 1.5-1.5l.8-13"/></svg>',
  mag:'<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  mark:'<svg viewBox="0 0 24 24" class="i"><path d="M7.25 4h9.5a1 1 0 0 1 1 1v15l-5.75-4-5.75 4V5a1 1 0 0 1 1-1z"/></svg>',
  car:'<svg viewBox="0 0 24 24" class="i"><path d="M4.5 17v-4.5l1.9-4.8A2 2 0 0 1 8.3 6.5h7.4a2 2 0 0 1 1.9 1.2l1.9 4.8V17M4.5 17h15M4.5 17v2.5M19.5 17v2.5M4.5 12.5h15"/><circle cx="8" cy="14.75" r="1" class="f"/><circle cx="16" cy="14.75" r="1" class="f"/></svg>',
  share:'<svg viewBox="0 0 24 24" class="i"><path d="M12 4.25v10M8.25 8l3.75-3.75L15.75 8M6.25 11.5v7a1.5 1.5 0 0 0 1.5 1.5h8.5a1.5 1.5 0 0 0 1.5-1.5v-7"/></svg>'
};

/* ================= Your listening ================= */
const KEY = 'ovn2';
const st = Object.assign({ pos:{}, queue:[], stars:{}, history:[], searches:[], marks:[], last:null, hint:true }, (() => { try{ return JSON.parse(localStorage.getItem(KEY) || '{}'); }catch(e){ return {}; } })());
st.prefs = Object.assign({ theme:'dark', back:15, fwd:30, speed:1, carryOn:true, rewind:true, autoDl:true, voice:'off' }, st.prefs || {});
let saveT;
const flush = () => { clearTimeout(saveT); try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){} };
const save = () => { clearTimeout(saveT); saveT = setTimeout(flush, 150); };
const played = id => { const p = st.pos[id]; return !!(p && (p.done || (p.d && p.t >= p.d - 120))); };
const going = id => { const p = st.pos[id]; return !!(p && p.t > 30 && !played(id)); };

/* ================= Shows ================= */
let EPS = [], BY = new Map(), HOSTS = {}, GUESTS = new Map(), BYCOL = {}, BYDATE = new Map();
const enc = p => p.split('/').map(encodeURIComponent).join('/');
const fileUrl = (item, file) => `https://archive.org/download/${encodeURIComponent(item)}/${enc(file)}`;
const streamUrl = (item, file) => HOSTS[item] ? `${HOSTS[item]}/${enc(file)}` : fileUrl(item, file);
const get = id => BY.get(id);
const chrono = l => l.slice().sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || a.id.localeCompare(b.id));
function prepare(cat){
  HOSTS = {}; cat.items.forEach(it => { if(cat.hosts[it]) HOSTS[it] = cat.hosts[it]; });
  EPS = cat.eps.map(o => {
    const item = cat.items[o.i], e = { id:item + '/' + o.f, item, file:o.f, date:o.d || '', year:(o.d || '').slice(0, 4), prog:o.s, title:o.t, who:/^with\s/i.test(o.p || '') ? o.t : (o.h || o.t), what:/^with\s/i.test(o.p || '') ? '' : (o.p || ''),
      length:o.l || 0, size:o.z || 0, no:o.pn || 0, guests:o.g || [], tags:o.tg || [], subjects:o.m || [], alts:(o.a || []).map(([i, f]) => ({ item:cat.items[i], file:f })) };
    e.parts = o.pt ? o.pt.map(([i, f, l]) => ({ item:cat.items[i], file:f, len:l })) : [{ item, file:o.f, len:o.l || 0 }];
    if(e.what.toLowerCase() === e.who.toLowerCase()) e.what = '';
    // collections go by the title and the show notes, not by passing mentions in the transcript
    const meta = [e.title, e.tags.join(' | ')].join(' | ').toLowerCase().replace(/[’‘]/g, "'");
    e.cols = COLS.filter(c => c.k === 'openlines' ? c.rx.test(e.title.toLowerCase()) : c.rx.test(meta)).map(c => c.k);
    const own = COLS.find(c => c.rx.test(e.title.toLowerCase()));
    e.look = e.prog === 'gg' ? 'halloween' : own ? own.k : e.cols[0] || PROGS[e.prog].look;
    if(e.prog === 'gg' && !e.cols.includes('ghosts')) e.cols.push('ghosts');
    if(/open lines/i.test(e.title) && !e.cols.includes('openlines')) e.cols.push('openlines');
    e.seed = hashStr(e.id);
    e.art = hashStr((e.guests[0] || e.who || e.id).toLowerCase());   // a show's colours follow its guest
    e.hay = [e.title, e.who, e.what, e.guests.join(' '), e.tags.join(' '), e.subjects.join(' '), PROGS[e.prog].name, e.date, niceDate(e.date, true)].join(' | ').toLowerCase().replace(/[’‘']/g, '');
    return e;
  });
  EPS = chrono(EPS); BY = new Map(EPS.map(e => [e.id, e]));
  GUESTS = new Map(); EPS.forEach(e => e.guests.forEach(g => { if(!GUESTS.has(g)) GUESTS.set(g, []); GUESTS.get(g).push(e); }));
  BYCOL = {}; COLS.forEach(c => BYCOL[c.k] = EPS.filter(e => e.cols.includes(c.k)));
  BYDATE = new Map(); EPS.forEach(e => { if(e.date.length === 10){ if(!BYDATE.has(e.date)) BYDATE.set(e.date, []); BYDATE.get(e.date).push(e); } });
  st.queue = st.queue.filter(id => BY.has(id));
}
const total = e => e.parts.reduce((a, p) => a + (p.len || 0), 0) || e.length;

/* ================= Posters for shows, collections and programmes ================= */
const poster = (look, seed, cls = '', layout, vary) => `<span class="post ${cls}" aria-hidden="true">${posterSVG(look, seed, layout, vary)}</span>`;
const lum = hex => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const inkOn = bg => lum(bg) > .32 ? '#0A0A14' : '#FFFFFF';   // dark type on light posters, white on dark ones
const colSeed = k => hashStr(k) + 1, progSeed = p => hashStr(p) + 2;
const epPoster = e => poster(e.look, e.art, '', undefined, true);
const emptyArt = kind => `<span class="empty-art" aria-hidden="true">${posterSVG(kind, 1)}</span>`;   // a small print over every empty screen
const colPoster = (k, layout) => poster(k, colSeed(k), '', layout);
const progPoster = (p, layout) => poster(PROGS[p].look, progSeed(p), '', layout);

/* ================= A description for every show, written from the facts we hold ================= */
const listJoin = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const WEEKDAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
// subject labels read naturally mid-sentence: "talk turns to ghosts, Mars and remote viewing"
const PROPER = new Set(['Mars','Roswell','Atlantis','Lemuria','Egypt','Hoagland','Montauk','Bigfoot','Nostradamus','Tesla','Sphinx','Stonehenge','Vatican','Fatima','Jesus','Waco','Dulce','Kecksburg','Rendlesham','Chupacabra','Mothman','Sumer','Anunnaki','Maya','Illuminati','Yeti','Loch Ness','Skunk Ape','Planet X','Hale-Bopp','Phoenix Lights','Area 51','Philadelphia Experiment','New World Order','Men in Black','The Moon','The Bible','Y2K','Dogman','Thunderbird','Apollo','Shroud of Turin','Bermuda Triangle','Oklahoma City','Open Lines','Ghost to Ghost']);
const inline = t => PROPER.has(t) || /[A-Z]{2}|\d/.test(t) ? t.replace(/^The /, 'the ') : t.charAt(0).toLowerCase() + t.slice(1);
const cleanTag = t => !/[’']s\b/.test(t) && t.split(/\s+/).length <= 3 && t.length <= 28;
/* ================= Guests: who they are ================= */
let GINFO = {};   // name -> { d: short description from Wikidata (CC0) }
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
const art = d => /^(eu|uni|one|us)/i.test(d) ? 'a' : /^[aeiou]/i.test(d) ? 'an' : 'a';
/* Wikidata's line, kept to about one line: cut at a full stop, then at the last comma before 64 characters */
const gDesc = g => { let d = GINFO[g] && GINFO[g].d || ''; d = d.split(/(?<![A-Z]|\bU\.S|\bSt|\bDr|\bJr)\.\s(?=[A-Z])/)[0].replace(/\.$/, '');
  if(d.length > 64){ const c = d.lastIndexOf(',', 64); d = c > 20 ? d.slice(0, c) : d.slice(0, 62).replace(/\s\S*$/, ''); } return d; };
function loadGuests(){
  return fetch('guests.json').then(r => r.ok ? r.json() : {}).then(j => { GINFO = j || {};
    EPS.forEach(e => e.guests.forEach(g => { if(gDesc(g)) e.hay += ' | ' + gDesc(g).toLowerCase(); })); }).catch(() => {});
}
function guestFacts(g){
  const list = chrono(GUESTS.get(g) || []), years = list.map(e => e.year).filter(Boolean);
  const subj = new Map(), co = new Map();
  list.forEach(e => {
    [...new Set(e.subjects.concat(e.tags))].forEach(t => { if(e.guests.includes(t) || GUESTS.has(t) || g.split(' ').some(w => w.length > 3 && t.includes(w)) || !cleanTag(t) || /open lines|ghost to ghost|halloween/i.test(t)) return; subj.set(t, (subj.get(t) || 0) + 1); });
    e.guests.forEach(o => { if(o !== g) co.set(o, (co.get(o) || 0) + 1); });
  });
  return { list, first:years[0], last:years[years.length - 1], progs:[...new Set(list.map(e => e.prog))],
    top:[...subj].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t]) => t), co:[...co].sort((a, b) => b[1] - a[1]) };
}
/* one line under a guest's name: what they do, else how often they were on */
function guestLine(g){ const d = gDesc(g), n = (GUESTS.get(g) || []).length; return d ? cap(d) : n > 1 ? `On with Art ${plural(n, 'time')}` : 'On with Art once'; }
const guestRow = g => `<button type="button" class="gi" data-do="guest" data-guest="${esc(g)}"><span>${esc(g)}<small>${esc(guestLine(g))}</small></span><span class="v">${(GUESTS.get(g) || []).length > 1 ? (GUESTS.get(g) || []).length + ' ' : ''}›</span></button>`;

function describe(e){
  const pick = (arr, salt) => arr[(e.seed >>> salt) % arr.length];
  const g = e.guests.slice(0, 3), who = listJoin(g), many = g.length > 1;
  const topic = e.what && !g.some(x => e.what.includes(x)) ? e.what : (e.who !== who && !g.includes(e.who) ? e.who : '');
  const open = /open lines/i.test(e.title);
  let first;
  if(e.prog === 'gg') first = `Halloween on the air: the lines open for listeners’ own ghost stories${g.length ? `, with ${who}` : ''}.`;
  else if(open && !g.length){ const theme = [e.who, e.what].map(x => (x || '').replace(/^open lines\b\s*(?:with|[:–-])?\s*/i, '').trim()).find(Boolean); first = theme ? `Art opens the phone lines${/line$/i.test(theme) ? ' with the ' + theme : /call-?in$/i.test(theme) ? ' for the ' + theme : ': ' + theme}.` : 'Art opens the phone lines and takes calls on whatever comes.'; }
  else if(g.length && topic) first = pick([`${who} join${many ? '' : 's'} Art to talk about ${topic}.`, `Art is joined by ${who}, on ${topic}.`, `${who} ${many ? 'are' : 'is'} Art’s guest${many ? 's' : ''} for a night on ${topic}.`], 2);
  else if(g.length) first = pick([`${who} join${many ? '' : 's'} Art for the night.`, `A night with ${who}.`], 2);
  else if(topic) first = `A night on ${topic}${e.what && e.what !== topic ? ': ' + e.what : ''}.`;
  else first = `A night of ${PROGS[e.prog].name}.`;
  const more = [...new Set(e.subjects.concat(e.tags))].filter(t => !e.guests.includes(t) && !/open lines|ghost to ghost|halloween/i.test(t) && !first.toLowerCase().includes(t.toLowerCase()) && cleanTag(t) && (PROPER.has(t) || t.split(/\s+/).filter(w => /^[A-Z]/.test(w)).length < 2)).slice(0, 4).map(inline);
  const second = more.length ? pick([`Along the way: ${listJoin(more)}.`, `Also on the night: ${listJoin(more)}.`, `Talk turns to ${listJoin(more)}.`], 5) : '';
  let when = '';
  if(e.date.length === 10){ const d = new Date(e.date + 'T12:00:00Z'); when = `Broadcast ${WEEKDAYS[d.getUTCDay()]} ${niceDate(e.date, true)}.`; }
  const who2 = g.slice(0, 2).filter(gDesc).map(x => `${x} is ${art(gDesc(x))} ${gDesc(x)}.`).join(' ');
  return [first, who2, second, when].filter(Boolean).join(' ');
}

/* ================= Search: titles and guests, plus every word said on air ================= */
let IDX = null, IDXP = null; const SHARDS = new Map();
const STOPQ = new Set('the and for with about that this from was were are you your his her they them what when where who how why art bell show night'.split(' '));
const COMPOUND = [[/\bbig\s+foot\b/g, 'bigfoot'], [/\bu\.?\s?f\.?\s?o\.?s\b/g, 'ufos'], [/\bu\.?\s?f\.?\s?o\b\.?/g, 'ufo'], [/\bchupa\s+cabra/g, 'chupacabra'], [/\bmoth\s+man\b/g, 'mothman'], [/\bmk\s*-?\s*ultra\b/g, 'mkultra'], [/\bmj\s*-?\s*12\b/g, 'mj12'], [/\b9\/11\b/g, '911'], [/\bhale\s*-?\s*bopp\b/g, 'halebopp']];
const ALIAS = { sasquatch:['bigfoot'], bigfoot:['sasquatch'], yeti:['bigfoot'], ufo:['saucer'], ufos:['ufo','saucer'], ghost:['haunting','poltergeist'], nde:['near death'] };
function loadIndex(){
  return IDXP || (IDXP = fetch('search/index.json').then(r => r.ok ? r.json() : null).then(j => {
    if(!j) return null;
    // tie each transcript to the recording in the list for that night (closest in length)
    j.eps = j.nights.map(n => { const l = BYDATE.get(n.d); if(!l) return null; if(l.length === 1) return l[0]; return l.slice().sort((a, b) => Math.abs(total(a) - n.len) - Math.abs(total(b) - n.len))[0]; });
    j.common = new Set(j.common); IDX = j; return j;
  }).catch(() => null));
}
function shard(k){
  if(!IDX || !IDX.shards.includes(k)) return Promise.resolve({});
  if(!SHARDS.has(k)) SHARDS.set(k, fetch(`search/${k}.json`).then(r => r.ok ? r.json() : {}).catch(() => ({})));
  return SHARDS.get(k);
}
function terms(q){
  let s = q.toLowerCase().replace(/[’‘]/g, "'");
  for(const [rx, rep] of COMPOUND) s = s.replace(rx, ' ' + rep + ' ');
  s = s.replace(/'/g, '');
  // phrases the index keeps whole ("phoenix lights") become one word, like they were when the index was built
  if(IDX && IDX.phrases) for(const ph of IDX.phrases){ if(s.includes(ph)) s = s.replace(new RegExp('\\b' + ph + '\\b', 'g'), ph.replace(/ /g, '')); }
  const years = [];
  s = s.replace(/(^|\s)((?:19[89]\d|20[01]\d))(?=\s|$)/g, (m, sp, y) => { years.push(y); return ' '; });
  const words = (s.match(/[a-z0-9]+/g) || []).filter(w => !STOPQ.has(w) && (w.length >= 3 || /^\d+$/.test(w)));
  return { words, years };
}
const variants = w => [w, w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, '')].filter((x, i, a) => x.length >= 2 && a.indexOf(x) === i);
async function spoken(word, last){
  const sh = await shard(word.slice(0, 2));
  let keys = variants(word).filter(v => sh[v]);
  if(!keys.length && word.length >= 4) keys = Object.keys(sh).filter(k => k.startsWith(word)).slice(0, 25);   // still typing
  const hits = new Map();
  for(const k of keys){ const f = sh[k]; let i = 0; for(let j = 0; j < f.length; j += 3){ i += f[j]; const o = hits.get(i); if(o){ o.m = Math.min(o.m, f[j + 1]); o.c += f[j + 2]; } else hits.set(i, { m:f[j + 1], c:f[j + 2] }); } }
  return hits;
}
async function search(q){
  await loadIndex();
  const { words, years } = terms(q);
  if(!words.length && !years.length) return { list:[], spoken:false };
  const res = new Map();
  // titles, guests and subjects
  const phraseOf = w => IDX && IDX.phrases ? IDX.phrases.find(ph => ph.replace(/ /g, '') === w) : null;
  const metaWords = words.map(w => [w, phraseOf(w)].filter(Boolean).concat(ALIAS[w] || []));
  for(const e of EPS){
    if(years.length && !years.includes(e.year)) continue;
    if(metaWords.every(g => g.some(w => e.hay.includes(w)))) res.set(e.id, { e, c:0, meta:true });
  }
  // every word said on air
  let usedSpoken = false, ignored = [];
  if(words.length && await loadIndex()){
    const live = words.filter(w => !IDX.common.has(w)); ignored = words.filter(w => IDX.common.has(w));
    if(live.length){
      usedSpoken = true;
      const maps = await Promise.all(live.map(w => spoken(w)));
      // a word's other names count as the same word (sasquatch finds bigfoot nights)
      for(let i = 0; i < live.length; i++) for(const a of (ALIAS[live[i]] || [])){ const extra = await spoken(a); for(const [k, v] of extra){ const o = maps[i].get(k); if(o){ o.c += v.c; o.m = Math.min(o.m, v.m); } else maps[i].set(k, Object.assign({}, v)); } }
      const [first, ...rest] = maps;
      for(const [n, v] of first){
        if(!rest.every(m => m.has(n))) continue;
        const e = IDX.eps[n]; if(!e || (years.length && !years.includes(e.year))) continue;
        const c = Math.min(v.c, ...rest.map(x => x.get(n).c)), m = Math.max(v.m, ...rest.map(x => x.get(n).m));
        const night = IDX.nights[n], timed = !!(night.len && total(e) && Math.abs(night.len - total(e)) / night.len < .04);
        const o = res.get(e.id); res.set(e.id, Object.assign(o || { e }, { c:(o && o.c || 0) + c, m, timed, said:true }));
      }
    }
  }
  return { list:[...res.values()], spoken:usedSpoken, ignored, indexed:!!IDX };
}

/* ================= Rows and cards ================= */
function metaHTML(e, hit){
  const out = [];
  if(hit && hit.said) out.push(`<span class="hit">Said ${plural(hit.c, 'time')}</span>`);
  out.push(`<span>${esc(niceDate(e.date))}</span>`);
  const p = st.pos[e.id];
  if(played(e.id)) out.push('<span>Played</span>');
  else if(going(e.id) && p.d) out.push(`<span class="bar"><i style="width:${Math.min(100, p.t / p.d * 100).toFixed(0)}%"></i></span><span>${dur(p.d - p.t)} left</span>`);
  else if(total(e)) out.push(`<span>${dur(total(e))}</span>`);
  if(kept.has(e.id)) out.push(`<span aria-label="Downloaded">${IC.done}</span>`);
  else if(fetching.has(e.id)) out.push(`<span>${Math.round(fetching.get(e.id) * 100)}%</span>`);
  if(st.stars[e.id]) out.push(`<span aria-label="Starred">${IC.starOn}</span>`);
  return out.join('');
}
function rowHTML(e, hit){
  const on = audio.dataset.id === e.id, live = on && !audio.paused;
  const cls = ['row']; if(played(e.id)) cls.push('done'); if(on) cls.push('now');
  return `<li class="${cls.join(' ')}" data-id="${esc(e.id)}" data-do="show"${hit && hit.said ? ` data-q="1"` : ''}>${epPoster(e)}<div class="rt"><div class="r1">${esc(e.who)}</div><div class="r2">${esc(e.what || PROGS[e.prog].name)}</div><div class="r3">${metaHTML(e, hit)}</div></div><button type="button" class="rp" data-do="quickPlay" data-id="${esc(e.id)}" aria-label="${live ? 'Pause' : 'Play'} ${esc(e.who)}">${live ? IC.pause : IC.play}</button></li>`;
}
function cardHTML(e, wide){
  const p = st.pos[e.id], bar = going(e.id) && p.d ? `<i><i style="width:${Math.min(100, p.t / p.d * 100).toFixed(0)}%"></i></i>` : '';
  return `<button type="button" class="card${wide ? ' wide' : ''}" data-do="show" data-id="${esc(e.id)}"><span class="pg">${epPoster(e)}${bar}</span><b>${esc(e.who)}</b><small>${esc(niceDate(e.date))}</small></button>`;
}
function fillRows(ul, list, hits){
  ul.innerHTML = ''; let n = 0;
  const more = () => { const chunk = list.slice(n, n + 40); n += chunk.length; ul.insertAdjacentHTML('beforeend', chunk.map(x => hits ? rowHTML(x.e, x) : rowHTML(x)).join('')); if(n < list.length) watch(); };
  const s = document.createElement('li'); s.style.height = '1px';
  const io = new IntersectionObserver(en => { if(en.some(x => x.isIntersecting)){ io.disconnect(); s.remove(); more(); } }, { rootMargin:'900px' });
  const watch = () => { ul.appendChild(s); io.observe(s); };
  more();
}
function refresh(){
  for(const r of $$('.row[data-id]')){
    const e = get(r.dataset.id); if(!e) continue;
    const m = r.querySelector('.r3'); if(m && !r.dataset.q) m.innerHTML = metaHTML(e);
    r.classList.toggle('done', played(e.id)); r.classList.toggle('now', audio.dataset.id === e.id);
    const b = r.querySelector('.rp'); if(b){ const live = audio.dataset.id === e.id && !audio.paused; b.innerHTML = live ? IC.pause : IC.play; }
  }
  const top = topPage(); if(top && top.redraw) top.redraw();
  const b = $('#tabbar .badge'); b.hidden = !st.queue.length; b.textContent = st.queue.length;
}

/* ================= Navigation: four tabs, each with its own stack ================= */
const TABS = ['listen','browse','search','library'];
const stacks = { listen:[], browse:[], search:[], library:[] };
let tab = 'listen';
const topPage = (t = tab) => stacks[t][stacks[t].length - 1];
function page({ title = '', back = false, right = '', over = false }){
  const el = document.createElement('section'); el.className = 'page' + (over ? ' over' : '');
  el.innerHTML = `<header class="nav"><span>${back ? `<button type="button" class="back" data-do="back">${IC.back}<span>${esc(back === true ? 'Back' : back)}</span></button>` : ''}</span><span class="nav-t">${esc(title)}</span><span class="nav-r">${right}</span></header><div class="sc"></div>`;
  const sc = el.querySelector('.sc');
  sc.addEventListener('scroll', () => el.classList.toggle('scrolled', sc.scrollTop > (over ? 220 : 40)), { passive:true });
  return { el, sc };
}
function push(p, t = tab){
  const s = stacks[t], prev = s[s.length - 1]; s.push(p); $(`.tab[data-tab="${t}"]`).appendChild(p.el);
  if(prev){ p.el.classList.add('enter'); requestAnimationFrame(() => requestAnimationFrame(() => { p.el.classList.remove('enter'); prev.el.classList.add('under'); })); setTimeout(() => { if(prev.el.classList.contains('under')) prev.el.hidden = true; }, 460); }
}
function pop(t = tab){
  const s = stacks[t]; if(s.length < 2) return;
  const top = s.pop(), prev = s[s.length - 1]; prev.el.hidden = false;
  requestAnimationFrame(() => { prev.el.classList.remove('under'); top.el.classList.add('enter'); });
  setTimeout(() => top.el.remove(), 440); if(prev.live) prev.live(); refresh();
}
function showTab(t){
  if(t === tab){ const s = stacks[t]; if(s.length > 1){ while(s.length > 1) s.pop().el.remove(); s[0].el.hidden = false; s[0].el.classList.remove('under'); } else s[0].sc.scrollTo({ top:0, behavior:'smooth' }); return; }
  tab = t; TABS.forEach(x => { $(`.tab[data-tab="${x}"]`).hidden = x !== t; });
  $$('#tabbar button').forEach(b => { const on = b.dataset.go === t; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
  const top = topPage(); if(top && top.live) top.live(); refresh();
}
const backLabel = () => { const t = topPage(); const s = t && t.el.querySelector('.nav-t').textContent; return s && s.length < 14 ? s : 'Back'; };
(function edgeSwipe(){
  let x0 = 0, y0 = 0, dx = 0, on = false, a, b;
  document.addEventListener('touchstart', ev => { const t = ev.touches[0], s = stacks[tab]; if(t.clientX > 24 || s.length < 2 || $('#player').classList.contains('on') || $('#sheet').classList.contains('on')) return; on = true; x0 = t.clientX; y0 = t.clientY; dx = 0; a = s[s.length - 1].el; b = s[s.length - 2].el; }, { passive:true });
  document.addEventListener('touchmove', ev => { if(!on) return; const t = ev.touches[0]; dx = Math.max(0, t.clientX - x0); if(Math.abs(t.clientY - y0) > 40 && dx < 20){ on = false; return; } b.hidden = false; a.style.transition = b.style.transition = 'none'; a.style.transform = `translateX(${dx}px)`; b.style.transform = `translateX(${-25 + dx / innerWidth * 25}%)`; }, { passive:true });
  document.addEventListener('touchend', () => { if(!on) return; on = false; a.style.transition = b.style.transition = a.style.transform = b.style.transform = ''; if(dx > innerWidth * .3) pop(); else setTimeout(() => { if(b.classList.contains('under')) b.hidden = true; }, 420); });
})();

/* ================= Listen ================= */
function tonight(){
  const now = new Date(), md = String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  const all = EPS.filter(e => e.date.length === 10), exact = all.filter(e => e.date.slice(5) === md);
  if(exact.length) return { exact:true, list:exact };
  const doy = d => +d.slice(5, 7) * 31 + +d.slice(8, 10), t = doy('0000-' + md);
  const best = all.slice().sort((a, b) => Math.abs(doy(a.date) - t) - Math.abs(doy(b.date) - t))[0];
  return { exact:false, list:best ? all.filter(e => e.date.slice(5) === best.date.slice(5)) : [] };
}
const daily = (list, n, salt) => { const h = dayHash(salt); const out = list.slice(); for(let i = out.length - 1; i > 0; i--){ const j = ((h ^ Math.imul(i, 2654435761)) >>> 0) % (i + 1); [out[i], out[j]] = [out[j], out[i]]; } return out.slice(0, n); };
/* Tune in: Art's night runs 10pm to 3am on your clock. Tune in during those hours and you land in a show from this
   date at the point it would have reached; any other time it starts tonight's show from the top. */
function liveNow(){
  const now = new Date(), h = now.getHours(), on = h >= 22 || h < 3;
  const day = new Date(now); if(h < 3) day.setDate(day.getDate() - 1);
  const t = on ? ((h >= 22 ? h - 22 : h + 2) * 3600 + now.getMinutes() * 60 + now.getSeconds()) : 0;
  const md = `${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
  const pool = EPS.filter(e => e.prog === 'cc' && e.date.length === 10 && total(e) >= 2 * 3600);
  const doy = d => +d.slice(5, 7) * 31 + +d.slice(8, 10), tgt = doy('2000-' + md), dist = e => { const x = Math.abs(doy(e.date) - tgt); return Math.min(x, 403 - x); };
  const best = Math.min(...pool.map(dist)), cands = pool.filter(e => dist(e) === best);
  const e = cands[hashStr(day.toDateString() + 'live') % cands.length];
  return e ? { e, t:Math.min(t, Math.max(0, total(e) - 600)), on } : null;
}
function tuneHTML(){
  const L = liveNow(); if(!L) return '';
  const { e, t, on } = L;
  return `<button type="button" class="tune" data-do="tune">${epPoster(e)}<span class="tx"><small>${on ? '<i class="lamp">On air</i>Tune in' : 'Art’s on from 10pm. Start tonight’s show'}</small><b>${esc(e.who)}</b><span>${esc(niceDate(e.date))}${on ? `, ${dur(t) || 'just started'} in` : ''}</span></span><span class="go" aria-hidden="true">${IC.play}</span></button>`;
}
function buildListen(){
  const p = page({ title:'Listen' });
  p.live = () => renderListen(p);
  return p;
}
function renderListen(p){
  if(!EPS.length){ p.sc.innerHTML = `<div class="big-t"><h1>Listen</h1></div><div class="skel" style="height:360px"></div><div class="skel"></div>`; return; }
  const keep = p.sc.scrollTop;
  const heroes = daily(COLS.filter(c => BYCOL[c.k].length >= 8), 3, 'hero');
  const shelves = daily(COLS.filter(c => BYCOL[c.k].length >= 8 && !heroes.includes(c)), 3, 'shelf');
  const tn = tonight(), cont = Object.keys(st.pos).filter(id => going(id) && BY.has(id)).map(get).sort((a, b) => (st.pos[b.id].at || 0) - (st.pos[a.id].at || 0)).slice(0, 10);
  const q = st.queue.map(get).filter(Boolean);
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent), home = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const now = new Date();
  p.sc.innerHTML = `<div class="big-t"><h1>Listen</h1><button type="button" class="round" data-do="settings" aria-label="Settings">${IC.gear}</button></div>
    ${tuneHTML()}
    ${now.getMonth() === 11 && yearStats(now.getFullYear()).secs > 600 ? `<button type="button" class="tune recap-card" data-do="recap" data-y="${now.getFullYear()}">${emptyArt('night')}<span class="tx"><small>Your year</small><b>${now.getFullYear()} with Art</b><span>Hours, nights and your most-heard guest</span></span><span class="v">›</span></button>` : ''}
    ${ios && !home && st.hint ? `<div class="hint"><div><b>Add it to your Home Screen</b>Tap ${IC.share} Share in Safari, then Add to Home Screen. It opens full screen and plays with the phone locked.</div><button type="button" class="x" data-do="hideHint" aria-label="Hide">${IC.x}</button></div>` : ''}
    <div class="heroes" id="heroes">${heroes.map(c => `<button type="button" class="hero" data-do="col" data-col="${c.k}" style="--ink:${inkOn(posterBg(c.k, colSeed(c.k)))}">${colPoster(c.k, 'hero')}<span class="tx"><small>Collection</small><b>${esc(c.name)}</b><span>${esc(c.blurb)}</span></span><span class="foot"><span>${plural(BYCOL[c.k].length, 'night')}</span><span class="go" aria-hidden="true">${IC.play}</span></span></button>`).join('')}</div>
    <div class="dots" aria-hidden="true">${heroes.map((c, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    ${startShelf()}
    ${cont.length ? `<div class="sec"><div class="sec-h"><h2>Pick up where you left off</h2></div><div class="shelf">${cont.map(e => cardHTML(e)).join('')}</div></div>` : ''}
    ${q.length ? `<div class="sec"><div class="sec-h"><h2>Up Next</h2><button type="button" data-do="tab" data-tab="library">See all</button></div><div class="shelf">${q.slice(0, 10).map(e => cardHTML(e)).join('')}</div></div>` : ''}
    ${tn.list.length ? `<div class="sec"><div class="sec-h"><h2>${tn.exact ? 'On this night' : 'Nearest night'}</h2><button type="button" data-do="list" data-list="tonight">See all</button></div><p class="sec-p">${tn.exact ? `${now.getDate()} ${MONTHS[now.getMonth()]}, in ${plural(tn.list.length, 'year')} of Art on air` : `Nothing from ${now.getDate()} ${MONTHS[now.getMonth()]}, so here’s ${niceDate(tn.list[0].date, true).replace(/ \d{4}$/, '')}`}</p><div class="shelf">${tn.list.map(e => cardHTML(e)).join('')}</div></div>` : ''}
    ${shelves.map(c => `<div class="sec"><div class="sec-h"><h2>${esc(c.name)}</h2><button type="button" data-do="col" data-col="${c.k}">See all</button></div><div class="shelf">${chrono(daily(BYCOL[c.k], 12, c.k)).map(e => cardHTML(e)).join('')}</div></div>`).join('')}
    <div class="sec"><div class="sec-h"><h2>Programmes</h2></div><div class="shelf">${PROG_ORDER.map(c => `<button type="button" class="pcard" data-do="prog" data-prog="${c}" style="--ink:${inkOn(posterBg(PROGS[c].look, progSeed(c)))}">${progPoster(c, 'banner')}<span class="tx"><b>${esc(PROGS[c].name)}</b><small>${plural(EPS.filter(e => e.prog === c).length, 'night')}</small></span></button>`).join('')}</div></div>`;
  p.sc.scrollTop = keep;
  const hs = $('#heroes', p.sc), dots = $$('.dots i', p.sc);
  hs.addEventListener('scroll', () => { const i = Math.round(hs.scrollLeft / (hs.firstElementChild.offsetWidth + 12)); dots.forEach((d, j) => d.classList.toggle('on', i === j)); }, { passive:true });
}
const progTiles = () => PROG_ORDER.map(c => `<button type="button" class="tile" data-do="prog" data-prog="${c}" style="--ink:${inkOn(posterBg(PROGS[c].look, progSeed(c)))}">${progPoster(c, 'tile')}<span class="tx"><b>${esc(PROGS[c].name)}</b><small>${plural(EPS.filter(e => e.prog === c).length, 'night')}</small></span></button>`).join('');

/* ================= Browse ================= */
function buildBrowse(){
  const p = page({ title:'Browse' }); let mode = 'cols';
  p.render = () => {
    const first = EPS.find(e => e.year), last = EPS.slice().reverse().find(e => e.year);
    p.sc.innerHTML = `<div class="big-t"><h1>Browse</h1></div><p class="sub-t">${plural(EPS.length, 'show')}${first ? `, ${first.year} to ${last.year}` : ''}</p>
      <div class="seg" role="tablist">${[['cols','Collections'],['progs','Shows'],['years','Years'],['guests','Guests']].map(([k, l]) => `<button type="button" role="tab" data-mode="${k}" class="${mode === k ? 'on' : ''}" aria-selected="${mode === k}">${l}</button>`).join('')}</div><div id="bw"></div>`;
    const box = $('#bw', p.sc);
    if(mode === 'cols') box.innerHTML = `<div class="grid">${COLS.map(c => `<button type="button" class="tile" data-do="col" data-col="${c.k}" style="--ink:${inkOn(posterBg(c.k, colSeed(c.k)))}">${colPoster(c.k, 'tile')}<span class="tx"><b>${esc(c.name)}</b><small>${plural(BYCOL[c.k].length, 'night')}</small></span></button>`).join('')}</div>`;
    if(mode === 'progs') box.innerHTML = `<div class="grid progs">${progTiles()}</div>`;
    if(mode === 'years'){ const c = {}; EPS.forEach(e => { if(e.year) c[e.year] = (c[e.year] || 0) + 1; }); box.innerHTML = `<div class="years">${Object.keys(c).sort().map(y => `<button type="button" class="yr" data-do="year" data-year="${y}"><b>${y}</b><small>${plural(c[y], 'night')}</small></button>`).join('')}</div>`; }
    if(mode === 'guests') guestList(box);
  };
  p.sc.addEventListener('click', ev => { const b = ev.target.closest('[data-mode]'); if(b && b.closest('.seg')){ mode = b.dataset.mode; p.render(); } });
  p.live = () => { if(!p.sc.firstChild) p.render(); };
  return p;
}
function guestList(box){
  const last = g => { const w = g.replace(/,?\s+(jr|sr|ii|iii)\.?$/i, '').split(' '); return (w[w.length - 1] + ' ' + g).toLowerCase(); };
  const all = [...GUESTS.keys()].filter(g => GUESTS.get(g).length > 1 || GUESTS.get(g).some(e => e.tags.includes(g))).sort((a, b) => last(a).localeCompare(last(b)));
  box.innerHTML = `<div class="sbar">${IC.mag}<input type="search" placeholder="Find a guest" aria-label="Find a guest" autocomplete="off" autocorrect="off"></div><div class="group" id="gl"></div>`;
  const draw = q => { q = q.trim().toLowerCase(); const l = all.filter(g => !q || g.toLowerCase().includes(q)).slice(0, 400);
    $('#gl', box).innerHTML = l.length ? l.map(guestRow).join('') : `<div class="empty">${emptyArt('ghosts')}<b>No guest by that name</b>Try part of a surname.</div>`; };
  $('input', box).addEventListener('input', ev => draw(ev.target.value)); draw('');
}

/* Lists: a collection, a programme, a year, a guest */
function listPage({ title, head, list, chips }){
  const p = page({ title, back:backLabel(), over:!!head.over });
  if(head.ink) p.el.style.setProperty('--navink', head.ink);
  let f = '';
  p.render = () => {
    const shown = f && chips ? list.filter(e => chips.match(e, f)) : list;
    p.sc.innerHTML = head.html + (chips ? `<div class="chips" style="margin-top:16px">${chips.html(f)}</div>` : '') +
      `<div class="listbar"><span>${plural(shown.length, 'show')}, oldest first</span>${shown.length ? `<button type="button" class="pill" data-do="playAll">${IC.play}Play in order</button>` : ''}</div><ul class="rows"></ul>`;
    fillRows($('.rows', p.sc), shown); p.current = shown;
  };
  p.sc.addEventListener('click', ev => { const c = ev.target.closest('[data-chip]'); if(c){ f = c.dataset.chip === f ? '' : c.dataset.chip; const y = p.sc.scrollTop; p.render(); p.sc.scrollTop = y; } });
  p.render(); push(p);
}
const yearChips = list => { const ys = [...new Set(list.map(e => e.year).filter(Boolean))]; return ys.length > 1 ? { html:f => ys.map(y => `<button type="button" class="chip${f === y ? ' on' : ''}" data-chip="${y}">${y}</button>`).join(''), match:(e, y) => e.year === y } : null; };
const span = list => { const y = list.map(e => e.year).filter(Boolean).sort(); return y.length ? (y[0] === y[y.length - 1] ? y[0] : `${y[0]} to ${y[y.length - 1]}`) : ''; };
function openCol(k){ const c = COL[k], list = BYCOL[k]; listPage({ title:c.name, list, chips:yearChips(list), head:{ over:true, ink:inkOn(posterBg(k, colSeed(k))), html:`<div class="col-art" style="--ink:${inkOn(posterBg(k, colSeed(k)))}">${colPoster(k, 'banner')}<div class="tx"><small>Collection</small><h1>${esc(c.name)}</h1><p>${esc(c.blurb)}. ${plural(list.length, 'night')}, ${span(list)}.</p></div></div>` } }); }
function openProg(code){ const P = PROGS[code], list = EPS.filter(e => e.prog === code); listPage({ title:P.name, list, chips:yearChips(list), head:{ over:true, ink:inkOn(posterBg(P.look, progSeed(code))), html:`<div class="col-art" style="--ink:${inkOn(posterBg(P.look, progSeed(code)))}">${progPoster(code, 'banner')}<div class="tx"><small>Programme</small><h1>${esc(P.name)}</h1><p>${esc(P.about)} ${plural(list.length, 'night')}, ${span(list)}.</p></div></div>` } }); }
function openYear(y){ const list = EPS.filter(e => e.year === y), ps = PROG_ORDER.filter(c => list.some(e => e.prog === c));
  listPage({ title:y, list, head:{ html:`<div class="big-t"><h1>${y}</h1></div>` }, chips:ps.length > 1 ? { html:f => ps.map(c => `<button type="button" class="chip${f === c ? ' on' : ''}" data-chip="${c}">${esc(PROGS[c].short)}</button>`).join(''), match:(e, c) => e.prog === c } : null }); }
function openGuest(g){
  const F = guestFacts(g), n = F.list.length, d = gDesc(g);
  const when = F.first ? (F.first === F.last ? ` in ${F.first}` : `, ${F.first} to ${F.last}`) : '';
  const on = F.progs.length > 1 ? `, across ${listJoin(F.progs.map(p => PROGS[p].name))}` : F.progs[0] ? ` on ${PROGS[F.progs[0]].name}` : '';
  const line = `On with Art ${n === 1 ? 'once' : plural(n, 'time')}${when}${on}.` + (F.top.length ? ` Talk tends to turn to ${listJoin(F.top.map(inline))}.` : '');
  const head = `<div class="show-head guest-head"><small>Guest</small><h1>${esc(g)}</h1>${d ? `<p class="what">${esc(cap(d))}</p>` : ''}<p class="desc">${esc(line)}</p></div>
    <div class="facts"><div><small>Nights</small><b>${n}</b></div><div><small>First</small><b>${esc(F.first || '?')}</b></div><div><small>Last</small><b>${esc(F.last || '?')}</b></div></div>
    ${F.co.length ? `<div class="sec"><div class="sec-h"><h2>On the same nights</h2></div><div class="chips">${F.co.slice(0, 16).map(([o, k]) => `<button type="button" class="chip" data-do="guest" data-guest="${esc(o)}">${esc(o)}${k > 1 ? ` <span class="n">${k}</span>` : ''}</button>`).join('')}</div></div>` : ''}
    ${d ? `<p class="file" style="margin-top:14px">Description from Wikidata.</p>` : ''}`;
  listPage({ title:g, list:F.list, chips:yearChips(F.list), head:{ html:head } });
}
function openTonight(){ const tn = tonight(); listPage({ title:'On this night', list:tn.list, head:{ html:`<div class="big-t"><h1>On this night</h1></div><p class="sub-t">${esc(niceDate(tn.list[0].date, true).replace(/ \d{4}$/, ''))}, across the years</p>` } }); }

/* ================= One show ================= */
function openShow(e, found, at){
  let fq = '', fres = '';
  const p = page({ title:e.who, back:backLabel(), over:true });
  p.el.style.setProperty('--navink', inkOn(posterBg(e.look, e.art, true)));
  p.live = p.redraw = () => draw();
  const draw = () => {
    const cur = audio.dataset.id === e.id, live = cur && !audio.paused, pos = st.pos[e.id];
    const label = live ? 'Pause' : cur ? 'Resume' : going(e.id) ? `Resume, ${dur(pos.d - pos.t)} left` : played(e.id) ? 'Play again' : 'Play';
    const subj = [...new Set(e.subjects.concat(e.tags.filter(t => !e.guests.includes(t) && cleanTag(t))))].slice(0, 14);
    const more = e.cols[0] ? BYCOL[e.cols[0]].filter(x => x.id !== e.id) : [];
    const y = p.sc.scrollTop;
    const bg = posterBg(e.look, e.art, true);
    p.sc.innerHTML = `<div class="show-top" style="--c:${bg}">${epPoster(e)}</div>
      <div class="show-head"><small>${esc(PROGS[e.prog].name)}, ${esc(niceDate(e.date))}</small><h1>${esc(e.who)}</h1>${e.what ? `<p class="what">${esc(e.what)}</p>` : ''}<p class="desc">${esc(describe(e))}</p></div>
      ${startOf(e) ? `<div class="found famous"><div><b>One of the famous nights</b><small>${esc(startOf(e).b)}</small></div></div>` : ''}
      ${at ? `<div class="found"><div><b>Shared from ${clock(at)}</b><small>Someone sent you this moment</small></div><button type="button" data-do="jump" data-id="${esc(e.id)}" data-t="${at + 10}">Play from there</button></div>` : ''}
      <div class="acts">
        <button type="button" class="play-btn" data-do="play" data-id="${esc(e.id)}">${live ? IC.pause : IC.play}${esc(label)}</button>
        <button type="button" class="act${st.queue.includes(e.id) ? ' on' : ''}" data-do="queueMenu" data-id="${esc(e.id)}" aria-label="Up Next">${IC.queue}</button>
        <button type="button" class="act${kept.has(e.id) ? ' on' : ''}" data-do="dl" data-id="${esc(e.id)}" aria-label="${kept.has(e.id) ? 'Downloaded' : 'Download'}">${fetching.has(e.id) ? `<span class="pc">${Math.round(fetching.get(e.id) * 100)}%</span>` : kept.has(e.id) ? IC.done : IC.dl}</button>
        <button type="button" class="act${st.stars[e.id] ? ' on' : ''}" data-do="star" data-id="${esc(e.id)}" aria-label="${st.stars[e.id] ? 'Starred' : 'Star'}">${st.stars[e.id] ? IC.starOn : IC.star}</button>
        <button type="button" class="act" data-do="share" data-id="${esc(e.id)}" aria-label="Share">${IC.share}</button>
      </div>
      <div class="facts"><div><small>Aired</small><b>${esc(niceDate(e.date))}</b></div><div><small>Length</small><b>${esc(dur(total(e)) || 'Unknown')}</b></div><div><small>${e.no ? 'Show' : 'Year'}</small><b>${e.no ? 'No. ' + e.no.toLocaleString('en-GB') : esc(e.year || '?')}</b></div></div>
      ${found && found.said ? `<div class="found"><div><b>“${esc(found.q)}” comes up ${plural(found.c, 'time')}</b><small>${found.timed ? 'First around ' + clock(found.m * 60) : 'In a different recording of this night, so no time to jump to'}</small></div>${found.timed ? `<button type="button" data-do="jump" data-id="${esc(e.id)}" data-t="${found.m * 60}">Jump there</button>` : ''}</div>` : ''}
      ${e.guests.length ? `<div class="sec"><div class="sec-h"><h2>${e.guests.length > 1 ? 'Guests' : 'Guest'}</h2></div><div class="group">${e.guests.map(guestRow).join('')}</div></div>` : ''}
      ${subj.length ? `<div class="sec"><div class="sec-h"><h2>Comes up</h2></div><div class="chips wrap">${subj.map(s => `<button type="button" class="chip" data-do="find" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : ''}
      ${st.marks.some(m => m.id === e.id) ? `<div class="sec"><div class="sec-h"><h2>Your moments</h2></div><div class="moments">${st.marks.filter(m => m.id === e.id).sort((a, b) => a.t - b.t).map(m => `<button type="button" class="mo" data-do="jump" data-id="${esc(e.id)}" data-t="${m.t + 10}"><span>${clock(m.t)}</span>${esc(m.note || 'Saved moment')}</button>`).join('')}</div></div>` : ''}
      <div class="sec"><div class="sec-h"><h2>Find in this show</h2></div><form class="fis sbar" role="search">${IC.mag}<input type="search" enterkeyhint="search" autocomplete="off" value="${esc(fq)}" placeholder="A word or name, like Roswell" aria-label="Find a word in this show"></form><div class="fis-r">${fres}</div></div>
      <div class="sec mo-box" hidden><div class="sec-h"><h2>Jump to</h2></div><div class="moments"></div></div>
      <div class="sec"><div class="group"><button type="button" class="gi" data-do="played" data-id="${esc(e.id)}"><span>${played(e.id) ? 'Mark as not played' : 'Mark as played'}</span>${IC.check}</button><button type="button" class="gi" data-do="prog" data-prog="${e.prog}"><span>More ${esc(PROGS[e.prog].name)}</span><span class="v">›</span></button>${e.year ? `<button type="button" class="gi" data-do="year" data-year="${e.year}"><span>More from ${e.year}</span><span class="v">›</span></button>` : ''}</div></div>
      ${e.cols.length ? `<div class="sec"><div class="sec-h"><h2>In collections</h2></div><div class="chips wrap">${e.cols.map(k => `<button type="button" class="chip" data-do="col" data-col="${k}"><i style="background:${posterBg(k, colSeed(k))}"></i>${esc(COL[k].name)}</button>`).join('')}</div></div>` : ''}
      ${e.guests[0] && (GUESTS.get(e.guests[0]) || []).length > 1 ? `<div class="sec"><div class="sec-h"><h2>More with ${esc(e.guests[0])}</h2><button type="button" data-do="guest" data-guest="${esc(e.guests[0])}">See all</button></div><div class="shelf">${chrono(GUESTS.get(e.guests[0]).filter(x => x.id !== e.id)).slice(0, 12).map(x => cardHTML(x)).join('')}</div></div>` : ''}
      ${more.length ? `<div class="sec"><div class="sec-h"><h2>More ${esc(COL[e.cols[0]].name)}</h2><button type="button" data-do="col" data-col="${e.cols[0]}">See all</button></div><div class="shelf">${daily(more, 10, e.id).map(x => cardHTML(x)).join('')}</div></div>` : ''}
      <p class="file">${e.parts.length > 1 ? `Joined from ${e.parts.length} parts. ` : ''}${esc(e.title)}. From the Internet Archive.</p>`;
    p.sc.scrollTop = y;
    loadMoments().then(() => { const m = momentsFor(e); if(!m || !p.el.isConnected) return; const box = $('.mo-box', p.sc); box.hidden = false;
      $('.moments', box).innerHTML = Object.entries(m).flatMap(([k, ts]) => ts.slice(0, 2).map(t => [t, k])).sort((a, b) => a[0] - b[0]).slice(0, 14).map(([t, k]) => `<button type="button" class="mo" data-do="jump" data-id="${esc(e.id)}" data-t="${t}"><span>${clock(t)}</span>${esc(k)}</button>`).join(''); });
  };
  p.sc.addEventListener('submit', async ev => { const f = ev.target.closest('.fis'); if(!f) return; ev.preventDefault();
    const inp = $('input', f); inp.blur(); fq = inp.value; $('.fis-r', p.sc).innerHTML = '<p class="sub-t fis-p">Looking…</p>'; fres = await findIn(e, fq); const r = $('.fis-r', p.sc); if(r) r.innerHTML = fres; });
  draw(); push(p);
}

/* ================= Start here: the nights people still talk about ================= */
// Each date was checked against this archive and against published accounts of the night.
const START = [
  ['1997-09-11', 'cc', 'The Area 51 caller', 'Open lines with a phone line kept for Area 51 workers. A frantic caller, then the satellite feed drops.'],
  ['1997-02-24', 'cc', 'Mel’s Hole', 'Mel Waters calls back about the bottomless pit on his land in Washington.'],
  ['1996-11-14', 'cc', 'The Hale-Bopp companion', 'Courtney Brown on the object said to be trailing the comet.'],
  ['1996-10-18', 'cc', 'Father Malachi Martin', 'The exorcist on possession. The first of his many nights in this archive.'],
  ['1995-04-18', 'cc', 'Mad Man Marcum', 'A man who says he is building a time machine.'],
  ['1992-12-12', 'cc', 'John Lear and Bob Lazar', 'Area 51 and the S-4 story, back in 1992.'],
  ['1997-09-26', 'cc', 'Bob Lazar on flying saucers', 'Lazar and Gene Huff on the craft he says he worked on.'],
  ['1997-10-30', 'gg', 'Ghost to Ghost 1997', 'Halloween, with the lines open for listeners’ own ghost stories.'],
  ['1998-07-29', 'cc', 'The Time Traveler line', 'Open lines, with one line kept for time travellers.'],
  ['2000-04-26', 'cc', 'Art’s first farewell', 'Michio Kaku on the first of Art’s farewell nights in April 2000.'],
  ['2002-12-31', 'cc', 'Art’s farewell show', 'His last night as weeknight host, with predictions for the year ahead.']
];
const startList = () => START.map(([d, p, t, b]) => { const e = (BYDATE.get(d) || []).find(x => x.prog === p); return e && { e, t, b }; }).filter(Boolean);
const startOf = e => startList().find(x => x.e === e);
function startShelf(){
  const S = startList(); if(!S.length) return '';
  return `<div class="sec"><div class="sec-h"><h2>Start here</h2><button type="button" data-do="start">See all</button></div><p class="sec-p">The nights people still talk about</p><div class="shelf">${S.map(x => `<button type="button" class="card" data-do="show" data-id="${esc(x.e.id)}"><span class="pg">${epPoster(x.e)}</span><b class="two">${esc(x.e.title)}</b><small>${esc(niceDate(x.e.date))}</small></button>`).join('')}</div></div>`;
}
function openStart(){
  const p = page({ title:'Start here', back:backLabel() });
  p.live = p.redraw = () => { const y = p.sc.scrollTop; p.sc.innerHTML = `<div class="big-t"><h1>Start here</h1></div><p class="sec-p" style="margin-top:0">The nights people still talk about, oldest first. A good way in if you’re new to Art, and a good way back if you’re not.</p>
    <ul class="rows start-rows">${chrono(startList().map(x => x.e)).map(e => { const x = startOf(e); return `<li class="row${played(e.id) ? ' done' : ''}" data-do="show" data-id="${esc(e.id)}">${epPoster(e)}<div class="rt"><div class="r1">${esc(e.title)}</div><div class="r2 wrap">${esc(x.b)}</div><div class="r3">${metaHTML(e)}</div></div></li>`; }).join('')}</ul>`; p.sc.scrollTop = y; };
  p.live(); push(p);
}

/* ================= Find in this show ================= */
// The transcript index keeps where each word is first said in a night and how often, so that's what it can show.
async function findIn(e, q){
  q = q.trim(); if(!q) return '';
  await Promise.all([loadIndex(), loadMoments()]);
  const ql = q.toLowerCase(), out = [];
  const n = IDX ? IDX.eps.indexOf(e) : -1;
  if(n >= 0){
    const night = IDX.nights[n], timed = !!(night.len && total(e) && Math.abs(night.len - total(e)) / night.len < .04);
    const { words } = terms(q);
    for(const w of words){
      const show = words.length === 1 ? q : w;
      if(IDX.common.has(w)){ out.push(`<p class="sub-t fis-p">“${esc(show)}” is said so often it isn’t indexed.</p>`); continue; }
      let h = null; for(const k of [w].concat(ALIAS[w] || [])){ const x = (await spoken(k)).get(n); if(x) h = h ? { m:Math.min(h.m, x.m), c:h.c + x.c } : Object.assign({}, x); }
      out.push(h ? `<div class="found"><div><b>“${esc(show)}” comes up ${plural(h.c, 'time')}</b><small>${timed ? 'First around ' + clock(h.m * 60) : 'Timed in a different recording of this night'}</small></div>${timed ? `<button type="button" data-do="jump" data-id="${esc(e.id)}" data-t="${h.m * 60}">Jump there</button>` : ''}</div>`
        : `<p class="sub-t fis-p">“${esc(show)}” isn’t in this night’s transcript.</p>`);
    }
  } else out.push(`<p class="sub-t fis-p">There’s no transcript for this night, so only the topics below can be searched.</p>`);
  const m = momentsFor(e), mo = m ? Object.entries(m).filter(([k]) => k.toLowerCase().includes(ql)).flatMap(([k, ts]) => ts.map(t => [t, k])).sort((a, b) => a[0] - b[0]) : [];
  if(mo.length) out.push(`<div class="moments" style="margin-top:12px">${mo.slice(0, 12).map(([t, k]) => `<button type="button" class="mo" data-do="jump" data-id="${esc(e.id)}" data-t="${t}"><span>${clock(t)}</span>${esc(k)}</button>`).join('')}</div>`);
  return out.join('');
}

/* ================= Saved moments and sharing ================= */
function sheetHTML(html, onClick){
  $('.sh-body', sheet).innerHTML = html;
  scrim.hidden = false; sheet.setAttribute('aria-hidden', 'false'); requestAnimationFrame(() => { scrim.classList.add('on'); sheet.classList.add('on'); });
  sheet.onclick = onClick;
}
function markNow(){
  if(!T.e) return; const e = T.e, t = Math.floor(gNow());
  sheetHTML(`<div class="sh-t">Save this moment</div><p class="sh-p">${esc(e.who)}, at ${clock(t)}</p>
    <textarea class="mk-note" rows="3" maxlength="200" placeholder="What’s happening? This is optional." aria-label="Note"></textarea>
    <div class="sh-row"><button type="button" class="pill ghost" data-mk="share">${IC.share}Share</button><button type="button" class="pill" data-mk="save">Save moment</button></div>`, ev => {
    const b = ev.target.closest('[data-mk]'); if(!b) return;
    const note = $('.mk-note', sheet).value.trim();
    if(b.dataset.mk === 'share'){ shareLink(e, t); return; }
    st.marks.unshift({ id:e.id, t, note, at:Date.now() }); save(); closeSheet(); refresh(); toast('Saved. It’s in Library, under Starred.');
  });
}
async function shareLink(e, t){
  const url = `${location.origin}${location.pathname}#s=${encodeURIComponent(e.id)}${t ? '&t=' + Math.floor(t) : ''}`;
  const title = e.what ? `${e.who}: ${e.what}` : e.who, text = `Art Bell, ${PROGS[e.prog].name}, ${niceDate(e.date)}${t ? `, from ${clock(t)}` : ''}`;
  try{ if(navigator.share){ await navigator.share({ title, text, url }); return; } }catch(x){ if(x && x.name === 'AbortError') return; }
  try{ await navigator.clipboard.writeText(url); toast('Link copied'); }catch(x){ toast(url, 6000); }
}
function marksHTML(){
  const l = st.marks.map((m, i) => [m, i, get(m.id)]).filter(x => x[2]); if(!l.length) return '';
  return `<div class="sec-h" style="margin-top:4px"><h2>Saved moments</h2></div><ul class="rows">${l.map(([m, i, e]) => `<li class="row mkrow" data-do="jump" data-id="${esc(e.id)}" data-t="${m.t}">${epPoster(e)}<div class="rt"><div class="r1">${esc(m.note || e.who)}</div><div class="r2">${esc(m.note ? e.who : (e.what || PROGS[e.prog].name))}</div><div class="r3"><span>${clock(m.t)}</span><span>${esc(niceDate(e.date))}</span></div></div><span class="qbs"><button type="button" class="qb" data-do="shareMark" data-i="${i}" aria-label="Share this moment">${IC.share}</button><button type="button" class="qb" data-do="unmark" data-i="${i}" aria-label="Delete this moment">${IC.x}</button></span></li>`).join('')}</ul>`;
}
function openFromLink(){
  const h = new URLSearchParams(location.hash.slice(1)), id = h.get('s'); if(!id) return;
  history.replaceState(null, '', location.pathname + location.search);
  const e = get(id); if(!e){ toast('That show isn’t in the list any more'); return; }
  showTab('listen'); openShow(e, null, Math.max(0, +h.get('t') || 0));
}
addEventListener('hashchange', () => { if(EPS.length) openFromLink(); });

/* ================= Up Next downloads itself ================= */
let autoBusy = false;
async function autoFetch(){
  if(autoBusy || !st.prefs.autoDl || !navigator.onLine || !EPS.length) return; autoBusy = true;
  try{ for(const id of st.queue.slice(0, 3)){ const e = get(id); if(e && !kept.has(id) && !fetching.has(id)) await download(e, true); } }finally{ autoBusy = false; }
}
setInterval(autoFetch, 60000);

/* ================= Car screen: big buttons, screen kept on ================= */
let wake = null;
function carHTML(){
  return `<section id="car" hidden aria-label="Car screen"><div class="car-top"><button type="button" class="round" data-do="carClose" aria-label="Close the car screen">${IC.x}</button><i class="lamp" aria-hidden="true">On air</i></div>
    <div class="car-t"><small></small><b></b></div>
    <div class="car-time"><span id="cNow">0:00</span><i><i></i></i><span id="cLeft">0:00</span></div>
    <div class="car-ctl"><button type="button" data-do="skipBack" class="car-skip"><svg viewBox="0 0 48 48"><path d="M16 13.5A15 15 0 1 1 9 26"/><path d="M9.5 7v8h8"/></svg><b class="cB">15</b></button>
    <button type="button" data-do="toggle" class="car-pp" aria-label="Play"></button>
    <button type="button" data-do="skipFwd" class="car-skip"><svg viewBox="0 0 48 48"><path d="M32 13.5A15 15 0 1 0 39 26"/><path d="M38.5 7v8h-8"/></svg><b class="cF">30</b></button></div>
    <button type="button" class="car-mk" data-do="mark">${IC.mark}Save this moment</button></section>`;
}
async function carOpen(){
  if(!T.e) return; closePlayer(); $('#car').hidden = false; document.body.classList.add('car-on'); carSync();
  try{ wake = await navigator.wakeLock.request('screen'); }catch(x){ wake = null; }
}
function carClose(){ $('#car').hidden = true; document.body.classList.remove('car-on'); try{ wake && wake.release(); }catch(x){} wake = null; }
document.addEventListener('visibilitychange', async () => { if(document.visibilityState === 'visible' && !$('#car').hidden && !wake){ try{ wake = await navigator.wakeLock.request('screen'); }catch(x){} } });
function carSync(){
  const c = $('#car'); if(!c || c.hidden || !T.e) return;
  const e = T.e, d = gLen(), t = audio.src ? gNow() : 0;
  $('.car-t small', c).textContent = `${PROGS[e.prog].name}, ${niceDate(e.date)}`; $('.car-t b', c).textContent = e.what ? `${e.who}: ${e.what}` : e.who;
  $('#cNow').textContent = clock(t); $('#cLeft').textContent = '-' + clock(Math.max(0, d - t)); $('.car-time i i', c).style.width = d ? (t / d * 100) + '%' : 0;
  $('.car-pp', c).innerHTML = audio.paused ? IC.play : IC.pause; $('.car-pp', c).setAttribute('aria-label', audio.paused ? 'Play' : 'Pause');
  $('.cB', c).textContent = st.prefs.back; $('.cF', c).textContent = st.prefs.fwd;
}

/* ================= Your year with Art ================= */
function yearStats(y){
  const mine = Object.entries(st.pos).map(([id, p]) => [get(id), p]).filter(([e, p]) => e && p.at && new Date(p.at).getFullYear() === y);
  let secs = 0; const gs = new Map(), ys = new Map(), fin = [];
  mine.forEach(([e, p]) => { const done = played(e.id), heard = done ? (p.d || total(e)) : (p.t || 0); secs += heard; if(done) fin.push(e);
    e.guests.forEach(g => gs.set(g, (gs.get(g) || 0) + heard)); if(e.year) ys.set(e.year, (ys.get(e.year) || 0) + heard); });
  const top = m => [...m].sort((a, b) => b[1] - a[1])[0];
  return { y, secs, nights:fin.length, guests:gs.size, guest:top(gs), year:top(ys), longest:fin.slice().sort((a, b) => total(b) - total(a))[0],
    first:mine.slice().sort((a, b) => a[1].at - b[1].at)[0], marks:st.marks.filter(m => new Date(m.at).getFullYear() === y).length };
}
function openRecap(y){
  y = +y || new Date().getFullYear();
  const p = page({ title:`${y} with Art`, back:backLabel(), over:true });
  p.el.style.setProperty('--navink', PAPER);
  p.live = p.redraw = () => {
    const S = yearStats(y), h = S.secs / 3600;
    const tile = (k, v) => `<div><small>${k}</small><b>${v}</b></div>`;
    p.sc.innerHTML = `<div class="recap-top">${posterSVG('night', 0, 'banner')}<div class="tx"><small>Your year</small><h1>${y}<br>with Art</h1></div></div>
      ${S.secs < 60 ? `<div class="empty">${emptyArt('time')}<b>Nothing yet this year</b>Play a night and this page fills itself in.</div>` : `
      <div class="recap-grid">${tile('Listened', `${h >= 10 ? Math.round(h) : h.toFixed(1)} hr`)}${tile('Nights finished', S.nights)}${tile('Guests heard', S.guests)}${tile('Favourite year', S.year ? S.year[0] : '?')}</div>
      ${S.guest ? `<div class="sec"><div class="sec-h"><h2>Most-heard guest</h2></div><div class="group">${guestRow(S.guest[0])}</div><p class="sub-t">About ${dur(S.guest[1]) || 'a few minutes'} with them this year.</p></div>` : ''}
      ${S.longest ? `<div class="sec"><div class="sec-h"><h2>Longest night you finished</h2></div><ul class="rows">${rowHTML(S.longest)}</ul></div>` : ''}
      ${S.first ? `<div class="sec"><div class="sec-h"><h2>Where your year started</h2></div><ul class="rows">${rowHTML(S.first[0])}</ul></div>` : ''}
      ${S.marks ? `<p class="sub-t">You saved ${plural(S.marks, 'moment')} this year.</p>` : ''}`}`;
  };
  p.live(); push(p);
}

/* ================= Search tab ================= */
function buildSearch(){
  const p = page({ title:'Search' }); let sort = 'old', last = null, seq = 0;
  p.sc.innerHTML = `<div class="big-t"><h1>Search</h1></div><div class="sbar">${IC.mag}<input type="search" enterkeyhint="search" placeholder="Bigfoot, Hoagland, 1997…" aria-label="Search every show" autocomplete="off" autocorrect="off" spellcheck="false"><button type="button" class="x" hidden aria-label="Clear">${IC.x}</button></div><div id="res"></div>`;
  const inp = $('input', p.sc), res = $('#res', p.sc), clr = $('.x', p.sc); let t;
  const idle = () => {
    res.innerHTML = (st.searches.length ? `<div class="sec" style="margin-top:6px"><div class="sec-h"><h2>Recent</h2><button type="button" data-do="clearSearches">Clear</button></div><div class="chips wrap">${st.searches.map(s => `<button type="button" class="chip" data-do="find" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : '') +
      `<div class="sec" style="margin-top:${st.searches.length ? 28 : 6}px"><div class="sec-h"><h2>Try</h2></div><div class="chips wrap">${['Bigfoot','Mel’s Hole','Hale-Bopp','Area 51','Shadow people','Time travel','Remote viewing','Chupacabra','Coast to Coast 1997'].map(s => `<button type="button" class="chip" data-do="find" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>
       <div class="sec"><div class="sec-h"><h2>Collections</h2></div><div class="grid">${COLS.slice(0, 6).map(c => `<button type="button" class="tile" data-do="col" data-col="${c.k}" style="--ink:${inkOn(posterBg(c.k, colSeed(c.k)))}">${colPoster(c.k, 'tile')}<span class="tx"><b>${esc(c.name)}</b><small>${plural(BYCOL[c.k].length, 'night')}</small></span></button>`).join('')}</div></div>
       <p class="note">Search looks through show titles, guests and subjects, and every word said on air in the nights that have transcripts.</p>`;
  };
  const draw = () => {
    if(!last) return;
    const { list, spoken: sp, ignored, indexed } = last, q = inp.value.trim();
    const l = sort === 'most' ? list.slice().sort((a, b) => b.c - a.c || (a.e.date || '9').localeCompare(b.e.date || '9')) : list.slice().sort((a, b) => (a.e.date || '9999').localeCompare(b.e.date || '9999'));
    if(!l.length){ res.innerHTML = `<div class="empty">${emptyArt('secrets')}<b>Nothing for “${esc(q)}”</b>Check the spelling, or try fewer words, a surname, or a year.</div>`; return; }
    res.innerHTML = `<div class="count"><span>${plural(l.length, 'show')}</span>${sp ? `<div class="seg"><button type="button" data-sort="old" class="${sort === 'old' ? 'on' : ''}">Oldest first</button><button type="button" data-sort="most" class="${sort === 'most' ? 'on' : ''}">Most said</button></div>` : ''}</div>
      ${ignored && ignored.length ? `<p class="note">“${esc(ignored.join('”, “'))}” is said on most nights, so it’s left out of the search.</p>` : ''}
      ${!indexed ? `<p class="note">Searching titles, guests and subjects. Searching every word said on air will be ready after the next weekly update.</p>` : ''}
      <ul class="rows"></ul>`;
    fillRows($('.rows', res), l, true); p.results = l; p.q = q;
  };
  const run = async () => {
    const v = inp.value.trim(); clr.hidden = !v; const my = ++seq;
    if(!v){ last = null; idle(); return; }
    const r = await search(v); if(my !== seq) return;
    last = r; draw();
  };
  const remember = () => { const v = inp.value.trim(); if(v.length < 2) return; st.searches = [v].concat(st.searches.filter(x => x.toLowerCase() !== v.toLowerCase())).slice(0, 8); save(); };
  inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 180); });
  inp.addEventListener('keydown', ev => { if(ev.key === 'Enter'){ inp.blur(); remember(); } });
  res.addEventListener('click', ev => { const s = ev.target.closest('[data-sort]'); if(s){ sort = s.dataset.sort; draw(); return; } if(ev.target.closest('.row')) remember(); });
  p.sc.addEventListener('touchstart', ev => { if(!ev.target.closest('.sbar')) inp.blur(); }, { passive:true });
  clr.onclick = () => { inp.value = ''; run(); inp.focus(); };
  p.find = q => { inp.value = q; remember(); run(); };
  p.live = () => { if(!res.firstChild) run(); };
  return p;
}

/* ================= Library ================= */
/* Your log: what you've heard, and how far through each year you are */
function logHTML(){
  let secs = 0; const done = new Set(), heard = new Set();
  Object.entries(st.pos).forEach(([id, p]) => { const e = get(id); if(!e) return; const fin = played(id); secs += fin ? (p.d || total(e)) : (p.t || 0);
    if(fin) done.add(id); if(fin || p.t > 1800) e.guests.forEach(g => heard.add(g)); });
  const by = {}; EPS.forEach(e => { if(!e.year) return; (by[e.year] = by[e.year] || [0, 0])[1]++; if(done.has(e.id)) by[e.year][0]++; });
  const yrs = Object.keys(by).filter(y => by[y][0]).sort();
  const h = secs / 3600;
  return `<div class="sec-h" style="margin-top:4px"><h2>Your log</h2></div>
    <div class="facts" style="margin-top:8px"><div><small>Listened</small><b>${h >= 10 ? Math.round(h) : h.toFixed(1)} hr</b></div><div><small>Nights finished</small><b>${done.size}</b></div><div><small>Guests heard</small><b>${heard.size}</b></div></div>
    ${yrs.length ? `<div class="ylog">${yrs.map(y => `<button type="button" class="yl" data-do="year" data-year="${y}"><b>${y}</b><i><i style="width:${Math.max(2, by[y][0] / by[y][1] * 100).toFixed(1)}%"></i></i><small>${by[y][0]} of ${by[y][1]}</small></button>`).join('')}</div>` : ''}
    <div class="group" style="margin-top:14px"><button type="button" class="gi" data-do="recap" data-y="${new Date().getFullYear()}"><span>Your ${new Date().getFullYear()} with Art</span><span class="v">›</span></button></div>
    <div class="sec-h" style="margin-top:26px"><h2>History</h2></div>`;
}
function buildLibrary(){
  const p = page({ title:'Library' }); let mode = 'next';
  p.live = () => {
    const y = p.sc.scrollTop;
    const lists = { next:st.queue.map(get).filter(Boolean), dl:chrono([...kept].map(get).filter(Boolean).concat([...fetching.keys()].map(get).filter(Boolean))), star:chrono(Object.keys(st.stars).map(get).filter(Boolean)), hist:st.history.map(get).filter(Boolean) };
    const l = lists[mode];
    p.sc.innerHTML = `<div class="big-t"><h1>Library</h1><button type="button" class="round" data-do="settings" aria-label="Settings">${IC.gear}</button></div>
      <div class="seg" role="tablist">${[['next','Up Next'],['dl','Downloads'],['star','Starred'],['hist','History']].map(([k, n]) => `<button type="button" role="tab" data-mode="${k}" class="${mode === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${mode === 'next' ? (l.length ? `<div class="listbar"><span>${plural(l.length, 'show')}, ${dur(l.reduce((a, e) => a + total(e), 0))}</span><button type="button" class="pill" data-do="clearQueue">Clear</button></div><ul class="rows" id="ql">${l.map(qRow).join('')}</ul>` : `<div class="empty">${emptyArt('night')}<b>Nothing lined up</b>On any show, tap ${'the Up Next button'} to add it here.</div>`)
        + `<div class="sec"><div class="group"><div class="gi"><span>Then carry on<small>Play the next night of the same programme</small></span><button type="button" class="sw" role="switch" aria-checked="${st.prefs.carryOn}" data-do="pref" data-k="carryOn" aria-label="Carry on to the next night"></button></div></div></div>`
      : (l.length || (mode === 'star' && marksHTML())) ? (mode === 'hist' ? logHTML() : '') + (mode === 'star' ? marksHTML() + (l.length && st.marks.length ? `<div class="sec-h" style="margin-top:22px"><h2>Starred shows</h2></div>` : '') : '') + (!l.length ? '' : `<p class="sub-t" style="margin-top:0">${mode === 'dl' ? `${plural(kept.size, 'show')} on this phone${usage ? ', ' + usage : ''}` : mode === 'hist' ? 'Most recent first' : 'Oldest first'}</p><ul class="rows sr"></ul>`)
      : `<div class="empty">${emptyArt({ dl:'encounters', star:'sky', hist:'time' }[mode])}<b>${{ dl:'No downloads', star:'Nothing starred', hist:'Nothing played yet' }[mode]}</b>${{ dl:'Downloaded shows play with no signal. Open a show and tap the download button.', star:'Star the nights you want to come back to.', hist:'Shows you play will appear here.' }[mode]}</div>`}`;
    if(mode !== 'next' && l.length) fillRows($('.rows.sr', p.sc), l);
    p.sc.scrollTop = y;
  };
  p.sc.addEventListener('click', ev => { const b = ev.target.closest('[data-mode]'); if(b){ mode = b.dataset.mode; p.live(); } });
  p.sc.addEventListener('pointerdown', ev => { const g = ev.target.closest('.qb.grip'); if(g) drag(ev, g.closest('.row'), p); });
  p.redraw = p.live;
  p.setMode = m => { mode = m; p.live(); };
  return p;
}
const qRow = e => `<li class="row qrow" data-id="${esc(e.id)}" data-do="show">${epPoster(e)}<div class="rt"><div class="r1">${esc(e.who)}</div><div class="r3">${metaHTML(e)}</div></div><button type="button" class="qb" data-do="unqueue" data-id="${esc(e.id)}" aria-label="Remove ${esc(e.who)} from Up Next">${IC.x}</button><span class="qb grip" aria-label="Drag to reorder">${IC.grip}</span></li>`;
function drag(ev, row, p){
  ev.preventDefault();
  const ul = row.parentElement, rows = [...ul.children], h = row.offsetHeight, y0 = ev.clientY, from = rows.indexOf(row); let to = from;
  row.classList.add('drag'); row.style.transition = 'none';
  const mv = e => { const dy = e.clientY - y0; row.style.transform = `translateY(${dy}px)`; to = Math.max(0, Math.min(rows.length - 1, from + Math.round(dy / h)));
    rows.forEach((r, i) => { if(r === row) return; let s = 0; if(from < to && i > from && i <= to) s = -h; if(from > to && i < from && i >= to) s = h; r.style.transition = 'transform .2s'; r.style.transform = s ? `translateY(${s}px)` : ''; }); };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); const [id] = st.queue.splice(from, 1); st.queue.splice(to, 0, id); save(); p.live(); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function addQueue(e, where){ st.queue = st.queue.filter(x => x !== e.id); if(where === 'next') st.queue.unshift(e.id); else st.queue.push(e.id); save(); refresh(); setTimeout(autoFetch, 1500); toast(where === 'next' ? 'Plays next' : 'Added to Up Next'); }

/* ================= Settings and about ================= */
function openSettings(){
  const s = st.prefs, seg = (k, o) => `<div class="seg">${o.map(([v, l]) => `<button type="button" data-do="pref" data-k="${k}" data-v="${v}" class="${String(s[k]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const p = page({ title:'Settings', back:backLabel() });
  p.live = () => { const y = p.sc.scrollTop; p.sc.innerHTML = `<div class="big-t"><h1>Settings</h1></div>
    <div class="gh">Appearance</div><div class="group"><div class="gi"><span>Theme</span>${seg('theme', [['dark','Dark'],['light','Light'],['auto','Auto']])}</div></div>
    <div class="gh">Skip buttons</div><div class="group"><div class="gi"><span>Back</span>${seg('back', [[10,'10s'],[15,'15s'],[30,'30s']])}</div><div class="gi"><span>Forward</span>${seg('fwd', [[15,'15s'],[30,'30s'],[60,'60s']])}</div></div>
    <div class="gh">Playing</div><div class="group">
      <button type="button" class="gi" data-do="voice"><span>Voices<small>${esc(VOICE[s.voice] ? VOICE[s.voice].note : '')}</small></span><span class="v">${esc((VOICE[s.voice] || VOICE.off).label)} ›</span></button>
      <div class="gi"><span>Carry on to the next night</span><button type="button" class="sw" role="switch" aria-checked="${s.carryOn}" data-do="pref" data-k="carryOn" aria-label="Carry on to the next night"></button></div>
      <div class="gi"><span>Go back 10 seconds after a long pause</span><button type="button" class="sw" role="switch" aria-checked="${s.rewind}" data-do="pref" data-k="rewind" aria-label="Go back 10 seconds after a long pause"></button></div></div>
    <div class="gh">Downloads</div><div class="group"><div class="gi"><span>Download Up Next by itself<small>The next three shows in Up Next, while the app is open</small></span><button type="button" class="sw" role="switch" aria-checked="${s.autoDl}" data-do="pref" data-k="autoDl" aria-label="Download Up Next by itself"></button></div><div class="gi"><span>On this phone</span><span class="v">${kept.size ? plural(kept.size, 'show') + (usage ? ', ' + usage : '') : 'None'}</span></div>${kept.size ? `<button type="button" class="gi red" data-do="dropAll">Remove all downloads</button>` : ''}</div>
    <div class="gh">Art Bell, 1945 to 2018</div>
    <div class="about"><p>For years, millions stayed up into the small hours with one voice from Pahrump, Nevada. Art Bell took every caller seriously, let the strangest stories breathe, and made the night feel less lonely.</p>
    <p>A ham radio operator from the age of 13, he started a late-night talk show on KDWN in Las Vegas in 1978. It became Coast to Coast AM, broadcast from his own home, and turned to the unexplained. He added Dreamland and the Ghost to Ghost Halloween nights, came back with Dark Matter in 2013 and Midnight in the Desert in 2015, and died at home on 13 April 2018, aged 72.</p>
    <p>Every recording here is his own, kept by listeners on the Internet Archive. Fill-in hosts, repeats and part-shows are left out. Search uses transcripts from The Art Bell Archive podcast, stored as single words only. Typeface: Bricolage Grotesque.</p></div>`; p.sc.scrollTop = y; };
  p.live(); push(p);
}
function applyTheme(){ let t = st.prefs.theme; if(t === 'auto') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; document.documentElement.dataset.theme = t; $('meta[name="theme-color"]').content = t === 'light' ? '#ffffff' : '#000000'; }
matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme);

/* ================= Downloads ================= */
const db = { p:null,
  open(){ return this.p || (this.p = new Promise((res, rej) => { const r = indexedDB.open('ovn2-audio', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); },
  async run(m, f){ const d = await this.open(); return new Promise((res, rej) => { const t = d.transaction('a', m), q = f(t.objectStore('a')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); },
  get(k){ return this.run('readonly', s => s.get(k)); }, put(k, v){ return this.run('readwrite', s => s.put(v, k)); }, del(k){ return this.run('readwrite', s => s.delete(k)); }, keys(){ return this.run('readonly', s => s.getAllKeys()); } };
let kept = new Set(), usage = '';
const fetching = new Map();
const measure = () => { try{ navigator.storage.estimate().then(x => { usage = x.usage > 1e6 ? mb(x.usage) : ''; }); }catch(x){} };
async function download(e, quiet){
  if(kept.has(e.id) || fetching.has(e.id)) return;
  if(!navigator.onLine){ if(!quiet) toast('No signal. Try again when you’re back online.'); return; }
  fetching.set(e.id, 0); refresh(); if(!quiet) toast('Downloading. Carry on browsing.');
  try{ navigator.storage.persist(); }catch(x){}
  const n = e.parts.length, sizes = e.parts.map(p => p.len || 1), all = sizes.reduce((a, b) => a + b, 0); let doneW = 0;
  try{
    for(let i = 0; i < n; i++){
      const part = e.parts[i], srcs = [part].concat(n === 1 ? e.alts : []); let ok = false;
      for(const s of srcs){
        try{
          const r = await fetch(fileUrl(s.item, s.file), { mode:'cors' }); if(!r.ok) throw 0;
          const totalB = +r.headers.get('content-length') || 0; let blob;
          if(r.body && r.body.getReader){ const rd = r.body.getReader(), chunks = []; let got = 0, tl = 0;
            for(;;){ const { done, value } = await rd.read(); if(done) break; chunks.push(value); got += value.length; if(totalB){ fetching.set(e.id, (doneW + sizes[i] * got / totalB) / all); if(Date.now() - tl > 800){ tl = Date.now(); refresh(); } } }
            blob = new Blob(chunks, { type:'audio/mpeg' }); } else blob = await r.blob();
          await db.put(e.id + '#' + i, blob); ok = true; break;
        }catch(x){}
      }
      if(!ok) throw 0;
      doneW += sizes[i];
    }
    await db.put(e.id, n); kept.add(e.id); fetching.delete(e.id); measure(); refresh(); if(!quiet) toast('Downloaded. It plays with no signal now.');
  }catch(x){ fetching.delete(e.id); for(let i = 0; i < n; i++) db.del(e.id + '#' + i).catch(() => {}); refresh(); if(!quiet) toast('That download didn’t finish. The phone may be full, or the signal dropped.', 3600); }
}
async function removeDownload(e){ for(let i = 0; i < e.parts.length; i++) await db.del(e.id + '#' + i).catch(() => {}); await db.del(e.id).catch(() => {}); kept.delete(e.id); measure(); refresh(); toast('Download removed'); }

/* ================= Topic times from the transcripts ================= */
let MOM = null, momP = null;
const loadMoments = () => momP || (momP = fetch('moments.json').then(r => r.ok ? r.json() : {}).then(j => (MOM = j.dates || {})).catch(() => (MOM = {})));
function momentsFor(e){ if(!MOM || !e.date) return null; const o = MOM[e.date]; if(!o) return null; const len = total(e); const f = o.find(x => x.len && len && Math.abs(x.len - len) / x.len < .04); return f && Object.keys(f.m).length ? f.m : null; }

/* ================= Playing (shows can be several files played as one) ================= */
const audio = $('#audio'), player = $('#player'), seekEl = $('#seek');
const T = { e:null, pi:0, offs:[0], blob:null };
let sleepAt = 0, sleepEnd = false, pausedAt = 0, lastSave = 0, lastPS = 0, scrubbing = false;
const tried = new Map();
const cur = () => T.e;
const gNow = () => (T.offs[T.pi] || 0) + (audio.currentTime || 0);
const gLen = () => { const e = T.e; if(!e) return 0; const t = total(e); return t || audio.duration || 0; };
function offsets(e){ const o = [0]; e.parts.forEach((p, i) => o.push(o[i] + (p.len || 0))); return o; }
async function partSrc(e, i){
  if(kept.has(e.id)){ try{ const b = await db.get(e.id + '#' + i); if(b){ if(T.blob) URL.revokeObjectURL(T.blob); T.blob = URL.createObjectURL(b); return T.blob; } }catch(x){} }
  return streamUrl(e.parts[i].item, e.parts[i].file);
}
/* ================= Clearer voices =================
   Old off-air tapes carry hiss, mains hum and callers far quieter than Art. This runs the sound through a few filters
   on the phone: cut the rumble, dip the boom, lift the range voices live in, cut the hiss, then even out loud and
   quiet speakers and bring the level back up. Nothing is changed in the recording itself. */
const VOICE = {
  off:{ label:'As recorded', note:'No change', hp:20, mud:0, pres:0, lp:20000, th:0, ratio:1, gain:1 },
  clear:{ label:'Clearer', note:'Less hiss and hum, voices lifted and evened out', hp:90, mud:-3, pres:5, lp:7500, th:-26, ratio:3.5, gain:1.6 },
  boost:{ label:'Boost', note:'Stronger, for faint callers and the oldest tapes', hp:130, mud:-5, pres:8, lp:6000, th:-36, ratio:8, gain:2.6 }
};
let AC = null, chain = null;
function voiceGraph(){
  if(chain) return chain;
  const Ctx = window.AudioContext || window.webkitAudioContext; if(!Ctx) return null;
  try{
    AC = new Ctx(); const src = AC.createMediaElementSource(audio);
    const f = (type, freq, q) => { const n = AC.createBiquadFilter(); n.type = type; n.frequency.value = freq; if(q) n.Q.value = q; return n; };
    const hp = f('highpass', 20, .7), mud = f('peaking', 250, 1), pres = f('peaking', 2800, .9), lp = f('lowpass', 20000, .7);
    const comp = AC.createDynamicsCompressor(), out = AC.createGain();
    comp.knee.value = 10; comp.attack.value = .004; comp.release.value = .3;
    src.connect(hp); hp.connect(mud); mud.connect(pres); pres.connect(lp); lp.connect(comp); comp.connect(out); out.connect(AC.destination);
    chain = { hp, mud, pres, lp, comp, out };
  }catch(x){ chain = null; }
  return chain;
}
async function applyVoice(){
  const m = VOICE[st.prefs.voice] ? st.prefs.voice : 'off', v = VOICE[m];
  if(m === 'off' && !chain) return;
  // the filters can only hear audio fetched with permission to read it, so reload the current spot that way once
  if(audio.crossOrigin !== 'anonymous'){
    audio.crossOrigin = 'anonymous';
    if(T.e && audio.src){ const t = gNow(), go = !audio.paused; await loadPart(partAt(t), t - T.offs[partAt(t)], go); }
  }
  const c = voiceGraph(); if(!c) return;
  const t = AC.currentTime, set = (p, x) => p.setTargetAtTime(x, t, .04);
  set(c.hp.frequency, v.hp); set(c.mud.gain, v.mud); set(c.pres.gain, v.pres); set(c.lp.frequency, v.lp); set(c.out.gain, v.gain);
  c.comp.threshold.value = v.th; c.comp.ratio.value = v.ratio;
  if(AC.state !== 'running') AC.resume().catch(() => {});
}
const wakeAC = () => { if(AC && AC.state !== 'running') AC.resume().catch(() => {}); };
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') wakeAC(); });
if(st.prefs.voice !== 'off') audio.crossOrigin = 'anonymous';

async function loadPart(i, at, go){
  const e = T.e; T.pi = i;
  audio.src = await partSrc(e, i);
  audio.addEventListener('loadedmetadata', () => { if(at > 0 && at < audio.duration - 3) audio.currentTime = at; audio.playbackRate = st.prefs.speed; }, { once:true });
  audio.playbackRate = st.prefs.speed;
  if(go){ setBusy(true); audio.play().catch(() => { setBusy(false); toast('Tap play to start'); }); }
}
function partAt(g){ let i = 0; while(i < T.e.parts.length - 1 && g >= T.offs[i + 1]) i++; return i; }
async function load(e, go, at){
  if(go && !navigator.onLine && !kept.has(e.id)){ toast('No signal, and this one isn’t downloaded.', 3200); return; }
  if(T.e && T.e.id !== e.id) persist();
  T.e = e; T.offs = offsets(e); audio.dataset.id = e.id; tried.delete(e.id);
  const p = st.pos[e.id], g = at != null ? at : (p && !played(e.id) ? p.t : 0), i = partAt(g);
  st.queue = st.queue.filter(x => x !== e.id); st.last = e.id; st.history = [e.id].concat(st.history.filter(x => x !== e.id)).slice(0, 80); save();
  drawPlayer(e); meta(e); T.mo = null; T.moNow = '';
  loadMoments().then(() => { const m = momentsFor(e); if(T.e === e && m) T.mo = Object.entries(m).flatMap(([k, ts]) => ts.map(t => [t, k])).sort((a, b) => a[0] - b[0]); });
  await loadPart(i, g - T.offs[i], go);
  syncPlay(); refresh();
}
async function seekTo(g){
  const e = T.e; if(!e) return; g = Math.max(0, Math.min(gLen() - 1, g));
  const i = partAt(g);
  if(i === T.pi) audio.currentTime = g - T.offs[i]; else await loadPart(i, g - T.offs[i], !audio.paused);
  times(); persist();
}
function drawPlayer(e){
  const bg = posterBg(e.look, e.art, true);
  player.style.setProperty('--pbg', shade(bg, .5));
  $('.pl-art').innerHTML = epPoster(e);
  $('.pl-title').textContent = e.what || e.who;
  $('.pl-sub').textContent = `${e.what ? e.who + ', ' : ''}${niceDate(e.date)}`;
  $('#mini').hidden = false; document.body.classList.add('playing-bar');
  $('.mini-art').innerHTML = epPoster(e); $('.mini-t').textContent = e.who; $('.mini-s span').textContent = `${PROGS[e.prog].short}, ${niceDate(e.date)}`;
  syncTools(); times();
}
const setBusy = on => $('.pl-pp').classList.toggle('busy', on);
function syncPlay(){
  const paused = audio.paused, ic = paused ? IC.play : IC.pause;
  document.body.classList.toggle('on-air', !paused);
  $('.pl-pp').innerHTML = ic; $('.pl-pp').setAttribute('aria-label', paused ? 'Play' : 'Pause');
  $('#miniPlay').innerHTML = ic; $('#miniPlay').setAttribute('aria-label', paused ? 'Play' : 'Pause');
  player.classList.toggle('paused', paused);
  if('mediaSession' in navigator) navigator.mediaSession.playbackState = paused ? 'paused' : 'playing';
  carSync();
}
function times(){
  if(!T.e) return;
  const d = gLen(), t = audio.src ? gNow() : (st.pos[T.e.id] ? st.pos[T.e.id].t : 0);
  if(!scrubbing){ const f = d ? t / d : 0; seekEl.value = Math.round(f * 1000); seekEl.style.setProperty('--p', f * 100 + '%'); $('#tNow').textContent = clock(t); $('#tLeft').textContent = '-' + clock(d - t); }
  $('#tPart').textContent = T.e.parts.length > 1 ? `Part ${T.pi + 1} of ${T.e.parts.length}` : '';
  $('.mini-bar i').style.width = d ? (t / d * 100) + '%' : 0;
  carSync();
}
const toggle = () => { if(!T.e) return; if(audio.paused) audio.play().catch(() => toast('It won’t start just now. Try again in a moment.')); else audio.pause(); };
const skip = s => { if(T.e) seekTo(gNow() + s); };
function persist(){ const e = T.e; if(!e || !audio.duration) return; const prev = st.pos[e.id] || {}; st.pos[e.id] = { t:Math.floor(gNow()), d:Math.floor(gLen()), at:Date.now() }; if(prev.done && gNow() < 60) st.pos[e.id].done = true; save(); }
seekEl.addEventListener('input', () => { scrubbing = true; const d = gLen(), f = seekEl.value / 1000; seekEl.style.setProperty('--p', f * 100 + '%'); $('#tNow').textContent = clock(f * d); $('#tLeft').textContent = '-' + clock(d - f * d); });
seekEl.addEventListener('change', () => { scrubbing = false; seekTo(seekEl.value / 1000 * gLen()); });
audio.addEventListener('timeupdate', () => {
  if(!document.hidden) times();
  if(Date.now() - lastSave > 10000){ lastSave = Date.now(); persist(); }
  if(Date.now() - (T.moAt || 0) > 4000){ T.moAt = Date.now(); lockMoment(); }
  if(sleepAt && Date.now() >= sleepAt){ sleepAt = 0; audio.pause(); syncTools(); toast('Sleep timer. Goodnight.'); }
  if(navigator.mediaSession && navigator.mediaSession.setPositionState && gLen() && Date.now() - lastPS > 5000){ lastPS = Date.now(); try{ navigator.mediaSession.setPositionState({ duration:gLen(), position:Math.min(gNow(), gLen()), playbackRate:audio.playbackRate || 1 }); }catch(x){} }
});
audio.addEventListener('play', () => { if(st.prefs.voice !== 'off' && !chain) applyVoice(); wakeAC(); if(st.prefs.rewind && pausedAt && Date.now() - pausedAt > 300000 && audio.currentTime > 15) audio.currentTime -= 10; pausedAt = 0; syncPlay(); refresh(); });
audio.addEventListener('pause', () => { pausedAt = Date.now(); persist(); syncPlay(); refresh(); });
audio.addEventListener('waiting', () => setBusy(true));
['playing','pause','error','canplay','ended'].forEach(x => audio.addEventListener(x, () => setBusy(false)));
audio.addEventListener('ended', () => {
  const e = T.e; if(!e) return;
  if(T.pi < e.parts.length - 1){ loadPart(T.pi + 1, 0, true); return; }       // on to the next part of the same night
  st.pos[e.id] = { t:Math.floor(gLen()), d:Math.floor(gLen()), at:Date.now(), done:true }; save();
  if(sleepEnd){ sleepEnd = false; syncTools(); toast('Sleep timer. Goodnight.'); refresh(); return; }
  next(); refresh();
});
audio.addEventListener('error', () => {
  const e = T.e, src = audio.getAttribute('src'); if(!e || !src) return;
  const t = audio.currentTime, part = e.parts[T.pi], again = () => { audio.addEventListener('loadedmetadata', () => { if(t) audio.currentTime = t; }, { once:true }); audio.play().catch(() => {}); };
  if(!src.startsWith('blob:') && src !== fileUrl(part.item, part.file) && !tried.has(e.id + T.pi)){ tried.set(e.id + T.pi, new Set()); audio.src = fileUrl(part.item, part.file); again(); return; }
  if(e.parts.length === 1){ const done = tried.get(e.id + T.pi) || new Set(); tried.set(e.id + T.pi, done); const alt = e.alts.find(a => !done.has(a.item + a.file)); if(alt){ done.add(alt.item + alt.file); audio.src = fileUrl(alt.item, alt.file); again(); toast('Trying another copy of this show…'); return; } }
  toast('This show won’t load right now. Try again in a moment, or pick another night.', 4000);
});
function next(){
  const n = st.queue[0] && get(st.queue[0]); if(n){ load(n, true); return; }
  const e = T.e; if(!e || !st.prefs.carryOn) return;
  const l = EPS.filter(x => x.prog === e.prog && x.date), i = l.findIndex(x => x.id === e.id), nx = l.slice(i + 1).find(x => !played(x.id));
  if(nx){ load(nx, true); toast('Next night: ' + niceDate(nx.date, true)); }
}
function artPNG(e){
  return new Promise(res => {
    const img = new Image(), S = 512;
    img.onload = () => { try{ const c = document.createElement('canvas'); c.width = c.height = S; c.getContext('2d').drawImage(img, 0, 0, S, S); c.toBlob(b => res(b ? URL.createObjectURL(b) : ''), 'image/png'); }catch(x){ res(''); } };
    img.onerror = () => res('');
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(posterSVG(e.look, e.art, undefined, true).replace('<svg ', `<svg width="${S}" height="${S}" `));
  });
}
async function meta(e){
  if(!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
  const m = { title:e.what ? `${e.who}: ${e.what}` : e.who, artist:`Art Bell, ${PROGS[e.prog].name}`, album:niceDate(e.date, true) };
  T.meta = m; navigator.mediaSession.metadata = new MediaMetadata(m);
  const src = await artPNG(e); if(src && T.e === e){ m.artwork = [{ src, sizes:'512x512', type:'image/png' }]; navigator.mediaSession.metadata = new MediaMetadata(m); }
}
/* the Lock Screen's second line follows the conversation: "Now: Area 51" */
function lockMoment(){
  if(!T.mo || !T.meta || typeof MediaMetadata === 'undefined') return;
  const now = gNow(); let k = ''; for(const [t, l] of T.mo){ if(t <= now + 5) k = l; else break; }
  if(k === T.moNow) return; T.moNow = k;
  try{ navigator.mediaSession.metadata = new MediaMetadata(Object.assign({}, T.meta, { artist:k ? `Now: ${k}` : T.meta.artist })); }catch(x){}
}
if('mediaSession' in navigator){
  const set = (a, f) => { try{ navigator.mediaSession.setActionHandler(a, f); }catch(x){} };
  set('play', () => audio.play()); set('pause', () => audio.pause());
  set('seekbackward', d => skip(-((d && d.seekOffset) || st.prefs.back))); set('seekforward', d => skip((d && d.seekOffset) || st.prefs.fwd));
  set('seekto', d => seekTo(d.seekTime));
}
function syncTools(){
  $('#tSpeed b').textContent = (st.prefs.speed === 1 ? '1' : st.prefs.speed) + '×'; $('#tSpeed').classList.toggle('on', st.prefs.speed !== 1);
  const s = $('#tSleep'); s.classList.toggle('on', !!(sleepAt || sleepEnd)); s.querySelector('small').textContent = sleepEnd ? 'End of show' : sleepAt ? Math.max(1, Math.round((sleepAt - Date.now()) / 60000)) + ' min' : 'Sleep';
  $('#nBack').textContent = st.prefs.back; $('#nFwd').textContent = st.prefs.fwd;
  const vt = $('#tVoice'); if(vt){ vt.classList.toggle('on', st.prefs.voice !== 'off'); vt.querySelector('small').textContent = st.prefs.voice === 'boost' ? 'Boost' : st.prefs.voice === 'clear' ? 'Clearer' : 'Voices'; }
  $('[data-do="skipBack"]').setAttribute('aria-label', `Back ${st.prefs.back} seconds`); $('[data-do="skipFwd"]').setAttribute('aria-label', `Forward ${st.prefs.fwd} seconds`);
  $('#miniFwd').innerHTML = IC.fwd.replace('</svg>', `<text x="14" y="18" text-anchor="middle" font-size="8" font-weight="800" fill="currentColor" stroke="none" font-family="-apple-system, Helvetica, Arial">${st.prefs.fwd}</text></svg>`);
}
setInterval(() => { if(sleepAt) syncTools(); }, 30000);
const openPlayer = () => { if(!T.e) return; player.classList.add('on'); player.setAttribute('aria-hidden', 'false'); times(); };
const closePlayer = () => { player.classList.remove('on'); player.setAttribute('aria-hidden', 'true'); };
(function(){ let y0 = 0, dy = 0, on = false;
  player.addEventListener('touchstart', ev => { if(ev.target.closest('input, .pl-ctl, .pl-tools')) return; on = true; y0 = ev.touches[0].clientY; dy = 0; }, { passive:true });
  player.addEventListener('touchmove', ev => { if(!on) return; dy = Math.max(0, ev.touches[0].clientY - y0); if(dy > 6){ player.style.transition = 'none'; player.style.transform = `translateY(${dy}px)`; } }, { passive:true });
  player.addEventListener('touchend', () => { if(!on) return; on = false; player.style.transition = player.style.transform = ''; if(dy > 130) closePlayer(); });
})();

/* ================= Sheets ================= */
const sheet = $('#sheet'), scrim = $('#scrim');
function menu(title, items){
  $('.sh-body', sheet).innerHTML = `${title ? `<div class="sh-t">${esc(title)}</div>` : ''}${items.map((it, i) => `<button type="button" class="opt${it.on ? ' on' : ''}${it.red ? ' red' : ''}" data-mi="${i}"><span class="l">${it.icon || ''}${esc(it.label)}</span></button>`).join('')}`;
  scrim.hidden = false; sheet.setAttribute('aria-hidden', 'false'); requestAnimationFrame(() => { scrim.classList.add('on'); sheet.classList.add('on'); });
  sheet.onclick = ev => { const b = ev.target.closest('[data-mi]'); if(!b) return; const it = items[+b.dataset.mi]; closeSheet(); setTimeout(() => it.run(), 60); };
}
function closeSheet(){ scrim.classList.remove('on'); sheet.classList.remove('on'); sheet.setAttribute('aria-hidden', 'true'); setTimeout(() => { if(!sheet.classList.contains('on')) scrim.hidden = true; }, 380); }
scrim.addEventListener('click', closeSheet);
(function(){ let y0 = 0, dy = 0, on = false;
  sheet.addEventListener('touchstart', ev => { on = $('.sh-body', sheet).scrollTop <= 0; y0 = ev.touches[0].clientY; dy = 0; }, { passive:true });
  sheet.addEventListener('touchmove', ev => { if(!on) return; dy = ev.touches[0].clientY - y0; if(dy > 0){ sheet.style.transition = 'none'; sheet.style.transform = `translateY(${dy}px)`; } }, { passive:true });
  sheet.addEventListener('touchend', () => { if(!on) return; on = false; sheet.style.transition = sheet.style.transform = ''; if(dy > 100) closeSheet(); });
})();

/* ================= Taps ================= */
document.addEventListener('click', ev => {
  const go = ev.target.closest('[data-go]'); if(go){ showTab(go.dataset.go); return; }
  const a = ev.target.closest('[data-do]'); if(!a) return;
  const e = a.dataset.id ? get(a.dataset.id) : null, fromPlayer = !!a.closest('#player');
  const leave = () => { if(fromPlayer) closePlayer(); };
  switch(a.dataset.do){
    case 'tab': showTab(a.dataset.tab); break;
    case 'start': openStart(); break;
    case 'recap': openRecap(a.dataset.y); break;
    case 'mark': markNow(); break;
    case 'voice': menu('Voices', Object.entries(VOICE).map(([k, v]) => ({ label:`${v.label}: ${v.note}`, on:st.prefs.voice === k, run:() => { st.prefs.voice = k; save(); applyVoice(); syncTools(); const t = topPage(); if(t && t.live) t.live(); if(k !== 'off') toast(`${v.label} voices on`); } }))); break;
    case 'share': if(e) shareLink(e, 0); break;
    case 'shareMark': { ev.stopPropagation(); const m = st.marks[+a.dataset.i], x = m && get(m.id); if(x) shareLink(x, m.t); } break;
    case 'unmark': ev.stopPropagation(); st.marks.splice(+a.dataset.i, 1); save(); refresh(); toast('Moment deleted'); break;
    case 'car': carOpen(); break;
    case 'carClose': carClose(); break;
    case 'back': pop(); break;
    case 'show': if(!e) break; { const sp = topPage(); const hit = a.dataset.q && sp && sp.results ? sp.results.find(x => x.e.id === e.id) : null; openShow(e, hit ? Object.assign({ q:sp.q }, hit) : null); } break;
    case 'quickPlay': ev.stopPropagation(); if(!e) break; if(audio.dataset.id === e.id) toggle(); else load(e, true); break;
    case 'play': if(!e) break; if(audio.dataset.id === e.id) toggle(); else load(e, true); break;
    case 'jump': if(!e) break; { const t = Math.max(0, +a.dataset.t - 10); if(audio.dataset.id === e.id){ seekTo(t); audio.play().catch(() => {}); } else load(e, true, t); toast('Jumping to ' + clock(t)); } break;
    case 'col': leave(); openCol(a.dataset.col); break;
    case 'prog': leave(); openProg(a.dataset.prog); break;
    case 'year': openYear(a.dataset.year); break;
    case 'guest': openGuest(a.dataset.guest); break;
    case 'tune': { const L = liveNow(); if(L){ load(L.e, true, L.t); if(L.on) toast(`Tuning in, ${dur(L.t) || 'just'} into the night`); } } break;
    case 'list': if(a.dataset.list === 'tonight') openTonight(); break;
    case 'find': { showTab('search'); const s = stacks.search; while(s.length > 1) s.pop().el.remove(); s[0].el.hidden = false; s[0].el.classList.remove('under'); s[0].find(a.dataset.q); s[0].sc.scrollTop = 0; } break;
    case 'clearSearches': st.searches = []; save(); stacks.search[0].find(''); break;
    case 'queueMenu': if(!e) break; menu(e.who, [{ label:'Play Next', icon:IC.next, run:() => addQueue(e, 'next') }, { label:'Play Last', icon:IC.last, run:() => addQueue(e, 'last') }].concat(st.queue.includes(e.id) ? [{ label:'Remove from Up Next', icon:IC.x, red:true, run:() => { st.queue = st.queue.filter(x => x !== e.id); save(); refresh(); } }] : [])); break;
    case 'unqueue': ev.stopPropagation(); st.queue = st.queue.filter(x => x !== a.dataset.id); save(); refresh(); break;
    case 'clearQueue': menu('Clear Up Next?', [{ label:`Clear ${plural(st.queue.length, 'show')}`, red:true, run:() => { st.queue = []; save(); refresh(); } }]); break;
    case 'dl': if(!e) break; if(kept.has(e.id)) menu('Remove this download?', [{ label:'Remove download', icon:IC.trash, red:true, run:() => removeDownload(e) }]); else download(e); break;
    case 'star': if(!e) break; if(st.stars[e.id]) delete st.stars[e.id]; else st.stars[e.id] = Date.now(); save(); refresh(); toast(st.stars[e.id] ? 'Starred' : 'Star removed'); break;
    case 'played': if(!e) break; if(played(e.id)) delete st.pos[e.id]; else st.pos[e.id] = { t:total(e), d:total(e), at:Date.now(), done:true }; save(); refresh(); break;
    case 'playAll': { const pg = topPage(), l = (pg.current || []).filter(x => !played(x.id)), list = l.length ? l : (pg.current || []); if(!list.length) break; st.queue = list.slice(1, 300).map(x => x.id); save(); load(list[0], true); toast(`Playing ${plural(list.length, 'show')} in order`); } break;
    case 'settings': openSettings(); break;
    case 'hideHint': st.hint = false; save(); a.closest('.hint').remove(); break;
    case 'pref': { const k = a.dataset.k; let v = a.dataset.v; v = v === undefined ? !st.prefs[k] : isNaN(+v) ? v : +v; st.prefs[k] = v; save(); if(k === 'theme') applyTheme(); syncTools(); const t = topPage(); if(t && t.live) t.live(); } break;
    case 'dropAll': menu('Remove all downloads?', [{ label:`Remove ${plural(kept.size, 'show')}`, red:true, run:async () => { for(const id of [...kept]){ const x = get(id); if(x) await removeDownload(x); } } }]); break;
    case 'closePlayer': closePlayer(); break;
    case 'toggle': toggle(); break;
    case 'skipBack': skip(-st.prefs.back); break;
    case 'skipFwd': skip(st.prefs.fwd); break;
    case 'speed': menu('Playback speed', [.8, 1, 1.1, 1.2, 1.35, 1.5, 1.75, 2].map(v => ({ label:v === 1 ? '1× (normal)' : v + '×', on:st.prefs.speed === v, run:() => { st.prefs.speed = v; audio.playbackRate = v; save(); syncTools(); } }))); break;
    case 'sleep': menu('Sleep timer', [['off','Off'],[15,'In 15 minutes'],[30,'In 30 minutes'],[45,'In 45 minutes'],[60,'In an hour'],[90,'In an hour and a half'],['end','At the end of this show']].map(([v, l]) => ({ label:l, on:(v === 'end' && sleepEnd) || (v === 'off' && !sleepAt && !sleepEnd),
        run:() => { sleepEnd = v === 'end'; sleepAt = typeof v === 'number' ? Date.now() + v * 60000 : 0; syncTools(); if(v !== 'off') toast(v === 'end' ? 'Stops at the end of this show' : `Stops ${l.toLowerCase()}`); } }))); break;
    case 'airplay': if(audio.webkitShowPlaybackTargetPicker) audio.webkitShowPlaybackTargetPicker(); else toast('Choose a speaker from Control Centre'); break;
    case 'openQueue': closePlayer(); showTab('library'); stacks.library[0].setMode('next'); break;
    case 'playerMore': { const c = T.e; if(!c) break; menu(c.who, [
        { label:'Go to show', icon:IC.info, run:() => { closePlayer(); openShow(c); } },
        { label:st.stars[c.id] ? 'Remove star' : 'Star', icon:st.stars[c.id] ? IC.starOn : IC.star, run:() => { if(st.stars[c.id]) delete st.stars[c.id]; else st.stars[c.id] = Date.now(); save(); refresh(); toast(st.stars[c.id] ? 'Starred' : 'Star removed'); } },
        { label:kept.has(c.id) ? 'Downloaded' : 'Download', icon:IC.dl, run:() => download(c) },
        { label:'Go to ' + PROGS[c.prog].name, icon:IC.grid, run:() => { closePlayer(); openProg(c.prog); } }]); } break;
  }
});
$('#mini').addEventListener('click', ev => { if(ev.target.closest('#miniPlay')){ ev.stopPropagation(); toggle(); return; } if(ev.target.closest('#miniFwd')){ ev.stopPropagation(); skip(st.prefs.fwd); return; } openPlayer(); });
document.addEventListener('keydown', ev => { if(ev.key === 'Escape'){ if(sheet.classList.contains('on')) closeSheet(); else if(player.classList.contains('on')) closePlayer(); } });
addEventListener('pagehide', () => { persist(); flush(); });
document.addEventListener('visibilitychange', () => { if(document.hidden){ persist(); flush(); } else times(); });

/* ================= Start ================= */
(async function start(){
  applyTheme(); syncTools();
  document.body.insertAdjacentHTML('beforeend', carHTML());
  const roots = { listen:buildListen(), browse:buildBrowse(), search:buildSearch(), library:buildLibrary() };
  TABS.forEach(t => push(roots[t], t));
  renderListen(roots.listen);
  try{ const keys = await db.keys() || []; kept = new Set(keys.filter(k => !String(k).includes('#'))); }catch(x){} measure();
  let cat = null; try{ const r = await fetch('catalogue.json'); if(r.ok) cat = await r.json(); }catch(x){}
  if(!cat){ roots.listen.sc.innerHTML = `<div class="big-t"><h1>Listen</h1></div><div class="empty"><b>The show list didn’t load</b>Check the signal, then try again.<br><button type="button" class="chip" onclick="location.reload()">Try again</button></div>`; return; }
  prepare(cat); renderListen(roots.listen); roots.browse.render(); roots.search.live(); roots.library.live(); refresh();
  const last = st.last && get(st.last); if(last) load(last, false);
  loadGuests().then(() => { roots.browse.render(); refresh(); });
  setTimeout(loadIndex, 2500);
  openFromLink(); setTimeout(autoFetch, 8000);
})();
if('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
