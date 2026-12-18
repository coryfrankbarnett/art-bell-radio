/* Overnight — every night Art Bell was on air, as one long log, oldest first.
   The show list (catalogue.json) is rebuilt weekly from the Internet Archive; audio streams from there. */
'use strict';

const PROGS = { cc:'Coast to Coast AM', dl:'Dreamland', gg:'Ghost to Ghost', dm:'Dark Matter', md:'Midnight in the Desert' };
const ORDER = ['cc','dl','gg','dm','md'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const plural = (n, w, ws) => `${n.toLocaleString('en-GB')} ${n === 1 ? w : (ws || w + 's')}`;
const hms = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const clockHTML = s => hms(s).replace(/:/g, '<i class="c">:</i>');
const words = arr => arr.map((x, i) => `<span class="w">${x}${i < arr.length - 1 ? ',' : ''}</span>`).join(' ');
const hm = s => { const m = Math.round((s || 0) / 60); if(!m) return ''; const h = Math.floor(m / 60); return h ? `${h} hr ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
const left = s => { const m = Math.max(1, Math.round(s / 60)); return m >= 60 ? `${Math.floor(m / 60)} hr ${m % 60} min left` : `${m} min left`; };
function longDate(d){ if(!d) return 'Date unknown'; const [y, m, dd] = d.split('-').map(Number); if(!m) return String(y); if(!dd) return `${MONTHS[m - 1]} ${y}`; return `${dd} ${MONTHS[m - 1]} ${y}`; }
function shortDate(d){ if(!d) return 'Undated'; const [y, m, dd] = d.split('-').map(Number); if(!m) return String(y); return `${dd ? dd + ' ' : ''}${MONTHS[m - 1].slice(0, 3)} ${y}`; }
const weekday = d => d && d.length === 10 ? DAYS[new Date(d + 'T12:00:00Z').getUTCDay()] : '';
function hashStr(s){ let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
let noteT;
function note(msg, ms = 2600){ const n = $('#note'); n.textContent = msg; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), ms); }

const I = {
  play:'<svg viewBox="0 0 24 24"><path d="M7 4.3v15.4a1 1 0 0 0 1.5.86l12.6-7.7a1 1 0 0 0 0-1.72L8.5 3.44A1 1 0 0 0 7 4.3z"/></svg>',
  pause:'<svg viewBox="0 0 24 24"><rect x="5.5" y="4" width="4.5" height="16" rx="1"/><rect x="14" y="4" width="4.5" height="16" rx="1"/></svg>',
  line:'<svg viewBox="0 0 24 24"><path d="M4 6h12M4 11h12M4 16h7"/><path d="M17 14v7M13.5 17.5h7"/></svg>',
  keep:'<svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/></svg>',
  kept:'<svg viewBox="0 0 24 24"><path d="M5 20h14"/><path d="m7.5 11 3 3 6-6.5"/></svg>',
  mark:'<svg viewBox="0 0 24 24"><path d="M6.5 3.5h11v17L12 16.2l-5.5 4.3z"/></svg>',
  heard:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.2 2.6 2.6 4.9-5.3"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  mag:'<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  grip:'<svg viewBox="0 0 24 24"><path d="M5 9h14M5 15h14"/></svg>',
  share:'<svg viewBox="0 0 24 24" style="display:inline;width:15px;height:15px;vertical-align:-2px"><path d="M12 3.5v11M8 7.5l4-4 4 4M6 11.5v7.5a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-7.5"/></svg>'
};

/* ---------- what you've heard, lined up, kept and marked ---------- */
const KEY = 'ovn';
const st = Object.assign({ pos:{}, line:[], marks:{}, searches:[], last:null, filter:'all', hint:true }, (() => { try{ return JSON.parse(localStorage.getItem(KEY) || '{}'); }catch(e){ return {}; } })());
st.prefs = Object.assign({ theme:'auto', back:15, fwd:30, speed:1, carryOn:true, rewind:true }, st.prefs || {});
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){} }, 100); };
const heard = id => { const p = st.pos[id]; return !!(p && (p.done || (p.d && p.t >= p.d - 120))); };
const going = id => { const p = st.pos[id]; return !!(p && p.t > 30 && !heard(id)); };

/* ---------- shows ---------- */
let EPS = [], BY = new Map(), HOSTS = {};
const enc = p => p.split('/').map(encodeURIComponent).join('/');
const fileUrl = (item, file) => `https://archive.org/download/${encodeURIComponent(item)}/${enc(file)}`;
const streamUrl = e => HOSTS[e.item] ? `${HOSTS[e.item]}/${enc(e.file)}` : fileUrl(e.item, e.file);
const get = id => BY.get(id);
const chrono = l => l.slice().sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || a.id.localeCompare(b.id));
let SUBJECTS = [];
function prepare(cat){
  HOSTS = {}; cat.items.forEach(it => { if(cat.hosts[it]) HOSTS[it] = cat.hosts[it]; });
  EPS = cat.eps.map(o => {
    const item = cat.items[o.i], e = { id:item + '/' + o.f, item, file:o.f, date:o.d || '', year:(o.d || '').slice(0, 4), prog:o.s, title:o.t, who:o.h || o.t, what:o.p || '',
      length:o.l, size:o.z, no:o.pn || 0, guests:o.g || [], tags:o.tg || [], subjects:o.m || [], alts:(o.a || []).map(([i, f]) => ({ item:cat.items[i], file:f })) };
    if(e.what.toLowerCase() === e.who.toLowerCase()) e.what = '';
    e.hay = [e.title, e.who, e.what, e.guests.join(' '), e.tags.join(' '), e.subjects.join(' '), PROGS[e.prog], e.date, longDate(e.date)].join(' | ').toLowerCase().replace(/[’‘]/g, "'");
    return e;
  });
  EPS = chrono(EPS); BY = new Map(EPS.map(e => [e.id, e]));
  const c = new Map(); EPS.forEach(e => e.subjects.forEach(s => c.set(s, (c.get(s) || 0) + 1)));
  SUBJECTS = [...c].filter(([s, n]) => n >= 20 && !/^open lines$/i.test(s)).sort((a, b) => b[1] - a[1]).map(([s]) => s).slice(0, 36);
  st.line = st.line.filter(id => BY.has(id));
}

/* ---------- one line of the log ---------- */
function sideHTML(e){
  const out = [];
  if(audio.dataset.id === e.id) out.push(`<span class="lit">${audio.paused ? 'Paused' : 'On air'}</span>`);
  if(going(e.id)){ const p = st.pos[e.id]; out.push(`<span>${left(p.d - p.t).replace(' left', '')} left</span>`); }
  else if(heard(e.id)) out.push('<span>Heard</span>');
  else if(e.length) out.push(`<span>${hm(e.length)}</span>`);
  if(kept.has(e.id)) out.push('<span class="tag">Kept</span>');
  else if(fetching.has(e.id)) out.push(`<span class="tag">${Math.round(fetching.get(e.id) * 100)}%</span>`);
  if(st.marks[e.id]) out.push('<span class="tag">Marked</span>');
  if(st.line.includes(e.id)) out.push(`<span class="tag">Lined up</span>`);
  return out.join('');
}
function entryHTML(e, mode = 'log'){
  const [, m, d] = (e.date || '').split('-').map(Number);
  const day = d ? String(d) : '–';
  const small = mode === 'log' ? (weekday(e.date) || '') : (e.date ? (m ? MONTHS[m - 1].slice(0, 3) + ' ' : '') + e.year.slice(2) : '');
  const cls = ['e']; if(heard(e.id)) cls.push('done'); if(audio.dataset.id === e.id && !audio.paused) cls.push('live');
  const prog = mode === 'log' && st.filter !== 'all' ? '' : `<span class="e-prog">${esc(PROGS[e.prog])}</span>`;
  return `<button type="button" class="${cls.join(' ')}" data-id="${esc(e.id)}" aria-expanded="false"><span class="e-day"><b>${day}</b><small>${esc(small)}</small></span>${prog}<span class="e-who">${esc(e.who)}</span>${e.what ? `<span class="e-what">${esc(e.what)}</span>` : ''}<span class="e-side">${sideHTML(e)}</span></button>`;
}
function refreshEntries(){
  for(const b of $$('.e[data-id]')){
    const e = get(b.dataset.id); if(!e) continue;
    const sd = b.querySelector('.e-side'); if(sd) sd.innerHTML = sideHTML(e);
    b.classList.toggle('done', heard(e.id)); b.classList.toggle('live', audio.dataset.id === e.id && !audio.paused);
  }
  const open = $('.more'); if(open) fillMore(open, get(open.dataset.for));
  const n = st.line.length, b = $('#mineCount'); b.hidden = !n; b.textContent = n;
}

/* ---------- an entry opened up ---------- */
function toggleEntry(btn){
  const was = btn.nextElementSibling && btn.nextElementSibling.classList.contains('more');
  $$('.more').forEach(m => { m.previousElementSibling && m.previousElementSibling.setAttribute('aria-expanded', 'false'); m.remove(); });
  if(was) return;
  const e = get(btn.dataset.id); if(!e) return;
  const box = document.createElement('div'); box.className = 'more'; box.dataset.for = e.id;
  btn.after(box); btn.setAttribute('aria-expanded', 'true'); fillMore(box, e);
  loadMoments().then(() => { if(box.isConnected) fillMore(box, e); });
  const sc = btn.closest('.scroll'); if(sc){ const r = box.getBoundingClientRect(), sr = sc.getBoundingClientRect(); const over = r.bottom - (sr.bottom - (document.body.classList.contains('has-air') ? 76 : 10)); if(over > 0) sc.scrollBy({ top:Math.min(over, btn.getBoundingClientRect().top - sr.top - 8), behavior:'smooth' }); }
}
function fillMore(box, e){
  if(!e) return;
  const cur = audio.dataset.id === e.id, on = cur && !audio.paused, p = st.pos[e.id];
  const label = on ? 'Pause' : cur ? 'Carry on' : going(e.id) ? 'Carry on' : heard(e.id) ? 'Play again' : 'Play';
  const sub = going(e.id) || (cur && p) ? left((p.d || e.length) - (cur ? audio.currentTime : p.t)) : hm(e.length);
  const subj = [...new Set(e.subjects.concat(e.tags.filter(t => !e.guests.includes(t))))].slice(0, 14);
  const mo = momentsFor(e);
  box.innerHTML = `<button type="button" class="more-play" data-do="play" data-id="${esc(e.id)}"><span>${on ? I.pause : I.play}${label}</span><small>${esc(sub)}</small></button>
    <div class="more-acts">
      <button type="button" data-do="lineup" data-id="${esc(e.id)}">${I.line}${st.line.includes(e.id) ? 'Lined up' : 'Line up'}</button>
      <button type="button" data-do="keep" data-id="${esc(e.id)}">${kept.has(e.id) ? I.kept + 'Kept' : fetching.has(e.id) ? I.keep + Math.round(fetching.get(e.id) * 100) + '%' : I.keep + 'Keep'}</button>
      <button type="button" data-do="mark" data-id="${esc(e.id)}" class="${st.marks[e.id] ? 'on' : ''}">${I.mark}${st.marks[e.id] ? 'Marked' : 'Mark'}</button>
      <button type="button" data-do="heard" data-id="${esc(e.id)}">${I.heard}${heard(e.id) ? 'Not heard' : 'Heard'}</button>
    </div>
    ${e.guests.length ? `<p><b>With</b> ${words(e.guests.map(g => `<button type="button" class="lk" data-do="find" data-q="${esc(g)}">${esc(g)}</button>`))}</p>` : ''}
    ${subj.length ? `<p><b>Comes up</b> ${words(subj.map(s => `<button type="button" class="lk" data-do="find" data-q="${esc(s)}">${esc(s)}</button>`))}</p>` : ''}
    ${mo ? `<div class="jump"><h4>Jump to</h4>${Object.entries(mo).flatMap(([k, ts]) => ts.slice(0, 3).map(t => [t, k])).sort((a, b) => a[0] - b[0]).slice(0, 24).map(([t, k]) => `<button type="button" class="jr" data-do="jump" data-id="${esc(e.id)}" data-t="${t}"><span>${hms(t)}</span>${esc(k)}</button>`).join('')}</div>` : ''}
    <p class="src">${esc(PROGS[e.prog])}${e.no ? `, show ${e.no.toLocaleString('en-GB')}` : ''}. ${esc(longDate(e.date))}. ${esc(e.title)}</p>`;
}

/* ---------- the log ---------- */
const logEl = $('#log');
function tonightHTML(){
  const now = new Date(), md = String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  const hits = EPS.filter(e => e.date.length === 10 && e.date.slice(5) === md);
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const home = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  let p;
  if(hits.length){
    const links = hits.map(e => `<button type="button" class="lk" data-do="goto" data-id="${esc(e.id)}">${e.year}</button>`);
    p = `Art was on air on this night in ${links.length > 1 ? links.slice(0, -1).join(', ') + ' and ' + links[links.length - 1] : links[0]}.`;
  } else {
    const pick = EPS.filter(e => e.date.length === 10)[hashStr(now.toDateString()) % EPS.filter(e => e.date.length === 10).length];
    p = `Nothing in the log from this date. Try <button type="button" class="lk" data-do="goto" data-id="${esc(pick.id)}">${esc(longDate(pick.date))}</button>.`;
  }
  return `<section class="tonight"><h1>${now.getDate()} ${MONTHS[now.getMonth()]}</h1><p>${p}</p>
    ${ios && !home && st.hint ? `<div class="hint"><span>To keep it on your phone, tap ${I.share} Share in Safari, then Add to Home Screen.</span><button type="button" data-do="hideHint">Hide</button></div>` : ''}</section>`;
}
function renderLog(){
  const list = st.filter === 'all' ? EPS : EPS.filter(e => e.prog === st.filter);
  const years = new Map();
  for(const e of list){ const y = e.year || 'Undated'; if(!years.has(y)) years.set(y, []); years.get(y).push(e); }
  let html = tonightHTML();
  for(const [y, l] of years){
    html += `<section class="yr" id="y${y}" data-year="${y}"><div class="yr-h"><h2>${y === 'Undated' ? 'Undated' : y}</h2><span>${plural(l.length, 'night')}</span></div>`;
    let month = null;
    for(const e of l){
      const m = e.date.length >= 7 ? +e.date.slice(5, 7) : 0;
      if(m !== month){ month = m; html += `<h3 class="mo-h" data-ym="${esc(m ? MONTHS[m - 1] + ' ' + y : y === 'Undated' ? 'Undated' : 'Undated, ' + y)}">${m ? MONTHS[m - 1] : 'Date not known'}</h3>`; }
      html += entryHTML(e, 'log');
    }
    html += '</section>';
  }
  html += `<p class="end">That’s the end of the log: ${plural(list.length, 'show')}${st.filter === 'all' ? '' : ' of ' + esc(PROGS[st.filter])}. Every recording here is Art’s own, from collections listeners have kept on the Internet Archive.</p>`;
  logEl.innerHTML = html;
  $('#years').innerHTML = [...years.keys()].filter(y => y !== 'Undated').map(y => `<span data-y="${y}">${y.slice(2)}</span>`).join('');
  $('#progs').innerHTML = [['all','All']].concat(ORDER.map(c => [c, PROGS[c]])).map(([c, n]) => `<button type="button" data-filter="${c}" class="${st.filter === c ? 'on' : ''}" aria-pressed="${st.filter === c}">${esc(n)}</button>`).join('');
  running();
}
// the running head shows the month you're reading, like the top of a printed log
let runRaf = 0;
function running(){
  runRaf = 0;
  const top = logEl.getBoundingClientRect().top + 6;
  const el = document.elementFromPoint(innerWidth / 3, top);
  let h = el && el.closest('.e, .mo-h, .tonight, .yr-h');
  let label = '';
  if(!h || h.classList.contains('tonight')) label = 'Tonight';
  else {
    let n = h.classList.contains('mo-h') ? h : h;
    while(n && !(n.classList && n.classList.contains('mo-h'))) n = n.previousElementSibling;
    if(n) label = n.dataset.ym; else { const y = h.closest('.yr'); label = y ? y.dataset.year : ''; }
  }
  $('#runMonth').textContent = label;
  const y = (label.match(/\d{4}/) || [])[0];
  $$('#years span').forEach(s => s.classList.toggle('on', s.dataset.y === y));
}
logEl.addEventListener('scroll', () => { if(!runRaf) runRaf = requestAnimationFrame(running); st.at = logEl.scrollTop; }, { passive:true });
function gotoEntry(id){
  if(st.filter !== 'all' && get(id) && get(id).prog !== st.filter){ st.filter = 'all'; save(); renderLog(); }
  const b = logEl.querySelector(`.e[data-id="${CSS.escape(id)}"]`); if(!b) return;
  b.scrollIntoView({ block:'start' });
  setTimeout(() => { b.scrollIntoView({ block:'start' }); logEl.scrollBy(0, -60); if(b.getAttribute('aria-expanded') !== 'true') toggleEntry(b); }, 80);
}
// drag down the year column to move through time
(function(){
  const col = $('#years'), tip = $('#yearTip');
  let on = false;
  const at = y => { const spans = $$('span', col); if(!spans.length) return null; const r = col.getBoundingClientRect(); const i = Math.max(0, Math.min(spans.length - 1, Math.floor((y - r.top) / r.height * spans.length))); return spans[i]; };
  const go = ev => { const s = at(ev.clientY); if(!s) return; const yr = s.dataset.y; tip.hidden = false; tip.textContent = yr; tip.style.top = ev.clientY + 'px'; const sec = $('#y' + yr); if(sec && tip.dataset.y !== yr){ tip.dataset.y = yr; sec.scrollIntoView({ block:'start' }); } };
  col.addEventListener('pointerdown', ev => { on = true; col.setPointerCapture(ev.pointerId); go(ev); });
  col.addEventListener('pointermove', ev => { if(on) go(ev); });
  const end = () => { if(!on) return; on = false; tip.hidden = true; const sec = $('#y' + tip.dataset.y); if(sec) setTimeout(() => sec.scrollIntoView({ block:'start' }), 60); tip.dataset.y = ''; };
  col.addEventListener('pointerup', end); col.addEventListener('pointercancel', end);
})();

/* ---------- search ---------- */
const ALIAS = [['bigfoot','sasquatch','yeti','skunk ape'],['ufo','ufos','flying saucer','uap'],['ghost','ghosts','haunting','haunted','poltergeist'],['remote viewing','remote viewer'],['area 51','groom lake'],['nde','near-death','near death']];
function find(raw){
  const yrs = [];
  const q = raw.toLowerCase().replace(/[’‘]/g, "'").replace(/(^|\s)'?((?:19[89]\d|20[01]\d)|9\d)(?=\s|$)/g, (m, sp, y) => { yrs.push(y.length === 2 ? '19' + y : y); return ' '; }).trim();
  const t = q.split(/\s+/).filter(Boolean);
  if(!t.length && !yrs.length) return [];
  const pool = EPS.filter(e => !yrs.length || yrs.includes(e.year));
  if(t.length > 1){ const ph = t.join(' '), hit = pool.filter(e => e.hay.includes(ph)); if(hit.length) return hit; }
  return pool.filter(e => t.every(w => { const a = ALIAS.find(x => x.includes(w)); return a ? a.some(x => e.hay.includes(x)) : e.hay.includes(w); }));
}
const searchV = $('#search-view');
function buildSearch(){
  searchV.innerHTML = `<header class="head"><button type="button" class="back" data-do="close">${I.back}Log</button><span></span><span></span></header>
    <label class="field">${I.mag}<input type="search" enterkeyhint="search" placeholder="Who, what, when" aria-label="Search every show" autocomplete="off" autocorrect="off" spellcheck="false"><button type="button" class="clr" hidden>Clear</button></label>
    <div class="scroll" id="found"></div>`;
  const inp = $('input', searchV), out = $('#found'), clr = $('.clr', searchV); let t;
  const run = () => {
    const v = inp.value.trim(); clr.hidden = !v;
    if(!v){
      out.innerHTML = (st.searches.length ? `<div class="sub"><h3>Looked for lately</h3><p class="wordlist">${words(st.searches.map(s => `<button type="button" class="lk" data-do="find" data-q="${esc(s)}">${esc(s)}</button>`))}</p></div>` : '') +
        `<div class="sub"><h3>Subjects that come up most</h3><p class="wordlist">${words(SUBJECTS.map(s => `<button type="button" class="lk" data-do="find" data-q="${esc(s)}">${esc(s)}</button>`))}</p></div>
         <div class="sub"><h3>Try</h3><p class="wordlist">${words([['Halloween','Halloween'],["Mel's Hole",'Mel’s Hole'],['1997','1997'],['open lines 1999','open lines 1999']].map(([q, l]) => `<button type="button" class="lk" data-do="find" data-q="${esc(q)}">${l}</button>`))}</p></div>`;
      return;
    }
    const hits = find(v);
    if(!hits.length){ out.innerHTML = `<div class="empty"><b>Nothing for “${esc(v)}”</b>Check the spelling, or try a surname, a subject such as Bigfoot, or a year.</div>`; return; }
    let html = `<div class="count">${plural(hits.length, 'show')}, oldest first</div>`, y = null;
    hits.slice(0, 400).forEach(e => { if(e.year !== y){ y = e.year; html += `<h3 class="mo-h">${esc(y || 'Undated')}</h3>`; } html += entryHTML(e, 'list'); });
    if(hits.length > 400) html += `<p class="end">Showing the first 400. Add a year to narrow it down.</p>`;
    out.innerHTML = html;
  };
  const remember = () => { const v = inp.value.trim(); if(v.length < 2) return; st.searches = [v].concat(st.searches.filter(x => x.toLowerCase() !== v.toLowerCase())).slice(0, 8); save(); };
  inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 150); });
  inp.addEventListener('keydown', ev => { if(ev.key === 'Enter'){ inp.blur(); remember(); } });
  out.addEventListener('click', ev => { if(ev.target.closest('.e')) remember(); });
  out.addEventListener('touchstart', () => inp.blur(), { passive:true });
  clr.onclick = () => { inp.value = ''; run(); inp.focus(); };
  searchV.run = (q) => { if(q != null) inp.value = q; run(); if(q != null) remember(); };
  searchV.focus = () => setTimeout(() => inp.focus(), 380);
}

