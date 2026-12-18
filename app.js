/* Art Bell Tapes — built for the iPhone Home Screen.
   Shows come from catalogue.json (made weekly by tools/build_catalogue.mjs from archive.org).
   Audio streams straight from archive.org; downloads live in this phone's storage. */
'use strict';

/* ================= Programmes ================= */
const PROGS = {
  cc: { name:'Coast to Coast AM', short:'Coast to Coast', fill:'#a8452b', line:'#f0a37e', run:'1988 to 2007',
        about:'The nightly flagship, broadcast from Art’s home in Pahrump, Nevada. Syndicated from 1993, he stepped back in 2003 and hosted weekends until 2007.' },
  dl: { name:'Dreamland', short:'Dreamland', fill:'#2f4a66', line:'#9cc0e6', run:'Weekends, 1990s',
        about:'Coast to Coast’s weekend companion show, created and hosted by Art. Named after Area 51’s nickname.' },
  gg: { name:'Ghost to Ghost', short:'Ghost to Ghost', fill:'#4a2f4f', line:'#d9b0e0', run:'Every Halloween',
        about:'The annual Halloween specials. Open lines for listeners’ own ghost stories, one caller after another, deep into the night.' },
  dm: { name:'Dark Matter', short:'Dark Matter', fill:'#1d5a5c', line:'#8fe0dc', run:'Autumn 2013',
        about:'Art’s return on Sirius XM. It ran for six weeks, from September to November 2013.' },
  md: { name:'Midnight in the Desert', short:'Midnight in the Desert', fill:'#8a6440', line:'#f0d2a0', run:'2015',
        about:'His final show, streamed online and on a handful of stations from July 2015 until he retired for good that December.' }
};
const PROG_ORDER = ['cc','dl','gg','dm','md'];
const SCENE_KEY = { cc:'Coast to Coast AM', dl:'Dreamland', gg:'Ghost to Ghost', dm:'Dark Matter', md:'Midnight in the Desert' };

const LINE_MOTIF = {
  saucer: '<ellipse cx="50" cy="44" rx="30" ry="7"/><path d="M38 42a12 10 0 0 1 24 0"/><path d="M44 52l-8 22M56 52l8 22" stroke-dasharray="2 3"/>',
  stars: '<circle cx="50" cy="44" r="14"/><ellipse cx="50" cy="44" rx="28" ry="6"/><path d="M18 18h.1M80 24h.1M72 70h.1M26 66h.1" stroke-width="3"/>',
  rings: '<circle cx="50" cy="44" r="5"/><circle cx="50" cy="44" r="13"/><circle cx="50" cy="44" r="21"/><circle cx="50" cy="44" r="29" stroke-dasharray="3 4"/>',
  arches: '<path d="M20 72a30 30 0 0 1 60 0M30 72a20 20 0 0 1 40 0M40 72a10 10 0 0 1 20 0"/>',
  grid: '<path d="M26 22h48v46H26zM26 37h48M26 53h48M42 22v46M58 22v46"/><circle cx="58" cy="37" r="6"/>',
  peaks: '<path d="M16 72l22-34 12 18 10-14 24 30z"/><circle cx="74" cy="24" r="5"/>',
  horizon: '<path d="M34 58a16 16 0 0 1 32 0"/><path d="M16 58h68M24 66h52M34 73h32"/>',
  halftone: '<circle cx="50" cy="44" r="20"/><path d="M38 36h.1M50 32h.1M62 36h.1M36 48h.1M50 46h.1M64 48h.1M44 58h.1M56 58h.1" stroke-width="4"/>',
  stripes: '<path d="M28 24l44 44M38 20l40 40M22 34l40 40"/>',
  quarters: '<path d="M50 44V18a26 26 0 0 1 26 26z"/><circle cx="50" cy="44" r="26"/>',
  split: '<path d="M20 72L80 18"/><circle cx="58" cy="50" r="10"/>',
  footprint: '<path d="M44 76c-9 0-12-8-11-17 1-10 3-19 9-24 6-5 15-3 17 5 2 9-1 17-1 25 0 7-5 11-14 11z"/><circle cx="40" cy="22" r="3.6"/><circle cx="48" cy="18" r="3.2"/><circle cx="56" cy="19" r="2.8"/><circle cx="62" cy="23" r="2.5"/><circle cx="66" cy="29" r="2.2"/>',
  crop: '<circle cx="50" cy="44" r="20"/><circle cx="50" cy="44" r="9"/><circle cx="50" cy="14" r="5"/><circle cx="76" cy="59" r="5"/><circle cx="24" cy="59" r="5"/><path d="M50 19v5M72 56l-4-2M28 56l4-2"/><path d="M10 80h80M16 86h68" stroke-dasharray="2 4"/>',
  ghost: '<path d="M30 76V40a20 20 0 0 1 40 0v36l-6-6-7 6-7-6-7 6-7-6z"/><circle cx="43" cy="42" r="2.6"/><circle cx="57" cy="42" r="2.6"/><path d="M45 54a5 4 0 0 0 10 0"/>',
  pyramid: '<path d="M14 74L46 26l32 48z"/><path d="M46 26l10 48M30 50h32"/><circle cx="78" cy="22" r="7"/><path d="M8 80h84"/>',
  moon: '<path d="M60 16a26 26 0 1 0 22 40 22 22 0 0 1-22-40z"/><path d="M20 22h.1M28 74h.1M84 20h.1M14 50h.1" stroke-width="3"/><circle cx="58" cy="52" r="3"/><circle cx="48" cy="36" r="2"/>',
  eye: '<path d="M14 44c10-16 24-22 36-22s26 6 36 22c-10 16-24 22-36 22S24 60 14 44z"/><circle cx="50" cy="44" r="11"/><circle cx="50" cy="44" r="4"/><path d="M50 12v-6M30 16l-4-5M70 16l4-5"/>',
  tower: '<path d="M50 30v48M42 78l8-48 8 48M44 62h12M46 48h8"/><path d="M38 24a16 16 0 0 1 24 0M32 17a24 24 0 0 1 36 0M26 10a32 32 0 0 1 48 0"/><path d="M14 80h72"/>',
  hole: '<ellipse cx="50" cy="40" rx="30" ry="9"/><ellipse cx="50" cy="40" rx="18" ry="5"/><path d="M32 47l8 30M68 47l-8 30M44 50l2 26M56 50l-2 26" stroke-dasharray="3 3"/>',
  skull: '<path d="M30 46a20 21 0 1 1 40 0c0 8-4 12-8 14v10H38V60c-4-2-8-6-8-14z"/><circle cx="42" cy="44" r="5"/><circle cx="58" cy="44" r="5"/><path d="M50 50l-3 6h6zM44 70v-6M50 70v-6M56 70v-6"/>',
  triangle: '<path d="M14 30h72L50 66z"/><circle cx="24" cy="34" r="3.5"/><circle cx="76" cy="34" r="3.5"/><circle cx="50" cy="58" r="3.5"/><path d="M50 66l-10 18M50 66l10 18" stroke-dasharray="2 3"/>',
  wings: '<path d="M50 34c-8-16-30-20-38-10 8 4 12 14 16 24 6-2 14-6 22-14zM50 34c8-16 30-20 38-10-8 4-12 14-16 24-6-2-14-6-22-14z"/><path d="M50 30v40"/><circle cx="46" cy="30" r="2" stroke-width="3"/><circle cx="54" cy="30" r="2" stroke-width="3"/>',
  candle: '<path d="M42 40h16v38H42z"/><path d="M50 40v-6"/><path d="M50 18c6 6 6 12 0 16-6-4-6-10 0-16z"/><path d="M28 78h44"/><path d="M24 26l-6-4M76 26l6-4M50 8V4"/>',
  quake: '<path d="M8 48h14l5-14 6 30 6-44 6 52 6-36 5 20 5-8h31"/><path d="M8 78h84"/>',
  helix: '<path d="M36 10c0 20 28 20 28 40s-28 20-28 40M64 10c0 20-28 20-28 40s28 20 28 40"/><path d="M40 20h20M38 36h24M40 60h20M38 76h24"/>',
  clock: '<circle cx="50" cy="44" r="27"/><path d="M50 44V26M50 44l13 9"/><path d="M50 13v4M50 71v4M19 44h4M77 44h4"/><path d="M80 16l6-6M84 22l6-2" />',
  atom: '<ellipse cx="50" cy="44" rx="32" ry="11"/><ellipse cx="50" cy="44" rx="32" ry="11" transform="rotate(60 50 44)"/><ellipse cx="50" cy="44" rx="32" ry="11" transform="rotate(-60 50 44)"/><circle cx="50" cy="44" r="4"/>',
  comet: '<circle cx="66" cy="30" r="9"/><path d="M60 37L18 72M58 32L14 58M63 39L32 80"/><path d="M84 66h.1M80 12h.1M24 20h.1" stroke-width="3"/>',
  storm: '<path d="M28 46a12 12 0 0 1 4-23 16 16 0 0 1 30-4 12 12 0 0 1 12 27z"/><path d="M50 50l-8 14h10l-8 16"/><path d="M30 56l-4 8M66 56l-4 8M74 52l-4 8"/>'
};
const PROG_SCENE = {
  'Coast to Coast AM': '<path d="M4 66h112"/><path d="M10 66l10-14h22l8 14"/><path d="M78 66V26M70 66l8-40 8 40M73 46h10M75 36h6"/><path d="M68 20a14 14 0 0 1 20 0M64 14a20 20 0 0 1 28 0" /><circle cx="26" cy="22" r="7"/><path d="M96 60h12v6H96zM98 60v-6h8v6"/>',
  'Dreamland': '<path d="M4 66h112"/><path d="M6 66l18-20 12 10 16-22 22 32"/><path d="M88 18a10 10 0 1 0 10 12 8 8 0 0 1-10-12z"/><ellipse cx="70" cy="24" rx="12" ry="3"/><path d="M64 23a6 4 0 0 1 12 0"/><path d="M30 18h.1M48 12h.1M104 44h.1" stroke-width="3"/><path d="M84 66v-10h20v10M86 60h16"/>',
  'Somewhere in Time': '<path d="M4 66h112"/><circle cx="38" cy="34" r="16"/><circle cx="38" cy="34" r="4"/><circle cx="82" cy="34" r="16"/><circle cx="82" cy="34" r="4"/><path d="M38 50h44M24 66V56h72v10"/><path d="M38 18l6 10M82 18l-6 10"/>',
  'Dark Matter': '<path d="M4 66h112"/><circle cx="92" cy="22" r="10"/><ellipse cx="92" cy="22" rx="18" ry="4.5"/><path d="M22 66l9-20M40 66l-9-20M31 46v20"/><path d="M22 42l20-11 3 5-20 11z"/><path d="M45 33l3-1"/><path d="M14 14h.1M62 12h.1M58 44h.1M108 52h.1" stroke-width="3"/>',
  'Midnight in the Desert': '<path d="M4 66h112"/><path d="M40 66V30a6 6 0 0 1 12 0v36M40 48h-8v-12M52 44h8V32"/><circle cx="92" cy="20" r="9"/><path d="M70 66l8-10h16l8 10"/><path d="M14 30h.1M24 16h.1M108 40h.1" stroke-width="3"/>',
  'Ghost to Ghost': '<path d="M4 66h112"/><path d="M48 66V36a12 12 0 0 1 24 0v30l-4-4-4 4-4-4-4 4-4-4z"/><circle cx="56" cy="38" r="1.5"/><circle cx="64" cy="38" r="1.5"/>'
};

/* ================= Small helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MON = MONTHS.map(m => m.slice(0, 3));
function niceDate(d, long){
  if(!d) return 'Date unknown';
  if(d.length === 4) return d;
  const [y, m, dd] = d.split('-').map(Number);
  if(!m) return String(y);
  if(!dd) return `${(long ? MONTHS : MON)[m - 1]} ${y}`;
  return `${dd} ${(long ? MONTHS : MON)[m - 1]} ${y}`;
}
const clock = s => { if(!isFinite(s) || s < 0) s = 0; s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const dur = s => { s = Math.round((s || 0) / 60); if(!s) return ''; const h = Math.floor(s / 60), m = s % 60; return h ? `${h} hr${m ? ' ' + m + ' min' : ''}` : `${m} min`; };
const mb = b => b > 1e9 ? (b / 1073741824).toFixed(1) + ' GB' : Math.max(1, Math.round(b / 1048576)) + ' MB';
const plural = (n, w) => `${n.toLocaleString('en-GB')} ${w}${n === 1 ? '' : 's'}`;
function hashStr(str){ let h = 2166136261; for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mix(a, b, t){ const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};
let toastT;
function toast(msg, ms = 2600){ const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }

const IC = {
  play:'<svg viewBox="0 0 24 24"><path d="M7.5 4.6v14.8a1 1 0 0 0 1.5.86l12.3-7.4a1 1 0 0 0 0-1.72L9 3.74a1 1 0 0 0-1.5.86z"/></svg>',
  pause:'<svg viewBox="0 0 24 24"><rect x="5.5" y="4" width="4.6" height="16" rx="1.3"/><rect x="13.9" y="4" width="4.6" height="16" rx="1.3"/></svg>',
  fwd:'<svg viewBox="0 0 28 28" class="ln"><path d="M19.6 7.6A9.4 9.4 0 1 0 23.4 15"/><path d="M23.4 3.8v4.6h-4.6"/></svg>',
  back:'<svg viewBox="0 0 24 24" class="ln"><path d="M15 4.5 7.5 12l7.5 7.5"/></svg>',
  more:'<svg viewBox="0 0 28 28"><circle cx="7" cy="14" r="2.2"/><circle cx="14" cy="14" r="2.2"/><circle cx="21" cy="14" r="2.2"/></svg>',
  gear:'<svg viewBox="0 0 28 28" class="ln"><path d="M4.5 8.5h19M4.5 14h19M4.5 19.5h19"/><circle cx="10" cy="8.5" r="2.6" class="kn"/><circle cx="18" cy="14" r="2.6" class="kn"/><circle cx="12" cy="19.5" r="2.6" class="kn"/></svg>',
  dl:'<svg viewBox="0 0 24 24" class="ln"><path d="M12 3.5v12M7 10.8l5 5 5-5M4.5 20h15"/></svg>',
  done:'<svg viewBox="0 0 24 24" class="ln"><circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7L16.3 9.4"/></svg>',
  star:'<svg viewBox="0 0 24 24" class="ln"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  starOn:'<svg viewBox="0 0 24 24"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  queue:'<svg viewBox="0 0 28 28" class="ln"><path d="M4.5 7h14M4.5 13h14M4.5 19h8"/><path d="M18 16.5v8l6.2-4z" class="fl"/></svg>',
  next:'<svg viewBox="0 0 24 24" class="ln"><path d="M4 6h11M4 11h11M4 16h6"/><path d="M17 13v7M13.5 16.5h7"/></svg>',
  last:'<svg viewBox="0 0 24 24" class="ln"><path d="M4 6h16M4 11h16M4 16h8"/><path d="M17 15v6M14 18h6"/></svg>',
  check:'<svg viewBox="0 0 24 24" class="ln"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  x:'<svg viewBox="0 0 24 24" class="ln"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  grip:'<svg viewBox="0 0 24 24" class="ln"><path d="M5 9h14M5 15h14"/></svg>',
  share:'<svg viewBox="0 0 24 24" class="ln"><path d="M12 3.5v11M8 7.5l4-4 4 4M6 11.5v7.5a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-7.5"/></svg>',
  info:'<svg viewBox="0 0 24 24" class="ln"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.1"/></svg>',
  prog:'<svg viewBox="0 0 24 24" class="ln"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
  trash:'<svg viewBox="0 0 24 24" class="ln"><path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l.8 13a1.5 1.5 0 0 0 1.5 1.5h6.4a1.5 1.5 0 0 0 1.5-1.5l.8-13"/></svg>',
  mag:'<svg viewBox="0 0 24 24" class="ln mag"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  shareIOS:'<svg viewBox="0 0 24 24" class="ln"><path d="M12 3.5v11M8 7.5l4-4 4 4M6 11.5v7.5a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-7.5"/></svg>'
};

/* ================= What you've listened to, saved and queued ================= */
const STATE_KEY = 'abt.state';
const DEFAULTS = { theme:'dark', back:15, fwd:30, speed:1, keepPlaying:true, rewind:true };
const state = Object.assign({ pos:{}, queue:[], stars:{}, recent:[], searches:[], last:null, starsAt:0, lists:[], hideInstall:false }, store.get(STATE_KEY, {}));
state.settings = Object.assign({}, DEFAULTS, state.settings || {});
// Bring over what the previous version of the app kept on this device
(function migrate(){
  if(state.migrated) return;
  const old = store.get('abr.state.v2', null); state.migrated = true;
  if(!old) return;
  Object.assign(state.pos, old.pos || {});
  for(const id of Object.keys(old.favs || {})) if(old.favs[id]) state.stars[id] = Date.now();
  if(Array.isArray(old.queue)) state.queue = old.queue.slice();
  if(Array.isArray(old.recent)) state.recent = old.recent.slice(0, 60);
  if(Array.isArray(old.lists)) state.lists = old.lists;
  if(old.last) state.last = old.last;
  if(old.speed) state.settings.speed = old.speed;
  if(old.theme === 'light') state.settings.theme = 'light';
})();
let saveT;
function save(){ clearTimeout(saveT); saveT = setTimeout(() => { store.set(STATE_KEY, state); syncSoon(); }, 120); }
const posOf = id => state.pos[id];
const isPlayed = id => { const p = state.pos[id]; return !!(p && (p.done || (p.d && p.t >= p.d - 120))); };
const inProgress = id => { const p = state.pos[id]; return !!(p && p.t > 30 && !isPlayed(id)); };

/* ================= The show list ================= */
let EPS = [], BY_ID = new Map(), HOSTS = {}, ITEMS = [], GUESTS = new Map(), SUBJECTS = [];
const ARCHIVE = 'https://archive.org';
const encPath = p => p.split('/').map(encodeURIComponent).join('/');
const fileUrl = (item, file) => `${ARCHIVE}/download/${encodeURIComponent(item)}/${encPath(file)}`;
const streamUrl = e => HOSTS[e.item] ? `${HOSTS[e.item]}/${encPath(e.file)}` : fileUrl(e.item, e.file);
const byId = id => BY_ID.get(id);
const SMALL = new Set(['the','of','and','a','in','on','to','for','with']);

function prepare(cat){
  ITEMS = cat.items; HOSTS = {};
  for(const it of ITEMS) if(cat.hosts[it]) HOSTS[it] = cat.hosts[it];
  EPS = cat.eps.map(o => {
    const item = ITEMS[o.i], e = { id:item + '/' + o.f, item, file:o.f, date:o.d, year:(o.d || '').slice(0, 4), prog:o.s, title:o.t, head:o.h || o.t, topic:o.p || '',
      length:o.l, size:o.z, no:o.n, pno:o.pn || 0, kind:o.k, guests:o.g || [], tags:o.tg || [], subjects:o.m || [], alts:(o.a || []).map(([i, f]) => ({ item:ITEMS[i], file:f })) };
    if(e.topic && e.topic.toLowerCase() === e.head.toLowerCase()) e.topic = '';
    e.hay = [e.title, e.head, e.topic, e.guests.join(' '), e.tags.join(' '), e.subjects.join(' '), PROGS[e.prog].name, e.date, niceDate(e.date, true)].join(' | ').toLowerCase().replace(/[’‘]/g, "'");
    return e;
  });
  BY_ID = new Map(EPS.map(e => [e.id, e]));
  GUESTS = new Map(); EPS.forEach(e => e.guests.forEach(g => { if(!GUESTS.has(g)) GUESTS.set(g, []); GUESTS.get(g).push(e); }));
  // a name counts as a guest when it's on more than one show, or the show notes name them too
  for(const [g, l] of [...GUESTS]){ const named = l.some(e => e.tags.some(t => t.toLowerCase() === g.toLowerCase()));
    if((l.length < 2 && !named) || /\b(accounts|advocate|agenda|adventure|update|special|show|night|callers?)$/i.test(g)){ GUESTS.delete(g); EPS.forEach(e => { if(e.guests.includes(g)) e.guests = e.guests.filter(x => x !== g); }); } }
  const c = new Map(); EPS.forEach(e => e.subjects.forEach(s => c.set(s, (c.get(s) || 0) + 1)));
  SUBJECTS = [...c.entries()].filter(([s, n]) => n >= 20 && !/^(open lines|hoagland)$/i.test(s)).sort((a, b) => b[1] - a[1]).map(([s]) => s);
  // drop anything in the queue or stars that no longer exists in the list
  state.queue = state.queue.filter(id => BY_ID.has(id));
}
const dated = () => EPS.filter(e => e.date && e.date.length === 10);
const chrono = list => list.slice().sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || a.id.localeCompare(b.id));
const progOf = e => PROGS[e.prog];

/* ================= Covers ================= */
const toneOf = e => { const p = progOf(e), h = hashStr(e.id); return [p.fill, mix(p.fill, '#000000', .22), mix(p.fill, '#ffffff', .1)][h % 3]; };
const motifURICache = new Map();
function motifURI(kind, colour, sw = 2.6){
  const k = kind + colour + sw; if(motifURICache.has(k)) return motifURICache.get(k);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90"><g fill="none" stroke="${colour}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${LINE_MOTIF[kind] || LINE_MOTIF.rings}</g></svg>`;
  const u = "url('data:image/svg+xml," + encodeURIComponent(svg) + "')"; motifURICache.set(k, u); return u;
}
function coverSmall(e){ return `<span class="cv" style="--c:${toneOf(e)};background-image:${motifURI(e.kind, progOf(e).line)}" aria-hidden="true"></span>`; }
function wrapWords(text, fs, max, lines){
  const words = String(text).split(/\s+/), cw = fs * .56, out = []; let cur = '';
  for(const w of words){ const t = cur ? cur + ' ' + w : w; if(t.length * cw > max && cur){ out.push(cur); cur = w; } else cur = t; }
  if(cur) out.push(cur);
  if(out.length > lines){ const keep = out.slice(0, lines); keep[lines - 1] = keep[lines - 1].replace(/\s*\S*$/, '') + '…'; return keep; }
  return out;
}
function headLines(text){
  for(const fs of [96, 82, 70, 60, 52, 46]){ const l = wrapWords(text, fs, 520, 3); if(!l[l.length - 1].endsWith('…') && l.every(x => x.length * fs * .56 <= 540)) return { fs, l }; }
  return { fs:46, l:wrapWords(text, 46, 520, 3) };
}
function coverSVG(e){
  const p = progOf(e), tone = toneOf(e), { fs, l } = headLines(e.head);
  const fam = `-apple-system, 'SF Pro Display', 'Helvetica Neue', Helvetica, Arial, sans-serif`;
  const y0 = 556 - (l.length - 1) * fs * 1.02;
  const no = e.pno ? `No. ${e.pno}` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" role="img" aria-label="${esc(e.head)}">
<rect width="600" height="600" fill="${tone}"/>
<g transform="translate(300 30) scale(2.9)" fill="none" stroke="${p.line}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" opacity=".95">${LINE_MOTIF[e.kind] || LINE_MOTIF.rings}</g>
<g font-family="${fam}" fill="#fff">
<text x="40" y="70" font-size="30" font-weight="700">${esc(p.short)}</text>
<text x="40" y="108" font-size="30" opacity=".72">${esc(niceDate(e.date))}</text>
${no ? `<text x="40" y="146" font-size="30" opacity=".72">${no}</text>` : ''}
${l.map((x, i) => `<text x="38" y="${(y0 + i * fs * 1.02).toFixed(0)}" font-size="${fs}" font-weight="800" letter-spacing="${(-fs * .03).toFixed(1)}">${esc(x)}</text>`).join('')}
</g></svg>`;
}
const coverBig = e => `<span class="cv-big">${coverSVG(e)}</span>`;
const pngCache = new Map();
function coverPNG(e, S = 512){
  const k = e.id + S; if(pngCache.has(k)) return pngCache.get(k);
  const pr = new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { try{ const c = document.createElement('canvas'); c.width = c.height = S; c.getContext('2d').drawImage(img, 0, 0, S, S); c.toBlob(b => b ? res(URL.createObjectURL(b)) : rej(), 'image/png'); }catch(x){ rej(x); } };
    img.onerror = rej;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(coverSVG(e).replace('<svg ', `<svg width="${S}" height="${S}" `));
  });
  pngCache.set(k, pr); return pr;
}
const sceneSVG = code => `<svg class="scene" viewBox="0 0 120 72" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${PROG_SCENE[SCENE_KEY[code]] || ''}</g></svg>`;