/* ---------- yours: lined up, still going, kept, marked, settings ---------- */
const mineV = $('#mine-view');
function renderMine(){
  const line = st.line.map(get).filter(Boolean);
  const still = chrono(Object.keys(st.pos).filter(going).map(get).filter(Boolean).filter(e => e.id !== audio.dataset.id));
  const keptL = chrono([...kept].map(get).filter(Boolean)), marked = chrono(Object.keys(st.marks).map(get).filter(Boolean));
  const p = st.prefs, pick = (k, opts) => `<span class="pick">${opts.map(([v, l]) => `<button type="button" data-do="pref" data-k="${k}" data-v="${v}" class="${String(p[k]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</span>`;
  const tick = (k, label, small) => `<div class="row-set"><span>${label}${small ? `<small>${small}</small>` : ''}</span><button type="button" class="tick" role="switch" aria-checked="${!!p[k]}" data-do="pref" data-k="${k}" aria-label="${esc(label)}"></button></div>`;
  const keep = mineV.querySelector('.scroll') ? mineV.querySelector('.scroll').scrollTop : 0;
  mineV.innerHTML = `<header class="head"><button type="button" class="back" data-do="close">${I.back}Log</button><span></span><span></span></header>
  <div class="scroll">
    <div class="sec-h"><h2>Lined up</h2>${line.length ? `<button type="button" data-do="clearLine">Clear</button>` : `<span></span>`}</div>
    ${line.length ? `<div class="q">${line.map(qRow).join('')}</div>
      <div class="sec-note">${plural(line.length, 'show')}, ${hm(line.reduce((a, e) => a + (e.length || 0), 0))}. They play in this order.</div>`
      : `<div class="sec-note">Nothing lined up. Open any night in the log and tap Line up.</div>`}
    ${tick('carryOn', 'Then carry on', 'Play the next night of the same programme when the line-up runs out')}
    ${still.length ? `<div class="sec-h"><h2>Still going</h2><span>${still.length}</span></div>${still.map(e => entryHTML(e, 'list')).join('')}` : ''}
    <div class="sec-h"><h2>Kept</h2><span>${keptL.length ? plural(keptL.length, 'show') + (usage ? ', ' + usage : '') : ''}</span></div>
    ${keptL.length ? keptL.map(e => entryHTML(e, 'list')).join('') : `<div class="sec-note">Kept shows are saved to this phone and play with no signal. Open a night and tap Keep.</div>`}
    <div class="sec-h"><h2>Marked</h2><span>${marked.length || ''}</span></div>
    ${marked.length ? marked.map(e => entryHTML(e, 'list')).join('') : `<div class="sec-note">Mark the nights you want to find again.</div>`}
    <div class="sec-h"><h2>Settings</h2><span></span></div>
    <div class="row-set"><span>Look</span>${pick('theme', [['auto','Auto'],['paper','Paper'],['night','Night']])}</div>
    <div class="row-set"><span>Skip back</span>${pick('back', [[10,'10s'],[15,'15s'],[30,'30s']])}</div>
    <div class="row-set"><span>Skip on</span>${pick('fwd', [[15,'15s'],[30,'30s'],[60,'60s']])}</div>
    ${tick('rewind', 'Go back 10 seconds after a long pause')}
    ${kept.size ? `<button type="button" class="row-set danger" data-do="dropAll">Remove all kept shows</button>` : ''}
    <div class="sec-h"><h2>Art Bell</h2><span>1945 to 2018</span></div>
    <div class="about">
      <p>For years, millions stayed up into the small hours with one voice from Pahrump, Nevada. Art Bell took every caller seriously, let the strangest stories breathe, and made the night feel less lonely.</p>
      <p>A ham radio operator from the age of 13, he worked as a DJ and engineer around the world before starting a late-night talk show on KDWN in Las Vegas in 1978. It became Coast to Coast AM, broadcast from his own home, and turned from politics to the unexplained: UFOs, ghosts, prophecy, remote viewing, time travel.</p>
      <p>He retired and came back several times, adding Dreamland, the Ghost to Ghost Halloween nights, Dark Matter in 2013 and Midnight in the Desert in 2015. He died at home on 13 April 2018, aged 72.</p>
      <p>Every recording here is his own, kept by listeners on the Internet Archive. Fill-in hosts and re-runs are left out. Typeface: Schibsted Grotesk, under the SIL Open Font License.</p>
    </div>
  </div>`;
  mineV.querySelector('.scroll').scrollTop = keep;
}
function qRow(e){
  const [, m, d] = (e.date || '').split('-').map(Number);
  return `<div class="qr"><div class="e" role="button" tabindex="0" data-id="${esc(e.id)}"><span class="e-day"><b>${d || '–'}</b><small>${m ? MONTHS[m - 1].slice(0, 3) + ' ' + e.year.slice(2) : esc(e.year)}</small></span><span class="e-prog">${esc(PROGS[e.prog])}</span><span class="e-who">${esc(e.who)}</span>${e.what ? `<span class="e-what">${esc(e.what)}</span>` : ''}<button type="button" class="rm" data-do="unline" data-id="${esc(e.id)}" aria-label="Take ${esc(e.who)} off the line-up">${I.x}</button><span class="grip" aria-label="Drag to reorder">${I.grip}</span></div></div>`;
}
mineV.addEventListener('pointerdown', ev => { const g = ev.target.closest('.grip'); if(g) drag(ev, g.closest('.qr')); });
function drag(ev, row){
  ev.preventDefault();
  const wrap = row.parentElement, rows = [...wrap.children], h = row.offsetHeight, y0 = ev.clientY, from = rows.indexOf(row);
  let to = from; row.firstElementChild.classList.add('dragging'); row.style.position = 'relative'; row.style.zIndex = 3;
  const mv = e => { const dy = e.clientY - y0; row.style.transform = `translateY(${dy}px)`; to = Math.max(0, Math.min(rows.length - 1, from + Math.round(dy / h)));
    rows.forEach((r, i) => { if(r === row) return; let s = 0; if(from < to && i > from && i <= to) s = -h; if(from > to && i < from && i >= to) s = h; r.style.transition = 'transform .18s'; r.style.transform = s ? `translateY(${s}px)` : ''; }); };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    const [id] = st.line.splice(from, 1); st.line.splice(to, 0, id); save(); renderMine(); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function lineUp(e, where){ st.line = st.line.filter(x => x !== e.id); if(where === 'next') st.line.unshift(e.id); else st.line.push(e.id); save(); refreshEntries(); note(where === 'next' ? 'Lined up to play next' : 'Lined up at the end'); }

/* ---------- panels ---------- */
function openPanel(v){ v.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add('on'))); }
function closePanel(v){ v.classList.remove('on'); setTimeout(() => { if(!v.classList.contains('on')) v.hidden = true; }, 420); refreshEntries(); }
(function edge(){ // swipe from the left edge to close a panel
  let x0 = 0, y0 = 0, v = null, dx = 0;
  document.addEventListener('touchstart', ev => { const t = ev.touches[0]; v = t.clientX < 24 ? [mineV, searchV].find(p => p.classList.contains('on')) : null; if(v){ x0 = t.clientX; y0 = t.clientY; dx = 0; } }, { passive:true });
  document.addEventListener('touchmove', ev => { if(!v) return; const t = ev.touches[0]; dx = Math.max(0, t.clientX - x0); if(Math.abs(t.clientY - y0) > 50 && dx < 20){ v = null; return; } v.style.transition = 'none'; v.style.transform = `translateX(${dx}px)`; }, { passive:true });
  document.addEventListener('touchend', () => { if(!v) return; v.style.transition = ''; v.style.transform = ''; if(dx > innerWidth * .3) closePanel(v); v = null; });
})();