/* ================= Rows ================= */
function metaHTML(e){
  const bits = [`<span>${esc(niceDate(e.date))}</span>`];
  const p = posOf(e.id);
  if(isPlayed(e.id)) bits.push('<span>Played</span>');
  else if(inProgress(e.id) && p.d){ bits.push(`<span class="bar"><i style="width:${Math.min(100, p.t / p.d * 100).toFixed(0)}%"></i></span><span>${dur(p.d - p.t)} left</span>`); }
  else if(e.length) bits.push(`<span>${dur(e.length)}</span>`);
  if(saved.has(e.id)) bits.push(`<span aria-label="Downloaded">${IC.done}</span>`);
  else if(downloading.has(e.id)) bits.push(`<span>Downloading ${Math.round(downloading.get(e.id) * 100)}%</span>`);
  if(state.stars[e.id]) bits.push(`<span aria-label="Starred">${IC.starOn}</span>`);
  return bits.join('');
}
function rowHTML(e, opt = {}){
  const second = e.topic || (opt.noProg ? '' : progOf(e).name);
  const cls = ['row']; if(isPlayed(e.id)) cls.push('played'); if(audio.dataset.id === e.id) cls.push('playing');
  return `<li class="${cls.join(' ')}" data-id="${esc(e.id)}" data-act="ep">${coverSmall(e)}<div class="rt"><div class="r1">${esc(e.head)}</div>${second ? `<div class="r2">${esc(second)}</div>` : ''}<div class="r3">${metaHTML(e)}</div></div>
<button type="button" class="rp" data-act="playRow" aria-label="${audio.dataset.id === e.id && !audio.paused ? 'Pause' : 'Play'} ${esc(e.head)}">${audio.dataset.id === e.id && !audio.paused ? IC.pause : IC.play}</button></li>`;
}
// Long lists draw as you scroll
function fillList(ul, list, opt = {}){
  ul.innerHTML = ''; let n = 0;
  const more = () => { const chunk = list.slice(n, n + 50); n += chunk.length; ul.insertAdjacentHTML('beforeend', chunk.map(e => rowHTML(e, opt)).join('')); if(n < list.length) watch(); };
  const sentinel = document.createElement('li'); sentinel.style.height = '1px';
  const io = new IntersectionObserver(en => { if(en.some(x => x.isIntersecting)){ io.disconnect(); sentinel.remove(); more(); } }, { rootMargin:'800px' });
  const watch = () => { ul.appendChild(sentinel); io.observe(sentinel); };
  more();
}
function refreshRows(){
  for(const r of $$('.row[data-id]')){
    const e = byId(r.dataset.id); if(!e) continue;
    const m = r.querySelector('.r3'); if(m) m.innerHTML = metaHTML(e);
    r.classList.toggle('played', isPlayed(e.id)); r.classList.toggle('playing', audio.dataset.id === e.id);
    const b = r.querySelector('.rp'); if(b){ const on = audio.dataset.id === e.id && !audio.paused; b.innerHTML = on ? IC.pause : IC.play; b.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + e.head); }
  }
}

/* ================= Navigation: five tabs, each with its own stack of pages ================= */
const TABS = ['home','browse','search','queue','saved'];
const stacks = { home:[], browse:[], search:[], queue:[], saved:[] };
let curTab = 'home';
const rootOf = t => $(`.tab-root[data-tab="${t}"]`);
function makePage({ title, back, right = '', tinted = false, cls = '' }){
  const el = document.createElement('section'); el.className = 'page' + (tinted ? ' tinted' : '') + (cls ? ' ' + cls : '');
  el.innerHTML = `<header class="nav"><span class="nav-l">${back ? `<button type="button" class="back" data-act="back">${IC.back}<span>${esc(back)}</span></button>` : ''}</span><span class="nav-t">${esc(title)}</span><span class="nav-r">${right}</span></header><div class="scroll"></div>`;
  const sc = el.querySelector('.scroll');
  sc.addEventListener('scroll', () => el.classList.toggle('scrolled', sc.scrollTop > (tinted ? 150 : 38)), { passive:true });
  return { el, sc };
}
function push(page, tab = curTab){
  const st = stacks[tab], root = rootOf(tab), prev = st[st.length - 1];
  st.push(page); root.appendChild(page.el);
  if(prev){ page.el.classList.add('enter'); requestAnimationFrame(() => requestAnimationFrame(() => { page.el.classList.remove('enter'); prev.el.classList.add('under'); })); setTimeout(() => { if(prev.el.classList.contains('under')) prev.el.hidden = true; }, 460); }
}
function pop(tab = curTab){
  const st = stacks[tab]; if(st.length < 2) return;
  const top = st.pop(), prev = st[st.length - 1];
  prev.el.hidden = false; requestAnimationFrame(() => { prev.el.classList.remove('under'); top.el.classList.add('enter'); });
  setTimeout(() => top.el.remove(), 440);
  if(prev.refresh) prev.refresh();
}
function popToRoot(tab){ const st = stacks[tab]; while(st.length > 1){ st.pop().el.remove(); } const r = st[0]; r.el.hidden = false; r.el.classList.remove('under'); }
function showTab(t){
  if(t === curTab){ // tapping the current tab goes back to its first page, then to the top
    const st = stacks[t]; if(st.length > 1) popToRoot(t); else st[0].sc.scrollTo({ top:0, behavior:'smooth' });
    return;
  }
  curTab = t;
  TABS.forEach(x => { rootOf(x).hidden = x !== t; });
  $$('#tabbar button').forEach(b => { const on = b.dataset.go === t; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
  const top = stacks[t][stacks[t].length - 1]; if(top && top.refresh) top.refresh();
}
// swipe in from the left edge to go back, like any iPhone app
(function edgeSwipe(){
  let sx = 0, sy = 0, page = null, under = null, dx = 0, on = false;
  document.addEventListener('touchstart', ev => {
    const t = ev.touches[0], st = stacks[curTab];
    if(t.clientX > 24 || st.length < 2 || $('#player').classList.contains('on') || $('#sheet').classList.contains('on')) return;
    sx = t.clientX; sy = t.clientY; page = st[st.length - 1].el; under = st[st.length - 2].el; on = true; dx = 0;
  }, { passive:true });
  document.addEventListener('touchmove', ev => {
    if(!on) return; const t = ev.touches[0]; dx = Math.max(0, t.clientX - sx);
    if(Math.abs(t.clientY - sy) > 40 && dx < 20){ on = false; return; }
    under.hidden = false; page.style.transition = under.style.transition = 'none';
    page.style.transform = `translateX(${dx}px)`; under.style.transform = `translateX(${-28 + dx / innerWidth * 28}%)`;
  }, { passive:true });
  document.addEventListener('touchend', () => {
    if(!on) return; on = false;
    page.style.transition = under.style.transition = ''; page.style.transform = under.style.transform = '';
    if(dx > innerWidth * .3) pop(); else if(dx > 0) setTimeout(() => { if(under.classList.contains('under')) under.hidden = true; }, 420);
  });
})();

/* ================= Tonight (home) ================= */
function tonight(){
  const now = new Date(), md = String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  const all = dated(), exact = chrono(all.filter(e => e.date.slice(5) === md));
  if(exact.length) return { exact:true, list:exact };
  const doy = d => { const [m, dd] = d.slice(5).split('-').map(Number); return m * 31 + dd; }, t = doy('0000-' + md);
  const gap = e => { const g = Math.abs(doy(e.date) - t); return Math.min(g, 403 - g); };
  const best = all.slice().sort((a, b) => gap(a) - gap(b));
  const near = best.length ? chrono(all.filter(e => e.date.slice(5) === best[0].date.slice(5))) : [];
  return { exact:false, list:near };
}
function dailyPick(salt = 0){
  const d = dated(); if(!d.length) return null;
  return d[hashStr(new Date().toDateString() + salt) % d.length];
}
let pickSalt = 0;
function progTiles(){
  return `<div class="progs">${PROG_ORDER.map((c, i) => { const p = PROGS[c], l = EPS.filter(e => e.prog === c), ys = l.map(e => e.year).filter(Boolean).sort();
    const span = ys.length ? (ys[0] === ys[ys.length - 1] ? ys[0] : ys[0] + ' to ' + ys[ys.length - 1]) : '';
    return `<button type="button" class="prog${i === 0 ? ' wide' : ''}" data-act="prog" data-prog="${c}" style="--c:${p.fill};--l:${p.line}">${sceneSVG(c)}<b>${esc(p.name)}</b><span>${span}<br>${plural(l.length, 'show')}</span></button>`; }).join('')}</div>`;
}
function buildHome(){
  const pg = makePage({ title:'Tonight', right:`<button type="button" class="navbtn" data-act="settings" aria-label="Settings">${IC.gear}</button>` });
  pg.refresh = () => renderHome(pg);
  return pg;
}
function renderHome(pg){
  const sc = pg.sc, now = new Date();
  if(!EPS.length){ sc.innerHTML = `<h1 class="lt">Tonight</h1><div class="skel"></div><div class="skel"></div><div class="skel"></div>`; return; }
  const tn = tonight(), years = tn.list.map(e => e.year);
  const ys = [...new Set(years)];
  const ysTxt = ys.length > 1 ? ys.slice(0, -1).join(', ') + ' and ' + ys[ys.length - 1] : ys[0];
  const sub = tn.exact ? `${now.getDate()} ${MONTHS[now.getMonth()]}. Art was on air on this night in ${ysTxt}.` : `${now.getDate()} ${MONTHS[now.getMonth()]}. Nothing in the archive from tonight’s date, so here’s the nearest night, ${niceDate(tn.list[0].date, true)}.`;
  const last = state.last && byId(state.last), resume = last && inProgress(last.id) && audio.dataset.id !== last.id ? last : null;
  const q = state.queue.map(byId).filter(Boolean);
  const cont = chrono(Object.keys(state.pos).filter(id => inProgress(id) && id !== (resume && resume.id) && id !== audio.dataset.id).map(byId).filter(Boolean)).slice(0, 6);
  const pick = dailyPick(pickSalt);
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  sc.innerHTML = `
    <h1 class="lt">Tonight</h1>
    <p class="lt-sub">${esc(sub)}</p>
    ${ios && !standalone && !state.hideInstall ? `<div class="install"><div><b>Put it on your Home Screen</b>Tap ${IC.shareIOS} Share in Safari, then Add to Home Screen. It opens full screen and keeps playing with the phone locked.</div><button type="button" class="x" data-act="hideInstall" aria-label="Hide this">${IC.x}</button></div>` : ''}
    <div class="rail" role="list">${tn.list.map(e => `<button type="button" class="tn${tn.list.length === 1 ? ' tn-only' : ''}" role="listitem" data-act="ep" data-id="${esc(e.id)}">${coverBig(e)}<div class="tn-y">${esc(e.topic || e.head)}</div><div class="tn-s">${esc(progOf(e).name)}, ${esc(niceDate(e.date, true))}</div></button>`).join('')}</div>
    ${resume ? `<div class="sec"><button type="button" class="resume" data-act="play" data-id="${esc(resume.id)}">${coverSmall(resume)}<span><span class="k">Pick up where you left off</span><div class="t">${esc(resume.head)}</div><div class="s">${esc(niceDate(resume.date))}, ${dur(posOf(resume.id).d - posOf(resume.id).t)} left</div></span><span class="go" aria-hidden="true">${IC.play}</span></button></div>` : ''}
    ${q.length ? `<div class="sec"><div class="sec-h"><h2>Up Next</h2><button type="button" data-act="tab" data-tab="queue">See all ${q.length}</button></div><ul class="list" id="homeQ"></ul></div>` : ''}
    ${cont.length ? `<div class="sec"><div class="sec-h"><h2>Still listening</h2></div><ul class="list" id="homeC"></ul></div>` : ''}
    <div class="sec"><div class="sec-h"><h2>The programmes</h2></div>${progTiles()}</div>
    ${pick ? `<div class="sec"><div class="sec-h"><h2>From the archive</h2><button type="button" data-act="anotherPick">Another night</button></div><ul class="list" id="homeP"></ul></div>` : ''}
    <div class="sec"><div class="group"><button type="button" class="gi" data-act="about"><span>About Art Bell</span><span class="v">›</span></button></div></div>`;
  if(q.length) fillList($('#homeQ', sc), q.slice(0, 3));
  if(cont.length) fillList($('#homeC', sc), cont);
  if(pick) fillList($('#homeP', sc), [pick]);
}

/* ================= Browse ================= */
function buildBrowse(){
  const pg = makePage({ title:'Browse' }); let mode = 'progs';
  pg.render = () => {
    pg.sc.innerHTML = `<h1 class="lt">Browse</h1><p class="lt-sub">${EPS.length ? plural(EPS.length, 'show') + ', from ' + chrono(dated())[0].year + ' to ' + chrono(dated()).pop().year : ''}</p>
      <div class="seg" role="tablist">${[['progs','Programmes'],['years','Years'],['guests','Guests']].map(([k, l]) => `<button type="button" role="tab" data-mode="${k}" class="${mode === k ? 'on' : ''}" aria-selected="${mode === k}">${l}</button>`).join('')}</div><div class="bw"></div>`;
    const box = $('.bw', pg.sc);
    if(mode === 'progs') box.innerHTML = progTiles();
    if(mode === 'years') box.innerHTML = yearsGrid();
    if(mode === 'guests') guestList(box);
  };
  pg.sc.addEventListener('click', ev => { const b = ev.target.closest('[data-mode]'); if(b){ mode = b.dataset.mode; pg.render(); } });
  pg.refresh = () => { if(!pg.sc.firstChild) pg.render(); };
  return pg;
}
function yearsGrid(){
  const c = {}; dated().forEach(e => { (c[e.year] = c[e.year] || { n:0 }); c[e.year].n++; c[e.year][e.prog] = (c[e.year][e.prog] || 0) + 1; });
  return `<div class="years">${Object.keys(c).sort().map(y => `<button type="button" class="yr" data-act="year" data-year="${y}"><b>${y}</b><span>${plural(c[y].n, 'show')}</span><span class="strip">${PROG_ORDER.filter(p => c[y][p]).map(p => `<i style="flex:${c[y][p]};background:${PROGS[p].fill}"></i>`).join('')}</span></button>`).join('')}</div>`;
}
const surname = g => { const w = g.replace(/,?\s+(jr|sr|ii|iii)\.?$/i, '').split(' '); return (w[w.length - 1] + ' ' + g).toLowerCase(); };
function guestList(box){
  box.innerHTML = `<div class="filter">${IC.mag}<input type="search" placeholder="Find a guest" aria-label="Find a guest" autocomplete="off" autocorrect="off"></div><div class="gls"></div>`;
  const all = [...GUESTS.keys()].sort((a, b) => surname(a).localeCompare(surname(b)));
  const draw = q => {
    q = q.trim().toLowerCase(); let html = '', letter = '';
    for(const g of all){
      if(q && !g.toLowerCase().includes(q)) continue;
      const L = surname(g)[0].toUpperCase();
      if(L !== letter && !q){ letter = L; html += `<div class="alpha">${esc(/[A-Z]/.test(L) ? L : '#')}</div>`; }
      html += `<button type="button" class="gl" data-act="guest" data-guest="${esc(g)}">${esc(g)}<span>${GUESTS.get(g).length}</span></button>`;
    }
    $('.gls', box).innerHTML = html || `<div class="empty"><b>No guest by that name</b>Try part of a surname, or search every show instead.</div>`;
  };
  $('input', box).addEventListener('input', ev => draw(ev.target.value)); draw('');
}

/* Programme, year, guest and subject pages */
function listPage({ title, back, head = '', list, chipsFor, noProg, tinted, style = '' }){
  const pg = makePage({ title, back, tinted });
  if(style) pg.el.setAttribute('style', style);
  let filter = '';
  pg.render = () => {
    const shown = filter ? list.filter(e => chipsFor.match(e, filter)) : list;
    pg.sc.innerHTML = head + (chipsFor ? `<div class="chips">${chipsFor.chips(filter)}</div>` : '') +
      `<div class="listbar"><span>${plural(shown.length, 'show')}, oldest first</span>${shown.length ? `<button type="button" data-act="playAll">${IC.play}Play in order</button>` : ''}</div><ul class="list"></ul>`;
    fillList($('.list', pg.sc), shown, { noProg });
    pg.current = shown;
  };
  pg.sc.addEventListener('click', ev => { const c = ev.target.closest('[data-chip]'); if(c){ filter = c.dataset.chip === filter ? '' : c.dataset.chip; const y = pg.sc.scrollTop; pg.render(); pg.sc.scrollTop = y; } });
  pg.refresh = refreshRows;
  pg.render();
  return pg;
}
function openProg(code){
  const p = PROGS[code], list = chrono(EPS.filter(e => e.prog === code)), yrs = [...new Set(list.map(e => e.year).filter(Boolean))];
  const head = `<div class="ph" style="--c:${p.fill};--l:${p.line}">${sceneSVG(code)}<h1>${esc(p.name)}</h1><p>${esc(p.about)}</p><div class="facts">${yrs.length > 1 ? yrs[0] + ' to ' + yrs[yrs.length - 1] : yrs[0] || ''}. ${plural(list.length, 'show')} in the archive.</div></div>`;
  push(listPage({ title:p.name, back:backLabel(), head, list, noProg:true, tinted:true,
    chipsFor: yrs.length > 1 ? { chips:f => yrs.map(y => `<button type="button" class="chip${f === y ? ' on' : ''}" data-chip="${y}">${y}</button>`).join(''), match:(e, y) => e.year === y } : null }));
}
function openYear(y){
  const list = chrono(EPS.filter(e => e.year === y)), progs = PROG_ORDER.filter(c => list.some(e => e.prog === c));
  push(listPage({ title:y, back:backLabel(), head:`<h1 class="lt">${esc(y)}</h1><p class="lt-sub">${plural(list.length, 'show')} that year.</p>`, list,
    chipsFor: progs.length > 1 ? { chips:f => progs.map(c => `<button type="button" class="chip${f === c ? ' on' : ''}" data-chip="${c}" style="--c:${PROGS[c].fill}"><i></i>${esc(PROGS[c].short)}<small>${list.filter(e => e.prog === c).length}</small></button>`).join(''), match:(e, c) => e.prog === c } : null }));
}
function openGuest(g){
  const list = chrono(GUESTS.get(g) || []);
  const first = list.find(e => e.date), last = list.slice().reverse().find(e => e.date);
  const span = first && last && first.year !== last.year ? `On the show from ${first.year} to ${last.year}.` : first ? `On the show in ${first.year}.` : '';
  push(listPage({ title:g, back:backLabel(), head:`<h1 class="lt">${esc(g)}</h1><p class="lt-sub">${plural(list.length, 'show')}. ${span}</p>`, list }));
}
function openSubject(s){
  const l = s.toLowerCase(), list = chrono(EPS.filter(e => e.subjects.some(x => x.toLowerCase() === l) || e.tags.some(x => x.toLowerCase() === l)));
  push(listPage({ title:s, back:backLabel(), head:`<h1 class="lt">${esc(s)}</h1><p class="lt-sub">${plural(list.length, 'show')} where it comes up.</p>`, list }));
}
function backLabel(){ const st = stacks[curTab], top = st[st.length - 1]; const t = top && top.el.querySelector('.nav-t').textContent; return t && t.length < 16 ? t : 'Back'; }

/* ================= Search ================= */
const ALIASES = [['bigfoot','sasquatch','yeti','skunk ape','cryptozoolog'],['ufo','ufos','flying saucer','saucer','uap'],['ghost','ghosts','haunting','haunted','poltergeist'],['remote viewing','remote viewer'],['area 51','groom lake','dreamland'],['nde','near-death','near death']];
function searchEps(raw){
  const years = [];
  const q = raw.toLowerCase().replace(/[’‘]/g, "'").replace(/(^|\s)'?((?:19[89]\d|20[01]\d)|9\d)(?=\s|$)/g, (m, sp, y) => { years.push(y.length === 2 ? '19' + y : y); return ' '; }).trim();
  const terms = q.split(/\s+/).filter(Boolean);
  if(!terms.length && !years.length) return [];
  if(terms.length > 1){ const ph = terms.join(' '), hit = EPS.filter(e => (!years.length || years.includes(e.year)) && e.hay.includes(ph)); if(hit.length) return chrono(hit); }
  return chrono(EPS.filter(e => (!years.length || years.includes(e.year)) && terms.every(t => { const g = ALIASES.find(a => a.includes(t)); return g ? g.some(a => e.hay.includes(a)) : e.hay.includes(t); })));
}
function buildSearch(){
  const pg = makePage({ title:'Search' });
  pg.sc.innerHTML = `<h1 class="lt">Search</h1><div class="searchbar"><div class="in">${IC.mag}<input type="search" enterkeyhint="search" placeholder="Guests, subjects, dates" aria-label="Search every show" autocomplete="off" autocorrect="off"><button type="button" class="x" hidden aria-label="Clear">${IC.x}</button></div></div><div class="res"></div>`;
  const inp = $('input', pg.sc), res = $('.res', pg.sc), clr = $('.x', pg.sc);
  let t;
  const run = () => {
    const v = inp.value.trim(); clr.hidden = !v;
    if(!v){
      res.innerHTML = (state.searches.length ? `<div class="sec" style="margin-top:6px"><div class="sec-h"><h2>Recent</h2><button type="button" data-act="clearSearches">Clear</button></div><div class="tags">${state.searches.map(s => `<button type="button" class="chip" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : '') +
        `<div class="sec" style="margin-top:${state.searches.length ? 28 : 6}px"><div class="sec-h"><h2>Subjects</h2></div><div class="tags">${SUBJECTS.slice(0, 40).map(s => `<button type="button" class="chip" data-subject="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>`;
      return;
    }
    const list = searchEps(v);
    res.innerHTML = list.length ? `<div class="count">${plural(list.length, 'show')}, oldest first</div><ul class="list"></ul>` : `<div class="empty"><b>Nothing for “${esc(v)}”</b>Check the spelling, or try a surname, a subject like Bigfoot, or a year like 1997.</div>`;
    if(list.length) fillList($('.list', res), list);
  };
  const remember = () => { const v = inp.value.trim(); if(v.length < 2) return; state.searches = [v].concat(state.searches.filter(x => x.toLowerCase() !== v.toLowerCase())).slice(0, 8); save(); };
  inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 160); });
  inp.addEventListener('keydown', ev => { if(ev.key === 'Enter'){ inp.blur(); remember(); run(); } });
  res.addEventListener('click', ev => { if(ev.target.closest('.row')) remember(); const c = ev.target.closest('[data-q]'); if(c){ inp.value = c.dataset.q; run(); } });
  clr.onclick = () => { inp.value = ''; run(); inp.focus(); };
  pg.sc.addEventListener('touchstart', () => { if(document.activeElement === inp) inp.blur(); }, { passive:true });
  pg.refresh = () => { if(!res.firstChild) run(); else refreshRows(); };
  pg.run = run; pg.input = inp;
  return pg;
}