/* ---------- sheet ---------- */
const sheet = $('#sheet'), scrim = $('#scrim');
function ask(title, opts){
  $('.sheet-in', sheet).innerHTML = `<h3>${esc(title)}</h3>${opts.map((o, i) => `<button type="button" class="opt${o.on ? ' on' : ''}${o.danger ? ' danger' : ''}" data-i="${i}">${esc(o.label)}</button>`).join('')}<button type="button" class="opt cancel" data-i="-1">Cancel</button>`;
  scrim.hidden = false; sheet.setAttribute('aria-hidden', 'false'); requestAnimationFrame(() => { scrim.classList.add('on'); sheet.classList.add('on'); });
  sheet.onclick = ev => { const b = ev.target.closest('[data-i]'); if(!b) return; const i = +b.dataset.i; shut(); if(i >= 0) setTimeout(() => opts[i].run(), 50); };
}
function shut(){ scrim.classList.remove('on'); sheet.classList.remove('on'); sheet.setAttribute('aria-hidden', 'true'); setTimeout(() => { if(!sheet.classList.contains('on')) scrim.hidden = true; }, 360); }
scrim.addEventListener('click', shut);

/* ---------- keeping shows on the phone ---------- */
const db = { p:null,
  open(){ return this.p || (this.p = new Promise((res, rej) => { const r = indexedDB.open('ovn-audio', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); },
  async run(mode, f){ const d = await this.open(); return new Promise((res, rej) => { const t = d.transaction('a', mode), q = f(t.objectStore('a')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); },
  get(k){ return this.run('readonly', s => s.get(k)); }, put(k, v){ return this.run('readwrite', s => s.put(v, k)); }, del(k){ return this.run('readwrite', s => s.delete(k)); }, keys(){ return this.run('readonly', s => s.getAllKeys()); } };
let kept = new Set(), usage = '';
const fetching = new Map();
const measure = () => { try{ navigator.storage.estimate().then(x => { usage = x.usage > 1e6 ? (x.usage > 1e9 ? (x.usage / 1073741824).toFixed(1) + ' GB' : Math.round(x.usage / 1048576) + ' MB') : ''; }); }catch(x){} };
async function keepShow(e){
  if(kept.has(e.id) || fetching.has(e.id)) return;
  if(!navigator.onLine){ note('No signal. Keep it when you’re back online.'); return; }
  fetching.set(e.id, 0); refreshEntries(); note('Keeping it. Carry on browsing.');
  try{ navigator.storage.persist(); }catch(x){}
  for(const s of [{ item:e.item, file:e.file }].concat(e.alts)){
    try{
      const r = await fetch(fileUrl(s.item, s.file), { mode:'cors' }); if(!r.ok) throw 0;
      const total = +r.headers.get('content-length') || e.size || 0; let blob;
      if(r.body && r.body.getReader){ const rd = r.body.getReader(), parts = []; let got = 0, t = 0;
        for(;;){ const { done, value } = await rd.read(); if(done) break; parts.push(value); got += value.length; if(total){ fetching.set(e.id, got / total); if(Date.now() - t > 800){ t = Date.now(); refreshEntries(); } } }
        blob = new Blob(parts, { type:'audio/mpeg' }); } else blob = await r.blob();
      await db.put(e.id, blob); kept.add(e.id); fetching.delete(e.id); measure(); refreshEntries(); note('Kept. It plays with no signal now.'); return;
    }catch(x){}
  }
  fetching.delete(e.id); refreshEntries(); note('That didn’t finish. The phone may be full, or the signal dropped.', 3600);
}
async function dropShow(e){ try{ await db.del(e.id); }catch(x){} kept.delete(e.id); measure(); refreshEntries(); if(mineV.classList.contains('on')) renderMine(); note('Removed from this phone'); }

/* ---------- topic times ---------- */
let MOM = null, momP = null;
const loadMoments = () => momP || (momP = fetch('moments.json').then(r => r.ok ? r.json() : {}).then(j => (MOM = j.dates || {})).catch(() => (MOM = {})));
function momentsFor(e){
  if(!MOM || !e || !e.date) return null; const o = MOM[e.date]; if(!o) return null;
  const len = (audio.dataset.id === e.id && audio.duration) || e.length || 0;
  const f = o.find(x => x.len && len && Math.abs(x.len - len) / x.len < .04); // times only hold for the same recording
  return f && Object.keys(f.m).length ? f.m : null;
}

/* ---------- playing ---------- */
const audio = $('#audio'), player = $('#player'), seek = $('#seek'), onair = $('#onair');
let blobUrl = null, sleepAt = 0, sleepEnd = false, pausedAt = 0, lastSave = 0, lastPos = 0, scrubbing = false;
const tried = new Map();
const cur = () => get(audio.dataset.id);
async function load(e, go, at){
  if(go && !navigator.onLine && !kept.has(e.id)){ note('No signal, and this one isn’t kept on the phone.', 3400); return; }
  if(audio.dataset.id && audio.dataset.id !== e.id) persist();
  if(blobUrl){ URL.revokeObjectURL(blobUrl); blobUrl = null; }
  audio.dataset.id = e.id; tried.delete(e.id);
  let src = streamUrl(e);
  if(kept.has(e.id)){ try{ const b = await db.get(e.id); if(b){ blobUrl = URL.createObjectURL(b); src = blobUrl; } }catch(x){} }
  audio.src = src;
  const p = st.pos[e.id], from = at != null ? at : (p && !heard(e.id) ? p.t : 0);
  audio.addEventListener('loadedmetadata', () => { if(from && from < audio.duration - 5) audio.currentTime = from; audio.playbackRate = st.prefs.speed; drawTicks(); }, { once:true });
  audio.playbackRate = st.prefs.speed;
  st.line = st.line.filter(x => x !== e.id); st.last = e.id; save();
  drawPlayer(e); meta(e);
  if(go) audio.play().catch(() => note('Tap play to start'));
  syncPlay(); refreshEntries();
}
function drawPlayer(e){
  onair.hidden = false; document.body.classList.add('has-air');
  $('.oa-who', onair).textContent = e.who;
  $('.pl-who').textContent = e.who; $('.pl-what').textContent = e.what; $('.pl-what').hidden = !e.what;
  $('#plDate').textContent = longDate(e.date); $('#plProg').textContent = [weekday(e.date) && new Date(e.date + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday:'long', timeZone:'UTC' }), PROGS[e.prog]].filter(Boolean).join('. ');
  $('#optTopics').hidden = true; loadMoments().then(() => { if(audio.dataset.id === e.id) $('#optTopics').hidden = !momentsFor(e); });
  drawTicks(); times(); syncOpts();
}
function drawTicks(){
  const e = cur(); const d = audio.duration || (e && e.length) || 0; if(!d) return;
  let h = ''; for(let t = 900; t < d; t += 900){ const hr = t % 3600 === 0; h += `<i class="${hr ? 'hr' : ''}" style="left:${t / d * 100}%"></i>${hr ? `<em style="left:${t / d * 100}%">${t / 3600}h</em>` : ''}`; }
  $('#ticks').innerHTML = h;
}
function syncPlay(){
  const paused = audio.paused, e = cur();
  $('.pk-main').innerHTML = paused ? I.play : I.pause; $('.pk-main').setAttribute('aria-label', paused ? 'Play' : 'Pause');
  $('.oa-pp').innerHTML = paused ? I.play : I.pause; $('.oa-pp').setAttribute('aria-label', paused ? 'Play' : 'Pause');
  onair.classList.toggle('playing', !paused);
  const s = $('.pl-state'); s.textContent = paused ? 'Paused' : 'On air'; s.classList.toggle('lit', !paused);
  if('mediaSession' in navigator) navigator.mediaSession.playbackState = paused ? 'paused' : 'playing';
  times();
}
function times(){
  const e = cur(); if(!e) return;
  const d = audio.duration || e.length || 0, t = audio.currentTime || (st.pos[e.id] && !heard(e.id) ? st.pos[e.id].t : 0);
  if(!scrubbing){ const f = d ? t / d : 0; seek.value = Math.round(f * 1000); $('#fill').style.width = f * 100 + '%'; $('#head').style.left = f * 100 + '%'; $('#plCur').innerHTML = clockHTML(t); }
  $('#plDur').textContent = d ? 'of ' + hms(d) : '';
  $('#plPos').textContent = hms(t); $('#plLeft').textContent = d ? '−' + hms(d - t) : '';
  $('.oa-when', onair).textContent = `${audio.paused ? 'Paused' : 'On air'}, ${d ? left(d - t) : PROGS[e.prog]}`;
}
const toggle = () => { if(!cur()) return; if(audio.paused) audio.play().catch(() => note('It won’t start just now. Try again in a moment.')); else audio.pause(); };
const skip = s => { if(!cur()) return; audio.currentTime = Math.max(0, Math.min((audio.duration || 1e9) - 1, audio.currentTime + s)); times(); };
function persist(){ const id = audio.dataset.id; if(!id || !audio.duration) return; st.pos[id] = { t:Math.floor(audio.currentTime), d:Math.floor(audio.duration), at:Date.now() }; save(); }
seek.addEventListener('input', () => { scrubbing = true; const d = audio.duration || 0, f = seek.value / 1000; $('#fill').style.width = f * 100 + '%'; $('#head').style.left = f * 100 + '%'; $('#plCur').innerHTML = clockHTML(f * d); });
seek.addEventListener('change', () => { scrubbing = false; if(audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; persist(); times(); });
audio.addEventListener('timeupdate', () => {
  if(!document.hidden) times();
  if(Date.now() - lastSave > 10000){ lastSave = Date.now(); persist(); }
  if(sleepAt && Date.now() >= sleepAt){ sleepAt = 0; audio.pause(); syncOpts(); note('Sleep timer. Goodnight.'); }
  if(audio.duration && navigator.mediaSession && navigator.mediaSession.setPositionState && Date.now() - lastPos > 5000){ lastPos = Date.now(); try{ navigator.mediaSession.setPositionState({ duration:audio.duration, position:Math.min(audio.currentTime, audio.duration), playbackRate:audio.playbackRate || 1 }); }catch(x){} }
});
audio.addEventListener('play', () => { if(st.prefs.rewind && pausedAt && Date.now() - pausedAt > 300000 && audio.currentTime > 15) audio.currentTime -= 10; pausedAt = 0; syncPlay(); refreshEntries(); });
audio.addEventListener('pause', () => { pausedAt = Date.now(); persist(); syncPlay(); refreshEntries(); });
audio.addEventListener('durationchange', drawTicks);
audio.addEventListener('ended', () => {
  const e = cur(); if(e){ st.pos[e.id] = { t:Math.floor(audio.duration || 0), d:Math.floor(audio.duration || 0), at:Date.now(), done:true }; save(); }
  if(sleepEnd){ sleepEnd = false; syncOpts(); note('Sleep timer. Goodnight.'); refreshEntries(); return; }
  next(); refreshEntries();
});
audio.addEventListener('error', () => {
  const e = cur(), src = audio.getAttribute('src'); if(!e || !src) return;
  const t = audio.currentTime, again = () => { audio.addEventListener('loadedmetadata', () => { if(t) audio.currentTime = t; }, { once:true }); audio.play().catch(() => {}); };
  if(!src.startsWith('blob:') && src !== fileUrl(e.item, e.file) && !tried.has(e.id)){ delete HOSTS[e.item]; audio.src = fileUrl(e.item, e.file); again(); return; }
  const done = tried.get(e.id) || new Set(); tried.set(e.id, done);
  const alt = e.alts.find(a => !done.has(a.item + '/' + a.file));
  if(alt){ done.add(alt.item + '/' + alt.file); audio.src = fileUrl(alt.item, alt.file); again(); note('Trying another copy of this night…'); return; }
  note('This night won’t load right now. Try again in a moment, or pick another.', 4000);
});
function next(){
  const n = st.line[0] && get(st.line[0]); if(n){ load(n, true); return; }
  const e = cur(); if(!e || !st.prefs.carryOn) return;
  const l = EPS.filter(x => x.prog === e.prog && x.date), i = l.findIndex(x => x.id === e.id), nx = l.slice(i + 1).find(x => !heard(x.id));
  if(nx){ load(nx, true); note('Next night: ' + longDate(nx.date)); }
}
// the Lock Screen gets a typeset card, drawn in the app's own typeface
async function art(e){
  try{ await document.fonts.load('900 40px "Schibsted Grotesk"'); }catch(x){}
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = '#E8E9EB'; g.fillRect(0, 0, S, S);
  g.fillStyle = '#E3170A'; g.beginPath(); g.arc(S - 62, 62, 24, 0, 7); g.fill();
  g.fillStyle = '#000'; g.font = '700 26px "Schibsted Grotesk", Helvetica, Arial'; g.fillText(PROGS[e.prog], 36, 72); g.font = '500 26px "Schibsted Grotesk", Helvetica, Arial'; g.fillText(longDate(e.date), 36, 106);
  let fs = 92, lines;
  for(;;){ g.font = `900 ${fs}px "Schibsted Grotesk", Helvetica, Arial`; lines = []; let line = '';
    for(const w of e.who.split(/\s+/)){ const t = line ? line + ' ' + w : w; if(g.measureText(t).width > S - 72 && line){ lines.push(line); line = w; } else line = t; }
    lines.push(line); if((lines.length <= 3 && lines.every(l => g.measureText(l).width <= S - 72)) || fs <= 44) break; fs -= 6; }
  lines.slice(0, 3).forEach((l, i, a) => g.fillText(l, 34, S - 40 - (a.length - 1 - i) * fs * .98));
  return new Promise(r => c.toBlob(b => r(b ? URL.createObjectURL(b) : ''), 'image/png'));
}
async function meta(e){
  if(!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
  const m = { title:e.what ? `${e.who}: ${e.what}` : e.who, artist:`Art Bell, ${PROGS[e.prog]}`, album:longDate(e.date) };
  navigator.mediaSession.metadata = new MediaMetadata(m);
  const src = await art(e); if(src && audio.dataset.id === e.id) navigator.mediaSession.metadata = new MediaMetadata(Object.assign(m, { artwork:[{ src, sizes:'512x512', type:'image/png' }] }));
}
if('mediaSession' in navigator){
  const set = (a, f) => { try{ navigator.mediaSession.setActionHandler(a, f); }catch(x){} };
  set('play', () => audio.play()); set('pause', () => audio.pause());
  set('seekbackward', d => skip(-((d && d.seekOffset) || st.prefs.back))); set('seekforward', d => skip((d && d.seekOffset) || st.prefs.fwd));
  set('seekto', d => { audio.currentTime = d.seekTime; persist(); });
}
function syncOpts(){
  $('#optSpeed').textContent = (st.prefs.speed === 1 ? '1' : String(st.prefs.speed)) + '×'; $('#optSpeed').classList.toggle('on', st.prefs.speed !== 1);
  const s = $('#optSleep'); s.classList.toggle('on', !!(sleepAt || sleepEnd)); s.textContent = sleepEnd ? 'Sleep: end' : sleepAt ? `Sleep: ${Math.max(1, Math.round((sleepAt - Date.now()) / 60000))}m` : 'Sleep';
  $('#backN').textContent = st.prefs.back; $('#fwdN').textContent = st.prefs.fwd;
  $('[data-do="back"].pk').setAttribute('aria-label', `Back ${st.prefs.back} seconds`); $('[data-do="fwd"].pk').setAttribute('aria-label', `On ${st.prefs.fwd} seconds`);
}
setInterval(() => { if(sleepAt) syncOpts(); }, 30000);
const openPlayer = () => { if(!cur()) return; player.classList.add('on'); player.setAttribute('aria-hidden', 'false'); times(); };
const closePlayer = () => { player.classList.remove('on'); player.setAttribute('aria-hidden', 'true'); };
(function(){ let y0 = 0, dy = 0, on = false;
  player.addEventListener('touchstart', ev => { if(ev.target.closest('input, .pl-keys, .pl-opts, .pl-tape')) return; on = true; y0 = ev.touches[0].clientY; dy = 0; }, { passive:true });
  player.addEventListener('touchmove', ev => { if(!on) return; dy = Math.max(0, ev.touches[0].clientY - y0); if(dy > 6){ player.style.transition = 'none'; player.style.transform = `translateY(${dy}px)`; } }, { passive:true });
  player.addEventListener('touchend', () => { if(!on) return; on = false; player.style.transition = ''; player.style.transform = ''; if(dy > 130) closePlayer(); });
})();

/* ---------- taps ---------- */
function theme(){ const t = st.prefs.theme; if(t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; }
document.addEventListener('click', ev => {
  const f = ev.target.closest('[data-filter]');
  if(f){ st.filter = f.dataset.filter; save(); renderLog(); logEl.scrollTop = 0; return; }
  const a = ev.target.closest('[data-do]');
  if(!a){ const en = ev.target.closest('.e[data-id]'); if(en) toggleEntry(en); return; }
  const e = a.dataset.id ? get(a.dataset.id) : null;
  switch(a.dataset.do){
    case 'search': openPanel(searchV); searchV.focus(); break;
    case 'mine': renderMine(); openPanel(mineV); break;
    case 'close': closePanel(a.closest('.panel')); break;
    case 'find': { closePlayer(); if(!searchV.classList.contains('on')) openPanel(searchV); searchV.run(a.dataset.q); const fd = $('#found'); if(fd) fd.scrollTop = 0; } break;
    case 'goto': gotoEntry(a.dataset.id); break;
    case 'hideHint': st.hint = false; save(); a.closest('.hint').remove(); break;
    case 'play': if(!e) break; if(audio.dataset.id === e.id) toggle(); else load(e, true); break;
    case 'jump': if(!e) break; { const t = Math.max(0, +a.dataset.t - 10); if(audio.dataset.id === e.id){ audio.currentTime = t; audio.play().catch(() => {}); } else load(e, true, t); note('Jumping to ' + hms(t)); closeTopics(); } break;
    case 'lineup': if(!e) break; ask(e.who, [{ label:'Play next', run:() => lineUp(e, 'next') }, { label:'Play at the end', run:() => lineUp(e, 'last') }].concat(st.line.includes(e.id) ? [{ label:'Take off the line-up', danger:true, run:() => { st.line = st.line.filter(x => x !== e.id); save(); refreshEntries(); } }] : [])); break;
    case 'unline': ev.stopPropagation(); st.line = st.line.filter(x => x !== a.dataset.id); save(); renderMine(); refreshEntries(); break;
    case 'clearLine': ask('Clear the line-up?', [{ label:`Clear ${plural(st.line.length, 'show')}`, danger:true, run:() => { st.line = []; save(); renderMine(); refreshEntries(); } }]); break;
    case 'keep': if(!e) break; if(kept.has(e.id)) ask('Remove from this phone?', [{ label:'Remove', danger:true, run:() => dropShow(e) }]); else keepShow(e); break;
    case 'mark': if(!e) break; if(st.marks[e.id]) delete st.marks[e.id]; else st.marks[e.id] = Date.now(); save(); refreshEntries(); break;
    case 'heard': if(!e) break; if(heard(e.id)) delete st.pos[e.id]; else st.pos[e.id] = { t:e.length || 0, d:e.length || 0, at:Date.now(), done:true }; save(); refreshEntries(); break;
    case 'pref': { const k = a.dataset.k; let v = a.dataset.v; v = v === undefined ? !st.prefs[k] : isNaN(+v) ? v : +v; st.prefs[k] = v; save(); if(k === 'theme') theme(); syncOpts(); renderMine(); } break;
    case 'dropAll': ask('Remove every kept show from this phone?', [{ label:`Remove ${plural(kept.size, 'show')}`, danger:true, run:async () => { for(const id of [...kept]){ try{ await db.del(id); }catch(x){} } kept.clear(); measure(); renderMine(); refreshEntries(); note('Removed'); } }]); break;
    case 'closePlayer': closePlayer(); break;
    case 'playerInfo': { const c = cur(); if(!c) break; closePlayer(); [mineV, searchV].forEach(v => v.classList.contains('on') && closePanel(v)); gotoEntry(c.id); } break;
    case 'toggle': toggle(); break;
    case 'back': skip(-st.prefs.back); break;
    case 'fwd': skip(st.prefs.fwd); break;
    case 'speed': ask('Speed', [.8, 1, 1.1, 1.2, 1.35, 1.5, 1.75, 2].map(v => ({ label:v === 1 ? '1× (as broadcast)' : v + '×', on:st.prefs.speed === v, run:() => { st.prefs.speed = v; audio.playbackRate = v; save(); syncOpts(); } }))); break;
    case 'sleep': ask('Sleep timer', [['off','Off'],[15,'In 15 minutes'],[30,'In 30 minutes'],[45,'In 45 minutes'],[60,'In an hour'],[90,'In an hour and a half'],['end','When this night ends']].map(([v, l]) => ({ label:l,
        on:(v === 'end' && sleepEnd) || (v === 'off' && !sleepAt && !sleepEnd), run:() => { sleepEnd = v === 'end'; sleepAt = typeof v === 'number' ? Date.now() + v * 60000 : 0; syncOpts(); if(v !== 'off') note(v === 'end' ? 'Stops when this night ends' : `Stops in ${l.replace('In ', '')}`); } }))); break;
    case 'topics': { const c = cur(), m = c && momentsFor(c); if(!m) break; $('.sheet-in', sheet).innerHTML = `<h3>What comes up, and when</h3><div style="padding:0 var(--m)">${Object.entries(m).flatMap(([k, ts]) => ts.slice(0, 3).map(t => [t, k])).sort((x, y) => x[0] - y[0]).map(([t, k]) => `<button type="button" class="jr" data-do="jump" data-id="${esc(c.id)}" data-t="${t}"><span>${hms(t)}</span>${esc(k)}</button>`).join('')}</div><button type="button" class="opt cancel" data-do="closeTopics">Done</button>`;
        sheet.onclick = null; scrim.hidden = false; requestAnimationFrame(() => { scrim.classList.add('on'); sheet.classList.add('on'); }); } break;
    case 'closeTopics': closeTopics(); break;
    case 'airplay': if(audio.webkitShowPlaybackTargetPicker) audio.webkitShowPlaybackTargetPicker(); else note('Pick a speaker from Control Centre'); break;
  }
});
function closeTopics(){ if(sheet.classList.contains('on')) shut(); }
onair.addEventListener('click', ev => { if(ev.target.closest('.oa-pp')){ ev.stopPropagation(); toggle(); return; } openPlayer(); });
document.addEventListener('keydown', ev => { if(ev.key === 'Escape'){ if(sheet.classList.contains('on')) shut(); else if(player.classList.contains('on')) closePlayer(); else [searchV, mineV].forEach(v => v.classList.contains('on') && closePanel(v)); } });
addEventListener('pagehide', () => { persist(); clearTimeout(saveT); try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){} });
document.addEventListener('visibilitychange', () => { if(document.hidden){ persist(); clearTimeout(saveT); try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){} } else times(); });

/* ---------- start ---------- */
(async function start(){
  theme(); buildSearch(); syncOpts();
  logEl.innerHTML = '<p class="skel">Fetching the log…</p>';
  try{ kept = new Set(await db.keys() || []); }catch(x){} measure();
  let cat = null; try{ const r = await fetch('catalogue.json'); if(r.ok) cat = await r.json(); }catch(x){}
  if(!cat){ logEl.innerHTML = `<div class="empty"><b>The log didn’t load</b>Check the signal, then <button type="button" class="lk" onclick="location.reload()">try again</button>.</div>`; return; }
  prepare(cat); renderLog(); searchV.run(); refreshEntries();
  if(st.at) requestAnimationFrame(() => { logEl.scrollTop = st.at; running(); });
  const last = st.last && get(st.last); if(last) load(last, false);
})();
if('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