/* ================= Up Next ================= */
function buildQueue(){
  const pg = makePage({ title:'Up Next' });
  pg.refresh = () => {
    const q = state.queue.map(byId).filter(Boolean), now = byId(audio.dataset.id);
    pg.sc.innerHTML = `<h1 class="lt">Up Next</h1>
      ${now ? `<p class="lt-sub">Now playing: ${esc(now.head)}, ${esc(niceDate(now.date))}.</p>` : '<p class="lt-sub">Shows you line up play one after another.</p>'}
      ${q.length ? `<div class="listbar"><span>${plural(q.length, 'show')}, ${dur(q.reduce((a, e) => a + (e.length || 0), 0))}</span><button type="button" data-act="clearQueue">Clear</button></div><ul class="list" id="qlist">${q.map(e => qRow(e)).join('')}</ul>`
        : `<div class="empty"><b>Nothing lined up</b>Open any show and choose Play Next or Play Last.</div>`}
      <div class="sec"><div class="toggle-row"><div>When Up Next runs out<small>Carry on with the next night of the same programme</small></div><button type="button" class="sw" role="switch" aria-checked="${state.settings.keepPlaying}" data-act="setting" data-key="keepPlaying" aria-label="Keep playing the next night"></button></div></div>`;
  };
  pg.sc.addEventListener('pointerdown', ev => { const h = ev.target.closest('.qbtn.grip'); if(h) startDrag(ev, h.closest('.row'), pg); });
  return pg;
}
function qRow(e){
  return `<li class="row qrow" data-id="${esc(e.id)}" data-act="ep">${coverSmall(e)}<div class="rt"><div class="r1">${esc(e.head)}</div><div class="r3">${metaHTML(e)}</div></div>
<button type="button" class="qbtn" data-act="unqueue" aria-label="Remove ${esc(e.head)} from Up Next">${IC.x}</button><span class="qbtn grip" aria-label="Drag to reorder">${IC.grip}</span></li>`;
}
function startDrag(ev, row, pg){
  ev.preventDefault();
  const ul = row.parentElement, rows = [...ul.children], h = row.offsetHeight, start = ev.clientY, from = rows.indexOf(row);
  let to = from; row.classList.add('dragging'); row.style.transition = 'none';
  const move = e => {
    const dy = e.clientY - start; row.style.transform = `translateY(${dy}px)`;
    to = Math.max(0, Math.min(rows.length - 1, from + Math.round(dy / h)));
    rows.forEach((r, i) => { if(r === row) return; let s = 0; if(from < to && i > from && i <= to) s = -h; if(from > to && i < from && i >= to) s = h; r.style.transition = 'transform .2s'; r.style.transform = s ? `translateY(${s}px)` : ''; });
  };
  const up = () => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    const [id] = state.queue.splice(from, 1); state.queue.splice(to, 0, id); save(); pg.refresh();
  };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function updateBadge(){ const b = $('#tabbar .badge'); b.hidden = !state.queue.length; b.textContent = state.queue.length > 99 ? '99+' : state.queue.length; }
function queueAdd(e, where){
  state.queue = state.queue.filter(x => x !== e.id);
  if(where === 'next') state.queue.unshift(e.id); else state.queue.push(e.id);
  save(); updateBadge(); toast(where === 'next' ? 'Plays next' : 'Added to the end of Up Next');
}

/* ================= Saved ================= */
function buildSaved(){
  const pg = makePage({ title:'Saved' }); let mode = 'dl';
  pg.refresh = async () => {
    const dls = chrono([...saved].map(byId).filter(Boolean)), stars = chrono(Object.keys(state.stars).map(byId).filter(Boolean));
    const going = [...downloading.keys()].map(byId).filter(Boolean);
    pg.sc.innerHTML = `<h1 class="lt">Saved</h1><p class="lt-sub">${storageText()}</p>
      <div class="seg" role="tablist"><button type="button" role="tab" data-mode="dl" class="${mode === 'dl' ? 'on' : ''}">Downloads</button><button type="button" role="tab" data-mode="star" class="${mode === 'star' ? 'on' : ''}">Starred</button></div>
      <ul class="list"></ul><div class="foot"></div>`;
    const list = mode === 'dl' ? chrono(going.concat(dls.filter(e => !downloading.has(e.id)))) : stars;
    if(list.length) fillList($('.list', pg.sc), list);
    else $('.foot', pg.sc).innerHTML = mode === 'dl' ? `<div class="empty"><b>No downloads yet</b>Downloaded shows play with no signal, on the coach or the Tube. Open a show and tap Download.</div>`
      : `<div class="empty"><b>No starred shows</b>Star the nights you want to come back to. They’ll be kept here.</div>`;
  };
  pg.sc.addEventListener('click', ev => { const b = ev.target.closest('[data-mode]'); if(b){ mode = b.dataset.mode; pg.refresh(); } });
  return pg;
}
let usage = '';
function storageText(){
  const n = saved.size;
  return n ? `${plural(n, 'show')} on this phone${usage ? ', using ' + usage : ''}.` : 'Downloads and starred shows.';
}
function measure(){ if(navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(x => { usage = x.usage ? mb(x.usage) : ''; }).catch(() => {}); }

/* ================= Downloads (kept in this phone's storage) ================= */
const db = {
  _p:null,
  open(){ if(this._p) return this._p; this._p = new Promise((res, rej) => { try{ const r = indexedDB.open('abr-audio', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }catch(e){ rej(e); } }); return this._p; },
  async tx(mode, fn){ const d = await this.open(); return new Promise((res, rej) => { const t = d.transaction('files', mode); const r = fn(t.objectStore('files')); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); },
  get(k){ return this.tx('readonly', s => s.get(k)); }, put(k, v){ return this.tx('readwrite', s => s.put(v, k)); },
  del(k){ return this.tx('readwrite', s => s.delete(k)); }, keys(){ return this.tx('readonly', s => s.getAllKeys()); }
};
let saved = new Set();
const downloading = new Map();
async function download(e){
  if(saved.has(e.id) || downloading.has(e.id)) return;
  if(!navigator.onLine){ toast('No signal. Try again when you’re back online.'); return; }
  downloading.set(e.id, 0); refreshAll(); toast('Downloading. You can keep browsing.');
  try{ navigator.storage && navigator.storage.persist && navigator.storage.persist(); }catch(x){}
  const sources = [{ item:e.item, file:e.file }].concat(e.alts);
  for(const s of sources){
    try{
      const r = await fetch(fileUrl(s.item, s.file), { mode:'cors' }); if(!r.ok) throw new Error(r.status);
      const total = +r.headers.get('content-length') || e.size || 0; let blob;
      if(r.body && r.body.getReader){
        const rd = r.body.getReader(), parts = []; let got = 0, lastDraw = 0;
        for(;;){ const { done, value } = await rd.read(); if(done) break; parts.push(value); got += value.length;
          if(total){ downloading.set(e.id, got / total); if(Date.now() - lastDraw > 700){ lastDraw = Date.now(); refreshRows(); syncSheetDl(e); } } }
        blob = new Blob(parts, { type:'audio/mpeg' });
      } else blob = await r.blob();
      await db.put(e.id, blob); saved.add(e.id); downloading.delete(e.id); measure();
      toast('Downloaded. It plays without signal now.'); refreshAll(); return;
    }catch(x){ /* try the next copy */ }
  }
  downloading.delete(e.id); refreshAll();
  toast('That download didn’t finish. The phone may be full, or the signal dropped.', 3600);
}
async function removeDownload(e){ try{ await db.del(e.id); }catch(x){} saved.delete(e.id); measure(); refreshAll(); toast('Download removed'); }

/* ================= Sheets ================= */
const sheet = $('#sheet'), scrim = $('#scrim');
let sheetFor = null;
function openSheet(html, { tall = false, onClose } = {}){
  sheet.querySelector('.sh-body').innerHTML = html; sheet.classList.toggle('tall', tall);
  sheet.querySelector('.sh-body').scrollTop = 0;
  scrim.hidden = false; sheet.setAttribute('aria-hidden', 'false'); sheet._onClose = onClose;
  requestAnimationFrame(() => { scrim.classList.add('on'); sheet.classList.add('on'); });
}
function closeSheet(){
  if(!sheet.classList.contains('on')) return;
  scrim.classList.remove('on'); sheet.classList.remove('on'); sheet.setAttribute('aria-hidden', 'true'); sheetFor = null;
  setTimeout(() => { if(!sheet.classList.contains('on')) scrim.hidden = true; }, 380);
  if(sheet._onClose) sheet._onClose();
}
scrim.addEventListener('click', closeSheet);
// pull the sheet down to close it
(function(){
  let y0 = 0, dy = 0, on = false;
  sheet.addEventListener('touchstart', ev => { const body = sheet.querySelector('.sh-body'); if(ev.target.closest('.sh-grab') || body.scrollTop <= 0){ on = true; y0 = ev.touches[0].clientY; dy = 0; } }, { passive:true });
  sheet.addEventListener('touchmove', ev => { if(!on) return; dy = ev.touches[0].clientY - y0; if(dy > 0 && (ev.target.closest('.sh-grab') || sheet.querySelector('.sh-body').scrollTop <= 0)){ sheet.style.transition = 'none'; sheet.style.transform = `translateY(${dy}px)`; } }, { passive:true });
  sheet.addEventListener('touchend', () => { if(!on) return; on = false; sheet.style.transition = ''; sheet.style.transform = ''; if(dy > 110) closeSheet(); });
})();

function epSheet(e){
  sheetFor = e.id;
  const p = posOf(e.id), cur = audio.dataset.id === e.id, playing = cur && !audio.paused;
  const playLabel = playing ? 'Pause' : cur ? 'Resume' : inProgress(e.id) ? `Resume, ${dur(p.d - p.t)} left` : isPlayed(e.id) ? 'Play again' : 'Play';
  const subj = [...new Set(e.subjects.concat(e.tags.filter(t => !e.guests.includes(t))))].slice(0, 16);
  const facts = [progOf(e).name + (e.pno ? `, show ${e.pno.toLocaleString('en-GB')}` : ''), niceDate(e.date, true), [dur(e.length), e.size ? mb(e.size) : ''].filter(Boolean).join(', ')].filter(Boolean);
  openSheet(`<div class="ep">
    <div class="ep-top">${coverBig(e)}<div><div class="ep-k">${esc(progOf(e).name)}</div><h2 class="ep-h">${esc(e.head)}</h2>${e.topic ? `<div class="ep-p">${esc(e.topic)}</div>` : ''}</div></div>
    <button type="button" class="ep-play" data-act="play" data-id="${esc(e.id)}">${playing ? IC.pause : IC.play}${esc(playLabel)}</button>
    <div class="ep-acts">
      <button type="button" data-act="qmenu" data-id="${esc(e.id)}">${IC.queue}${state.queue.includes(e.id) ? 'In Up Next' : 'Up Next'}</button>
      <button type="button" data-act="dl" data-id="${esc(e.id)}" class="dlb">${dlLabel(e)}</button>
      <button type="button" data-act="star" data-id="${esc(e.id)}" class="${state.stars[e.id] ? 'on' : ''}">${state.stars[e.id] ? IC.starOn + 'Starred' : IC.star + 'Star'}</button>
      <button type="button" data-act="played" data-id="${esc(e.id)}">${IC.check}${isPlayed(e.id) ? 'Unplayed' : 'Played'}</button>
    </div>
    ${e.guests.length ? `<div class="ep-sec"><h3>Guests</h3><div class="tags">${e.guests.map(g => `<button type="button" class="chip" data-act="guest" data-guest="${esc(g)}">${esc(g)}</button>`).join('')}</div></div>` : ''}
    ${subj.length ? `<div class="ep-sec"><h3>What comes up</h3><div class="tags">${subj.map(s => `<button type="button" class="chip" data-act="subject" data-subject="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : ''}
    <div class="ep-sec mo-box" hidden><h3>Jump to</h3><div class="mos"></div></div>
    <div class="ep-sec"><h3>About this recording</h3><div class="ep-facts">${facts.map(esc).join('<br>')}<br>${esc(e.title)}</div></div>
    <div class="ep-sec"><div class="tags"><button type="button" class="chip" data-act="prog" data-prog="${e.prog}">More ${esc(progOf(e).short)}</button>${e.year ? `<button type="button" class="chip" data-act="year" data-year="${e.year}">More from ${e.year}</button>` : ''}</div></div>
  </div>`, { tall:true });
  loadMoments().then(() => {
    if(sheetFor !== e.id) return; const m = momentsFor(e); if(!m) return;
    const box = $('.mo-box', sheet); box.hidden = false;
    $('.mos', box).innerHTML = momentsHTML(e, m);
  });
}
const dlLabel = e => saved.has(e.id) ? IC.done + 'Downloaded' : downloading.has(e.id) ? IC.dl + Math.round(downloading.get(e.id) * 100) + '%' : IC.dl + 'Download';
function syncSheetDl(e){ if(sheetFor === e.id){ const b = $('.dlb', sheet); if(b) b.innerHTML = dlLabel(e); } }
function momentsHTML(e, m){
  return Object.entries(m).sort((a, b) => a[1][0] - b[1][0]).map(([label, ts]) => `<div class="mo"><b>${esc(label)}</b>${ts.slice(0, 6).map(t => `<button type="button" data-act="jump" data-id="${esc(e.id)}" data-t="${t}" aria-label="Jump to ${esc(label)} at ${clock(t)}">${clock(t)}</button>`).join('')}</div>`).join('');
}
function menuSheet(title, items){
  openSheet(`${title ? `<div class="sh-title">${esc(title)}</div>` : ''}<div class="group menu">${items.map((it, i) => `<button type="button" class="gi${it.danger ? ' danger' : ''}${it.on ? ' on' : ''}" data-mi="${i}"><span class="l">${it.icon || ''}${esc(it.label)}</span>${it.value ? `<span class="v">${esc(it.value)}</span>` : ''}</button>`).join('')}</div>`);
  sheet.querySelector('.sh-body').onclick = ev => { const b = ev.target.closest('[data-mi]'); if(!b) return; sheet.querySelector('.sh-body').onclick = null; const it = items[+b.dataset.mi]; closeSheet(); setTimeout(() => it.run(), 60); };
}
function choiceSheet(title, opts, cur, pick){
  openSheet(`<div class="sh-title">${esc(title)}</div><div class="group menu choice">${opts.map(([v, l], i) => `<button type="button" class="gi${v === cur ? ' on' : ''}" data-ci="${i}"><span>${esc(l)}</span></button>`).join('')}</div>`);
  sheet.querySelector('.sh-body').onclick = ev => { const b = ev.target.closest('[data-ci]'); if(!b) return; sheet.querySelector('.sh-body').onclick = null; pick(opts[+b.dataset.ci][0]); closeSheet(); };
}

/* ================= Settings and About ================= */
function settingsSheet(){
  const s = state.settings, segs = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button type="button" data-act="setting" data-key="${key}" data-val="${v}" class="${String(s[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const sync = store.get('abr-sync', {});
  openSheet(`<div class="sh-title">Settings</div>
    <div class="group-h">Appearance</div>
    <div class="group"><div class="gi">${segs('theme', [['dark','Dark'],['light','Light'],['auto','Auto']])}</div></div>
    <div class="group-f">Auto follows your iPhone. Text size follows Settings › Display & Brightness › Text Size.</div>
    <div class="group-h">Skip buttons</div>
    <div class="group"><div class="gi"><span>Back</span>${segs('back', [[10,'10s'],[15,'15s'],[30,'30s']])}</div><div class="gi"><span>Forward</span>${segs('fwd', [[15,'15s'],[30,'30s'],[60,'60s']])}</div></div>
    <div class="group-h">Playing</div>
    <div class="group">
      <div class="gi"><span>Carry on to the next night</span><button type="button" class="sw" role="switch" aria-checked="${s.keepPlaying}" data-act="setting" data-key="keepPlaying" aria-label="Carry on to the next night"></button></div>
      <div class="gi"><span>Go back 10 seconds after a long pause</span><button type="button" class="sw" role="switch" aria-checked="${s.rewind}" data-act="setting" data-key="rewind" aria-label="Go back 10 seconds after a long pause"></button></div>
    </div>
    <div class="group-h">Downloads</div>
    <div class="group"><div class="gi"><span>On this phone</span><span class="v">${saved.size ? plural(saved.size, 'show') + (usage ? ', ' + usage : '') : 'None'}</span></div>${saved.size ? `<button type="button" class="gi danger" data-act="removeAll">Remove all downloads</button>` : ''}</div>
    <div class="group-h">Sync with GitHub</div>
    <div class="group">
      <label class="gi"><span>Token</span><input type="password" id="syncTok" placeholder="Gist access token" value="${esc(sync.token || '')}" autocomplete="off"></label>
      <button type="button" class="gi" data-act="syncNow"><span>Sync now</span><span class="v" id="syncSt">${sync.at ? 'Last synced ' + new Date(sync.at).toLocaleString('en-GB', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }) : ''}</span></button>
    </div>
    <div class="group-f">Keeps your stars, progress and Up Next in a private gist on your GitHub account, so another phone or computer can pick them up. The token needs the Gists permission only.</div>
    <div class="group"><button type="button" class="gi" data-act="about"><span>About Art Bell</span><span class="v">›</span></button></div>
    <div class="group-f">${plural(EPS.length, 'show')}. Audio streams from the Internet Archive; nothing is copied here.</div>`, { tall:true });
  const tok = $('#syncTok'); tok.addEventListener('change', () => { const c = store.get('abr-sync', {}); c.token = tok.value.trim(); if(!c.token) delete c.gist; store.set('abr-sync', c); });
}
function applyTheme(){
  let t = state.settings.theme; if(t === 'auto') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  $('meta[name="theme-color"]').content = t === 'light' ? '#ffffff' : '#000000';
}
matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme);
function openAbout(){
  const first = chrono(dated())[0];
  const pg = makePage({ title:'Art Bell', back:backLabel() });
  pg.sc.innerHTML = `<div class="about">
    <div class="name">Art Bell</div><div class="dates">17 June 1945 to 13 April 2018</div>
    <p>For years, millions of people stayed up into the small hours with one voice from a desert town in Nevada. He took every caller seriously, let the strangest stories breathe, and made the night feel a little less lonely.</p>
    <h3>The man</h3>
    <p>Art Bell came to talk radio the long way round: a ham radio operator from the age of 13, an Air Force medic, then two decades as a DJ and engineer at stations across the world, from Okinawa to Anchorage.</p>
    <p>In 1978 he began a late-night call-in show on KDWN in Las Vegas. Ten years later he renamed it Coast to Coast AM and moved it into his own home in Pahrump, broadcasting from what he called the Kingdom of Nye.</p>
    <p>Over time the politics gave way to the unexplained: UFOs, ghosts, prophecy, remote viewing, time travel. Art’s gift was to open the phone lines and listen. He was curious, funny, sceptical when he needed to be, and never cruel. He retired and came back several times, and kept returning to the microphone until 2015.</p>
    <p>The Radio Hall of Fame inducted him in 2008. He died at home in Pahrump on 13 April 2018, aged 72.</p>
    <h3>This app</h3>
    <p>Every recording here is Art’s own, from collections that listeners have kept on the Internet Archive. Fill-in hosts and re-runs are left out.</p>
  </div>${first ? `<div class="sec"><div class="sec-h"><h2>Where the archive begins</h2></div><ul class="list"></ul></div>` : ''}`;
  if(first) fillList($('.list', pg.sc), [first]);
  pg.refresh = refreshRows;
  push(pg);
}

/* ================= Topic times (moments) ================= */
let MOMENTS = null, momentsP = null;
const loadMoments = () => momentsP || (momentsP = fetch('moments.json').then(r => r.ok ? r.json() : null).then(j => (MOMENTS = (j && j.dates) || {})).catch(() => (MOMENTS = {})));
function momentsFor(e){
  if(!MOMENTS || !e || !e.date) return null;
  const opts = MOMENTS[e.date]; if(!opts || !opts.length) return null;
  const len = (audio.dataset.id === e.id && audio.duration) || e.length || (posOf(e.id) && posOf(e.id).d) || 0;
  const fit = opts.find(o => o.len && len && Math.abs(o.len - len) / o.len < .04);   // times only hold for the same recording
  return fit && Object.keys(fit.m).length ? fit.m : null;
}

/* ================= The player ================= */
const audio = $('#audio'), player = $('#player'), seek = $('#seek');
let blobUrl = null, sleepAt = 0, sleepEnd = false, pausedAt = 0, lastSave = 0, lastPS = 0;
const altTried = new Map();
const current = () => byId(audio.dataset.id);
async function load(e, autoplay, at){
  if(autoplay && !navigator.onLine && !saved.has(e.id)){ toast('That show isn’t downloaded, and there’s no signal. It’ll play when you’re back online.', 3600); return; }
  if(audio.dataset.id && audio.dataset.id !== e.id) persist();
  if(blobUrl){ URL.revokeObjectURL(blobUrl); blobUrl = null; }
  audio.dataset.id = e.id; altTried.delete(e.id);
  let src = streamUrl(e);
  if(saved.has(e.id)){ try{ const b = await db.get(e.id); if(b){ blobUrl = URL.createObjectURL(b); src = blobUrl; } }catch(x){} }
  audio.src = src; audio.playbackRate = state.settings.speed;
  const p = posOf(e.id), start = at != null ? at : (p && !isPlayed(e.id) ? p.t : 0);
  audio.addEventListener('loadedmetadata', () => { if(start && start < audio.duration - 5) audio.currentTime = start; audio.playbackRate = state.settings.speed; }, { once:true });
  state.queue = state.queue.filter(x => x !== e.id); updateBadge();
  state.last = e.id; state.recent = [e.id].concat(state.recent.filter(x => x !== e.id)).slice(0, 60); save();
  drawPlayer(e); setMeta(e);
  if(autoplay){ setBusy(true); audio.play().catch(() => { setBusy(false); toast('Tap play to start'); }); }
  syncPP(); refreshRows();
}
function drawPlayer(e){
  const p = progOf(e), bg = mix(toneOf(e), '#000000', .38);
  player.style.setProperty('--pbg', bg); player.style.setProperty('--pfg', '#fff');
  $('.pl-cover').innerHTML = coverSVG(e);
  $('.pl-title').textContent = e.topic || e.head;
  $('.pl-sub').textContent = `${e.topic ? e.head + '. ' : ''}${p.name}, ${niceDate(e.date, true)}`;
  $('#mini').hidden = false;
  $('.mini-cv').innerHTML = coverSmall(e); $('.mini-t').textContent = e.head; $('.mini-s').textContent = `${p.short}, ${niceDate(e.date)}`;
  $('#momentsBtn').hidden = true;
  loadMoments().then(() => { if(audio.dataset.id === e.id) $('#momentsBtn').hidden = !momentsFor(e); });
  syncSpeed(); syncSleep(); updateTimes();
  document.body.classList.add('has-mini');
}
function setBusy(on){ $('.pl-pp').classList.toggle('loading', on); }
function syncPP(){
  const paused = audio.paused, ic = paused ? IC.play : IC.pause;
  $('.pl-pp').innerHTML = ic; $('.pl-pp').setAttribute('aria-label', paused ? 'Play' : 'Pause');
  $('#miniPP').innerHTML = ic; $('#miniPP').setAttribute('aria-label', paused ? 'Play' : 'Pause');
  player.classList.toggle('paused', paused);
  if('mediaSession' in navigator) navigator.mediaSession.playbackState = paused ? 'paused' : 'playing';
}
function toggle(){ const e = current(); if(!e) return; if(audio.paused){ audio.play().catch(() => toast('That show won’t start just now. Try again in a moment.')); } else audio.pause(); }
function skip(s){ if(!current()) return; audio.currentTime = Math.max(0, Math.min((audio.duration || 1e9) - 1, audio.currentTime + s)); updateTimes(); }
function persist(){ const id = audio.dataset.id; if(!id || !audio.duration) return; const prev = state.pos[id] || {}; state.pos[id] = { t:Math.floor(audio.currentTime), d:Math.floor(audio.duration), at:Date.now(), done:prev.done && audio.currentTime < 60 ? true : undefined }; if(!state.pos[id].done) delete state.pos[id].done; save(); }
let scrubbing = false;
function updateTimes(){
  const d = audio.duration || (current() && current().length) || 0, t = audio.currentTime || (current() && posOf(current().id) ? posOf(current().id).t : 0);
  if(!scrubbing){ seek.value = d ? Math.round(t / d * 1000) : 0; seek.style.setProperty('--p', (seek.value / 10) + '%'); $('#tCur').textContent = clock(t); $('#tLeft').textContent = '-' + clock(d - t); }
  $('.mini-line i').style.width = d ? (t / d * 100) + '%' : 0;
}
seek.addEventListener('input', () => { scrubbing = true; const d = audio.duration || 0, t = seek.value / 1000 * d; seek.style.setProperty('--p', (seek.value / 10) + '%'); $('#tCur').textContent = clock(t); $('#tLeft').textContent = '-' + clock(d - t); });
seek.addEventListener('change', () => { scrubbing = false; if(audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; persist(); });
audio.addEventListener('timeupdate', () => {
  if(!player.classList.contains('on') && document.hidden) { /* keep work light while locked */ } else updateTimes();
  if(Date.now() - lastSave > 10000){ lastSave = Date.now(); persist(); }
  if(sleepAt && Date.now() >= sleepAt){ audio.pause(); sleepAt = 0; syncSleep(); toast('Sleep timer. Goodnight.'); }
  if(audio.duration && 'mediaSession' in navigator && navigator.mediaSession.setPositionState && Date.now() - lastPS > 5000){ lastPS = Date.now(); try{ navigator.mediaSession.setPositionState({ duration:audio.duration, position:Math.min(audio.currentTime, audio.duration), playbackRate:audio.playbackRate || 1 }); }catch(_){} }
});
audio.addEventListener('play', () => {
  if(state.settings.rewind && pausedAt && Date.now() - pausedAt > 300000 && audio.currentTime > 15) audio.currentTime -= 10;
  pausedAt = 0; syncPP(); refreshRows();
});
audio.addEventListener('pause', () => { pausedAt = Date.now(); persist(); syncPP(); refreshRows(); });
audio.addEventListener('waiting', () => setBusy(true));
['playing','pause','error','ended','canplay'].forEach(ev => audio.addEventListener(ev, () => setBusy(false)));
audio.addEventListener('ended', () => {
  const e = current(); if(e){ state.pos[e.id] = { t:Math.floor(audio.duration || 0), d:Math.floor(audio.duration || 0), at:Date.now(), done:true }; save(); }
  if(sleepEnd){ sleepEnd = false; syncSleep(); toast('Sleep timer. Goodnight.'); refreshAll(); return; }
  playNext(); refreshAll();
});
audio.addEventListener('error', () => {
  const e = current(), src = audio.getAttribute('src'); if(!e || !src) return;
  const t = audio.currentTime;
  const resume = () => { audio.addEventListener('loadedmetadata', () => { if(t) audio.currentTime = t; }, { once:true }); audio.play().catch(() => {}); };
  if(!src.startsWith('blob:') && src !== fileUrl(e.item, e.file) && !altTried.has(e.id)){ delete HOSTS[e.item]; audio.src = fileUrl(e.item, e.file); resume(); return; }
  const tried = altTried.get(e.id) || new Set(); altTried.set(e.id, tried);
  const next = e.alts.find(a => !tried.has(a.item + '/' + a.file));
  if(next){ tried.add(next.item + '/' + next.file); audio.src = fileUrl(next.item, next.file); resume(); toast('Trying another copy of this show…'); return; }
  toast('This show won’t load right now. Try again in a moment, or pick another night.', 4000);
});
function playNext(){
  const id = state.queue[0], n = id && byId(id);
  if(n){ load(n, true); return; }
  const e = current(); if(!e || !state.settings.keepPlaying) return;
  const list = chrono(EPS.filter(x => x.prog === e.prog && x.date)), i = list.findIndex(x => x.id === e.id);
  const nx = list.slice(i + 1).find(x => !isPlayed(x.id));
  if(nx){ load(nx, true); toast('Next night: ' + niceDate(nx.date, true)); }
}
async function setMeta(e){
  if(!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
  const base = { title:e.topic ? `${e.head}: ${e.topic}` : e.head, artist:`Art Bell, ${progOf(e).name}`, album:niceDate(e.date, true) };
  navigator.mediaSession.metadata = new MediaMetadata(base);
  try{ const [big, small] = await Promise.all([coverPNG(e, 512), coverPNG(e, 256)]); if(audio.dataset.id !== e.id) return;
    navigator.mediaSession.metadata = new MediaMetadata(Object.assign(base, { artwork:[{ src:small, sizes:'256x256', type:'image/png' }, { src:big, sizes:'512x512', type:'image/png' }] })); }catch(x){}
}
if('mediaSession' in navigator){
  const ms = navigator.mediaSession, set = (a, f) => { try{ ms.setActionHandler(a, f); }catch(x){} };
  set('play', () => audio.play()); set('pause', () => audio.pause());
  set('seekbackward', d => skip(-((d && d.seekOffset) || state.settings.back)));
  set('seekforward', d => skip((d && d.seekOffset) || state.settings.fwd));
  set('seekto', d => { if(d.fastSeek && 'fastSeek' in audio) audio.fastSeek(d.seekTime); else audio.currentTime = d.seekTime; persist(); });
}
function openPlayer(){ if(!current()) return; player.classList.add('on'); player.setAttribute('aria-hidden', 'false'); updateTimes(); }
function closePlayer(){ player.classList.remove('on'); player.setAttribute('aria-hidden', 'true'); }
(function(){ // pull the player down to close it
  let y0 = 0, dy = 0, on = false;
  player.addEventListener('touchstart', ev => { if(ev.target.closest('input, .pl-tools, .pl-controls')) return; on = true; y0 = ev.touches[0].clientY; dy = 0; }, { passive:true });
  player.addEventListener('touchmove', ev => { if(!on) return; dy = Math.max(0, ev.touches[0].clientY - y0); if(dy > 6){ player.classList.add('dragging'); player.style.transform = `translateY(${dy}px)`; } }, { passive:true });
  player.addEventListener('touchend', () => { if(!on) return; on = false; player.classList.remove('dragging'); player.style.transform = ''; if(dy > 130) closePlayer(); });
})();
const SPEEDS = [[.8,'0.8×'],[1,'1× (normal)'],[1.1,'1.1×'],[1.2,'1.2×'],[1.35,'1.35×'],[1.5,'1.5×'],[1.75,'1.75×'],[2,'2×']];
function syncSpeed(){ $('#speedBtn span').textContent = String(state.settings.speed).replace(/^0/, '') + '×'; $('#speedBtn').classList.toggle('on', state.settings.speed !== 1); }
function syncSleep(){
  const b = $('#sleepBtn'), on = !!(sleepAt || sleepEnd); b.classList.toggle('on', on);
  b.querySelector('small').textContent = sleepEnd ? 'End of show' : sleepAt ? Math.max(1, Math.round((sleepAt - Date.now()) / 60000)) + ' min' : 'Sleep';
}
setInterval(() => { if(sleepAt) syncSleep(); }, 30000);
$('#backN').textContent = state.settings.back; $('#fwdN').textContent = state.settings.fwd;

/* ================= Sync between devices (private gist, same format as the first version) ================= */
const SYNC_FILE = 'art-bell-tapes-sync.json';
let syncT = null, syncBusy = false;
function syncSoon(){ if(!(store.get('abr-sync', {}).token)) return; clearTimeout(syncT); syncT = setTimeout(() => syncNow(true), 8000); }
async function gh(path, opts = {}){
  const r = await fetch('https://api.github.com' + path, Object.assign({}, opts, { headers:Object.assign({ Authorization:'Bearer ' + store.get('abr-sync', {}).token, Accept:'application/vnd.github+json' }, opts.headers || {}) }));
  if(!r.ok) throw new Error(r.status === 401 ? 'GitHub didn’t accept that token' : r.status === 404 ? 'Not found. Does the token have the Gists permission?' : 'GitHub said ' + r.status);
  return r.json();
}
const payload = () => ({ app:'art-bell-tapes', v:2, at:Date.now(), favs:Object.fromEntries(Object.keys(state.stars).map(id => [id, true])), favsAt:state.starsAt || 0, lists:state.lists || [], listsAt:state.listsAt || 0, pos:state.pos, recent:state.recent.slice(0, 60), queue:state.queue, queueAt:state.queueAt || 0 });
function merge(r){
  if(!r || r.app !== 'art-bell-tapes') return false; let ch = false;
  if((r.favsAt || 0) > (state.starsAt || 0)){ const now = Date.now(); state.stars = Object.fromEntries(Object.keys(r.favs || {}).filter(id => r.favs[id]).map(id => [id, state.stars[id] || now])); state.starsAt = r.favsAt; ch = true; }
  if((r.listsAt || 0) > (state.listsAt || 0)){ state.lists = r.lists || []; state.listsAt = r.listsAt; }
  if((r.queueAt || 0) > (state.queueAt || 0) && Array.isArray(r.queue)){ state.queue = r.queue.filter(id => BY_ID.has(id)); state.queueAt = r.queueAt; ch = true; }
  for(const [id, p] of Object.entries(r.pos || {})){ const m = state.pos[id]; if(p && (!m || (p.at || 0) > (m.at || 0))){ state.pos[id] = p; ch = true; } }
  return ch;
}
async function syncNow(quiet){
  const c = store.get('abr-sync', {}); if(!c.token || syncBusy) return; syncBusy = true;
  const st = $('#syncSt'); if(st && !quiet) st.textContent = 'Syncing…';
  try{
    let gid = c.gist;
    if(!gid){
      const list = await gh('/gists?per_page=100'), hit = list.find(g => g.files && g.files[SYNC_FILE]);
      gid = hit ? hit.id : (await gh('/gists', { method:'POST', body:JSON.stringify({ description:'Art Bell Tapes: stars, progress and Up Next (private)', public:false, files:{ [SYNC_FILE]:{ content:JSON.stringify(payload()) } } }) })).id;
      c.gist = gid;
    }
    const g = await gh('/gists/' + gid), f = g.files && g.files[SYNC_FILE];
    let remote = null; if(f){ try{ remote = JSON.parse(f.truncated ? await (await fetch(f.raw_url)).text() : f.content); }catch(x){} }
    if(merge(remote)){ store.set(STATE_KEY, state); updateBadge(); refreshAll(); }
    await gh('/gists/' + gid, { method:'PATCH', body:JSON.stringify({ files:{ [SYNC_FILE]:{ content:JSON.stringify(payload()) } } }) });
    c.at = Date.now(); store.set('abr-sync', c);
    if(st) st.textContent = 'Synced just now'; if(!quiet) toast('Synced');
  }catch(x){ if(st) st.textContent = ''; if(!quiet) toast(x.message || 'Sync didn’t work'); }
  finally{ syncBusy = false; }
}

/* ================= Taps ================= */
function refreshAll(){ refreshRows(); const st = stacks[curTab], top = st[st.length - 1]; if(top && top.refresh && top.refresh !== refreshRows && ['home','queue','saved'].includes(curTab) && st.length === 1) top.refresh(); }
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-act],[data-go],[data-subject],[data-guest]'); if(!t) return;
  const act = t.dataset.act || (t.dataset.go ? 'go' : t.dataset.subject ? 'subject' : 'guest');
  const e = t.dataset.id ? byId(t.dataset.id) : (t.closest('[data-id]') ? byId(t.closest('[data-id]').dataset.id) : null);
  const inSheet = !!t.closest('#sheet'), fromPlayer = !!t.closest('#player');
  const leave = () => { if(inSheet) closeSheet(); if(fromPlayer) closePlayer(); };
  switch(act){
    case 'go': showTab(t.dataset.go); break;
    case 'tab': showTab(t.dataset.tab); break;
    case 'back': pop(); break;
    case 'ep': if(e) epSheet(e); break;
    case 'playRow': ev.stopPropagation(); if(!e) break; if(audio.dataset.id === e.id) toggle(); else load(e, true); break;
    case 'play': if(!e) break; if(audio.dataset.id === e.id) toggle(); else load(e, true); if(inSheet) closeSheet(); break;
    case 'jump': if(!e) break; { const go = +t.dataset.t; leave();
      if(audio.dataset.id === e.id){ audio.currentTime = Math.max(0, go - 10); audio.play().catch(() => {}); } else load(e, true, Math.max(0, go - 10));
      toast('Jumping to ' + clock(Math.max(0, go - 10))); } break;
    case 'qmenu': if(!e) break; menuSheet(e.head, [
        { label:'Play Next', icon:IC.next, run:() => queueAdd(e, 'next') }, { label:'Play Last', icon:IC.last, run:() => queueAdd(e, 'last') }
      ].concat(state.queue.includes(e.id) ? [{ label:'Remove from Up Next', icon:IC.x, danger:true, run:() => { state.queue = state.queue.filter(x => x !== e.id); save(); updateBadge(); refreshAll(); } }] : [])); break;
    case 'unqueue': ev.stopPropagation(); if(!e) break; state.queue = state.queue.filter(x => x !== e.id); save(); updateBadge(); stacks.queue[0].refresh(); break;
    case 'clearQueue': menuSheet('Clear Up Next?', [{ label:`Clear ${plural(state.queue.length, 'show')}`, danger:true, run:() => { state.queue = []; state.queueAt = Date.now(); save(); updateBadge(); stacks.queue[0].refresh(); } }]); break;
    case 'dl': if(!e) break; if(saved.has(e.id)) menuSheet('Remove this download?', [{ label:'Remove download', icon:IC.trash, danger:true, run:() => removeDownload(e) }]); else { download(e); syncSheetDl(e); } break;
    case 'star': if(!e) break; if(state.stars[e.id]) delete state.stars[e.id]; else state.stars[e.id] = Date.now(); state.starsAt = Date.now(); save();
      if(inSheet){ t.classList.toggle('on', !!state.stars[e.id]); t.innerHTML = state.stars[e.id] ? IC.starOn + 'Starred' : IC.star + 'Star'; } toast(state.stars[e.id] ? 'Starred' : 'Star removed'); refreshRows(); break;
    case 'played': if(!e) break; if(isPlayed(e.id)) delete state.pos[e.id]; else state.pos[e.id] = { t:e.length || 0, d:e.length || 0, at:Date.now(), done:true }; save(); refreshRows(); if(inSheet) epSheet(e); break;
    case 'prog': leave(); openProg(t.dataset.prog); break;
    case 'year': leave(); openYear(t.dataset.year); break;
    case 'guest': leave(); openGuest(t.dataset.guest); break;
    case 'subject': leave(); openSubject(t.dataset.subject); break;
    case 'playAll': { const st = stacks[curTab], pg = st[st.length - 1], list = (pg.current || []).filter(x => !isPlayed(x.id)); const l = list.length ? list : (pg.current || []);
      if(!l.length) break; state.queue = l.slice(1, 300).map(x => x.id); state.queueAt = Date.now(); save(); updateBadge(); load(l[0], true); toast(`Playing ${plural(l.length, 'show')} in order`); } break;
    case 'settings': settingsSheet(); break;
    case 'about': closeSheet(); openAbout(); break;
    case 'hideInstall': state.hideInstall = true; save(); t.closest('.install').remove(); break;
    case 'anotherPick': pickSalt++; stacks.home[0].refresh(); break;
    case 'clearSearches': state.searches = []; save(); stacks.search[0].run(); break;
    case 'setting': { const k = t.dataset.key; let v = t.dataset.val;
      if(v === undefined){ v = !state.settings[k]; t.setAttribute('aria-checked', v); $$(`[data-act="setting"][data-key="${k}"]`).forEach(x => x.setAttribute('aria-checked', v)); }
      else { v = isNaN(+v) ? v : +v; t.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === t)); }
      state.settings[k] = v; save();
      if(k === 'theme') applyTheme(); if(k === 'back') $('#backN').textContent = v; if(k === 'fwd'){ $('#fwdN').textContent = v; drawMiniFwd(); }
      $('[data-act="back"].pl-skip').setAttribute('aria-label', `Back ${state.settings.back} seconds`); $('[data-act="fwd"].pl-skip').setAttribute('aria-label', `Forward ${state.settings.fwd} seconds`); } break;
    case 'removeAll': menuSheet('Remove all downloads?', [{ label:`Remove ${plural(saved.size, 'download')}`, danger:true, run:async () => { for(const id of [...saved]){ try{ await db.del(id); }catch(x){} } saved.clear(); measure(); refreshAll(); toast('Downloads removed'); } }]); break;
    case 'syncNow': syncNow(false); break;
    // player
    case 'closePlayer': closePlayer(); break;
    case 'toggle': toggle(); break;
    case 'fwd': skip(state.settings.fwd); break;
    case 'speed': choiceSheet('Playback speed', SPEEDS, state.settings.speed, v => { state.settings.speed = v; audio.playbackRate = v; save(); syncSpeed(); }); break;
    case 'sleep': choiceSheet('Sleep timer', [['off','Off'],[15,'In 15 minutes'],[30,'In 30 minutes'],[45,'In 45 minutes'],[60,'In an hour'],[90,'In an hour and a half'],['end','At the end of this show']], sleepEnd ? 'end' : sleepAt ? null : 'off', v => {
        sleepEnd = v === 'end'; sleepAt = typeof v === 'number' ? Date.now() + v * 60000 : 0; syncSleep();
        if(v !== 'off') toast(v === 'end' ? 'Stops at the end of this show' : `Stops in ${v} minutes`); }); break;
    case 'moments': { const c = current(); const m = c && momentsFor(c); if(m) openSheet(`<div class="sh-title">What comes up, and when</div><div class="ep">${momentsHTML(c, m)}</div>`, { tall:true }); } break;
    case 'airplay': if(audio.webkitShowPlaybackTargetPicker) audio.webkitShowPlaybackTargetPicker(); else toast('Choose a speaker from Control Centre'); break;
    case 'openQueue': closePlayer(); showTab('queue'); break;
    case 'playerMore': { const c = current(); if(!c) break; menuSheet(c.head, [
        { label:'Show details', icon:IC.info, run:() => epSheet(c) },
        { label:state.stars[c.id] ? 'Remove star' : 'Star', icon:state.stars[c.id] ? IC.starOn : IC.star, run:() => { if(state.stars[c.id]) delete state.stars[c.id]; else state.stars[c.id] = Date.now(); state.starsAt = Date.now(); save(); toast(state.stars[c.id] ? 'Starred' : 'Star removed'); refreshRows(); } },
        { label:saved.has(c.id) ? 'Downloaded' : downloading.has(c.id) ? 'Downloading' : 'Download', icon:IC.dl, run:() => { if(!saved.has(c.id)) download(c); } },
        { label:'Go to ' + progOf(c).name, icon:IC.prog, run:() => { closePlayer(); openProg(c.prog); } }
      ]); } break;
  }
});
// the back skip button uses data-act="back" inside the player, which clashes with page back: handle it here first
$('.pl-skip[data-act="back"]').addEventListener('click', ev => { ev.stopPropagation(); skip(-state.settings.back); });
$('#mini').addEventListener('click', ev => {
  if(ev.target.closest('#miniPP')){ ev.stopPropagation(); toggle(); return; }
  if(ev.target.closest('#miniFwd')){ ev.stopPropagation(); skip(state.settings.fwd); return; }
  openPlayer();
});
const drawMiniFwd = () => { $('#miniFwd').innerHTML = IC.fwd.replace('</svg>', `<text x="14" y="18.2" text-anchor="middle" font-size="8.5" font-weight="800" fill="currentColor" stroke="none" font-family="-apple-system, Helvetica, Arial, sans-serif">${state.settings.fwd}</text></svg>`); $('#miniFwd').setAttribute('aria-label', `Forward ${state.settings.fwd} seconds`); };
drawMiniFwd();
document.addEventListener('keydown', ev => { if(ev.key === 'Escape'){ if(sheet.classList.contains('on')) closeSheet(); else if(player.classList.contains('on')) closePlayer(); } if(ev.key === ' ' && !/input|textarea/i.test(document.activeElement.tagName) && current()){ ev.preventDefault(); toggle(); } });
addEventListener('pagehide', persist);
document.addEventListener('visibilitychange', () => { if(document.hidden) persist(); else updateTimes(); });

/* ================= Start ================= */
async function start(){
  applyTheme();
  const roots = { home:buildHome(), browse:buildBrowse(), search:buildSearch(), queue:buildQueue(), saved:buildSaved() };
  for(const t of TABS) push(roots[t], t);
  renderHome(roots.home); updateBadge();
  try{ saved = new Set(await db.keys() || []); }catch(x){} measure();
  let cat = null;
  try{ const r = await fetch('catalogue.json'); if(r.ok) cat = await r.json(); }catch(x){}
  if(!cat){ roots.home.sc.innerHTML = `<h1 class="lt">Tonight</h1><div class="empty"><b>The show list didn’t load</b>Check the signal, then try again.<br><button type="button" class="chip" onclick="location.reload()">Try again</button></div>`; return; }
  prepare(cat);
  renderHome(roots.home); roots.browse.render(); roots.search.run(); roots.queue.refresh(); roots.saved.refresh();
  const last = state.last && byId(state.last);
  if(last){ await load(last, false); }
  const go = new URLSearchParams(location.search).get('go');
  if(go === 'resume' && last) toggle();
  if(go === 'tonight'){ const tn = tonight(); if(tn.list[0]) epSheet(tn.list[0]); }
  if(store.get('abr-sync', {}).token) setTimeout(() => syncNow(true), 2500);
}
if('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
start();
