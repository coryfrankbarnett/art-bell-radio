// Builds catalogue.json for the app from library.json and topics.json.
// The rules below came over from the first version of the app: they turn archive.org
// file names into dated, titled shows, keep Art's own nights only, and tidy the titles.
// Run with: node tools/build_catalogue.mjs
import fs from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const read = f => JSON.parse(fs.readFileSync(root + f, 'utf8'));
const EXTRA_SOURCES = new Set(['art-bell-episodes','art-bell-archive','art-bell-1990-2000','art-bell-2001-to-2010']);
let hosts = {};
let episodes = [];
let TOPICS = null, MENTIONED = {};

const niceDate = d => { if(!d) return 'Undated'; if(d.length===4) return d; const [y,m,dd]=d.split('-'); if(+m < 1) return y; if(+dd < 1) return new Date(+y, +m-1, 1).toLocaleDateString('en-GB',{month:'short',year:'numeric'}); return new Date(+y, +m-1, +dd).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}); };
const PERSON_RE = /^((Father|Fr\.?|Dr\.?|Prof\.?|Major|Maj\.?|Rev\.?|Col\.?|Sir|Gen\.?|Lt\.?)\s)?[A-Z][a-z’'.-]+(\s(de|van|von|St\.?))?(\s[A-Z][\w’'.-]*){1,3}$/;
const NOT_PERSON_RE = /^(Open Lines|Hurricane Hunter|Time Travel|Area 51|Ghost to Ghost|Remote Viewing|Earth Changes|Art’s|Art's|Past Life|Near Death|Cancer|Crop Circles|Comet|Ancient|Alien|UFO|The )/i;
const cleanPart = x => x.replace(/\([^)]*\)/g, '').replace(/\bfirst appear\w*\b/i, '').replace(/,\s*(M\.?D\.?|Ph\.?D\.?|Jr\.?)$/i, '').split(/(?<!\b(?:[A-Z][a-z]{0,2}|Prof))\.\s+(?=[A-Z][a-z])/)[0].trim();
const nameCache = new Map();
let knownGuests = null;
function guestIndex(){
  if(knownGuests && knownGuests.n === episodes.length) return knownGuests.list;
  const c = new Map(); episodes.forEach(e => (e.guests || []).forEach(g => c.set(g, (c.get(g) || 0) + 1)));
  knownGuests = { n: episodes.length, list: [...c.keys()].filter(g => g.split(' ').length >= 2).sort((a, b) => b.length - a.length) };
  return knownGuests.list;
}
/* Works out the cover headline (a person, where there is one) and the topic for any show title */
function nameParts(e){
  if(nameCache.has(e.id)) return nameCache.get(e.id);
  let t = e.title.replace(/^(\d{2,4}[-x\d]*\s*[–-]\s*)+/i, '').replace(/^(AB\s+)?(Dreamland|Coast to Coast AM)( with Art Bell)?\s*[–-]\s*/i, '').replace(/^\d{4}-\d{2}-\d{2}\s*-\s*/, '').trim();
  t = t.replace(/\s*\((redo|partial|repeat|replay[^)]*|missing[^)]*)\)\s*$/i, '').trim();
  let part = '';
  const pm = t.match(/\s(\d)-(\d)$/) || t.match(/\s\(?(?:Part|Pt\.?)\s*(\d+)\)?(?:\s*of\s*(\d+))?$/i) || t.match(/\s\(?hours?\s*(\d)(?:\s*[-–]\s*(\d))?\)?$/i);
  if(pm){ part = pm[2] && /\d-\d$/.test(pm[0]) ? `Part ${pm[1]} of ${pm[2]}` : /hour/i.test(pm[0]) ? pm[0].trim().replace(/[()]/g, '') : `Part ${pm[1]}`; t = t.slice(0, pm.index).trim(); }
  let head = '', topic = '';
  const yr = t.match(/^(\d{4})(\s+(.*))?$/);
  if(yr){
    const m = e.date ? +e.date.slice(5, 7) : 0, rest = (yr[3] || '').replace(/\([^)]*\)/g, '').trim();
    if(/ghost/i.test(t) || m === 10 || m === 11){ head = 'Ghost to Ghost'; topic = `Halloween ${yr[1]}` + (/partial/i.test(e.title) ? ' (partial)' : ''); }
    else if(/predict/i.test(t) || m === 12 || m === 1){ head = 'Predictions'; topic = `For ${+yr[1] + (m === 12 ? 1 : 0)}` + (rest.replace(/predictions/i, '').trim() ? ' · ' + rest.replace(/predictions/i, '').trim() : ''); }
    else { head = 'Open Lines'; topic = yr[1] + (rest ? ' · ' + rest : ''); }
  } else {
    const parts = t.split(/\s+[–-]\s+/).map(cleanPart).filter(Boolean);
    if(parts.length > 1 || /\s[–-]\s/.test(t)){
      head = parts.find(x => PERSON_RE.test(x) && !NOT_PERSON_RE.test(x)) || (e.guests || []).find(x => !NOT_PERSON_RE.test(x)) || parts[0] || t;
      const h = head.toLowerCase();
      topic = parts.filter(x => x && !x.toLowerCase().includes(h) && !h.includes(x.toLowerCase()) && !(PERSON_RE.test(x) && !NOT_PERSON_RE.test(x)) && !/^first show$/i.test(x))[0] || '';
    } else {
      const one = cleanPart(t) || t;
      const ol = one.match(/^Open Lines\b[\s:,-]*(.*)$/i);
      const known = guestIndex().find(g => one.toLowerCase().startsWith(g.toLowerCase() + ' ') || one.toLowerCase().startsWith(('dr ' + g).toLowerCase() + ' ') || one.toLowerCase().startsWith(('dr. ' + g).toLowerCase() + ' '));
      if(ol){ head = 'Open Lines'; topic = ol[1].replace(/\.$/, ''); }
      else if(known){ const cut = one.toLowerCase().indexOf(known.toLowerCase()) + known.length; head = one.slice(0, cut).trim(); topic = one.slice(cut).replace(/^[\s,:&-]+/, '').trim(); }
      else {
        const w = one.match(/^(.*?)\s+with\s+((?:Dr\.?\s|Prof\.?\s)?[A-Z][\w.'’-]+(?:\s[A-Z][\w.'’-]+){1,2})$/);
        const nm = one.match(/^((?:Dr\.?|Prof\.?|Major)\s)?((?:[A-Z]\.\s?)?[A-Z][a-z'’-]+\s(?!The\b|Of\b|And\b)[A-Z][a-z'’-]+)\s(.+)$/);
        if(w){ head = w[2]; topic = w[1]; }
        else if(nm && nm[3].split(' ').length >= 2 && !NOT_PERSON_RE.test(nm[2])){ head = ((nm[1] || '') + nm[2]).trim(); topic = nm[3]; }
        else head = one;
      }
    }
  }
  const gk = x => x.toLowerCase().replace(/\b(dr|prof|major|maj|rev|col|father|fr|sir)\b\.?/g, '').replace(/[^a-z]/g, '');
  const canon = (e.guests || []).find(g => gk(g) === gk(head)); if(canon && !/^(Dr|Father|Fr|Major|Prof)\b/.test(head)) head = canon;
  if(part) topic = topic ? `${topic} · ${part}` : part;
  const out = { head, topic };
  nameCache.set(e.id, out); return out;
}
function headOf(e){ return nameParts(e).head; }
function topicOf(e){ return nameParts(e).topic; }
function hashStr(str){ let h = 2166136261; for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function normaliseShow(s){
  const l = s.toLowerCase();
  if(/ghost to ghost/.test(l)) return 'Ghost to Ghost';
  if(/somewhere in time/.test(l)) return 'Somewhere in Time';
  if(/midnight in the desert/.test(l)) return 'Midnight in the Desert';
  if(/dark matter/.test(l)) return 'Dark Matter';
  if(/dreamland/.test(l)) return 'Dreamland';
  if(/area 2000/.test(l)) return 'Area 2000';
  if(/coast|c2c|open lines/.test(l)) return 'Coast to Coast AM';
  return 'Art Bell';
}
const parseLength = v => !v ? 0 : /^\d+(\.\d+)?$/.test(v) ? +v : v.split(':').reduce((a,x)=>a*60+(+x||0),0);
const SHOW_PREFIX = /^(ab|art bell|art-bell)?\s*(c2c|mitd|dreamland|dark matter|somewhere in time|area 2000|ghost to ghost|coast to coast am|coast to coast)?\s*(with art bell)?\s*[-–:]*\s*/i;
function cleanTitle(t){
  if(!/\s/.test(t) && /-/.test(t)) t = t.replace(/-/g, ' ');                      // Art-Bell-Somewhere-in-Time-Guest-Topic
  let prev; do { prev = t; t = t.replace(SHOW_PREFIX, '').trim(); } while(t !== prev && t);
  t = t.replace(/^(art bell|ab)\s+(mitd|dreamland|sit)\b\s*[-–:]?\s*/i, '').replace(/^(sit|mitd)\s+/i, '');
  return t.replace(/\s{2,}/g, ' ').replace(/^[\s\-–:]+|[\s\-–:]+$/g, '');
}
// For gap-filling files that don't name their programme: what Art was hosting on that date
function showByDate(d){
  const y = +d.slice(0, 4), dow = new Date(d + 'T12:00:00Z').getUTCDay();
  if(d >= '2015-07-01') return 'Midnight in the Desert';
  if(d >= '2013-09-01' && d <= '2013-11-30') return 'Dark Matter';
  if(dow === 0 && y >= 1994 && y <= 1998) return 'Dreamland';
  return 'Coast to Coast AM';
}
function parseFile(item, f, itemTitle){
  const base = f.name.split('/').pop().replace(/\.mp3$/i,'');
  let date = '', rest = base, m;
  if((m = base.match(/(\d{4})[-_.](\d{2})[-_.](\d{2})/))){ date = +m[1] ? `${m[1]}-${m[2]}-${m[3]}` : ''; rest = base.replace(m[0],''); }
  else if((m = base.match(/(?<!\d)(\d{2})[-_.](\d{2})[-_.]((?:19|20)\d{2})(?!\d)/))){ date = `${m[3]}-${m[1]}-${m[2]}`; rest = base.replace(m[0],''); } // US style MM-DD-YYYY
  else if((m = base.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2}),?\s+((?:19|20)\d{2})\b/i))){ date = `${m[3]}-${String('janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[1].toLowerCase()) / 3 + 1).padStart(2,'0')}-${m[2].padStart(2,'0')}`; rest = base.replace(m[0],''); }
  else if((m = base.match(/\((\d{1,2})-(\d{1,2})-(\d{2})\)/))){ const yy = +m[3]; date = `${yy > 50 ? 1900 + yy : 2000 + yy}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}`; rest = base.replace(m[0],''); }
  else if((m = base.match(/(?<!\d)(19[89]\d|20[0-2]\d)(?!\d)/))){ date = m[1]; }
  const under = /_/.test(rest) && rest === rest.toLowerCase();
  rest = rest.replace(/_/g,' ').replace(/^[\s\-–]+|[\s\-–]+$/g,'');
  if(EXTRA_SOURCES.has(item)){
    rest = rest.replace(/\s*[-–]\s+|\s+[-–]\s*/g, ' - ');
    if(!/ - /.test(rest) && /-/.test(rest)){
      const bits = rest.split('-').map(x => x.trim()).filter(Boolean);
      // words joined by hyphens (Art-Bell-SIT-Open-Lines-…) are one title, not separate parts
      rest = bits.length >= 4 && bits.filter(x => !/\s/.test(x)).length / bits.length > .7 ? bits.join(' ') : bits.join(' - ');
    }
    if(/^art bell sit\b/i.test(rest)){ rest = rest.replace(/^art bell sit\s*/i, 'Somewhere in Time - '); }
    rest = rest.replace(/^art bell\s+/i, '').replace(/^[\s,.\-–]+/, '');
    if(under) rest = rest.replace(/\b([a-z])([a-z']*)/g, (m, a, b) => /^(of|the|and|in|on|a|an|to|for|with|vs)$/.test(m) ? m : a.toUpperCase() + b).replace(/^./, c => c.toUpperCase());
  }
  let parts = rest.split(/\s+[-–]\s+/).map(s=>s.trim()).filter(Boolean);
  let hint = '';
  if(EXTRA_SOURCES.has(item)){
    parts = parts.filter(x => { if(/^(coast|c2cam|c2c|coast am)$/i.test(x)){ hint = 'Coast to Coast AM'; return false; } return !/^(art bell|ab)$/i.test(x); });
    if(!parts.length) parts = [hint || 'Coast to Coast AM'];
  }
  const showRx = /(coast to coast|c2c|dreamland|dark matter|midnight in the desert|mitd|area 2000|somewhere in time|ghost to ghost)/i;
  let show = '';
  while(parts.length > 1 && (showRx.test(parts[0]) || /^(ab|art bell)$/i.test(parts[0])) && parts[0].length < 60){ const p0 = parts.shift(); if(!show && showRx.test(p0)) show = p0; }
  if(!show && hint) show = hint;
  if(!show){ const mm = (rest+' '+(EXTRA_SOURCES.has(item) ? '' : item+' '+itemTitle)).match(showRx); show = mm ? mm[0] : (EXTRA_SOURCES.has(item) && date.length === 10 ? showByDate(date) : 'Art Bell'); }
  if(/mitd/i.test(show)) show = 'Midnight in the Desert';
  const title = cleanTitle(parts.join(' – ')) || cleanTitle(rest) || base;
  if(EXTRA_SOURCES.has(item)){
    // a programme name in a topic ("Dark Matter and Hubble") isn't the programme, outside the years it ran
    const ns = normaliseShow(show);
    if((ns === 'Dark Matter' && !date.startsWith('2013')) || (ns === 'Midnight in the Desert' && !/^201[56]/.test(date))) show = date.length === 10 ? showByDate(date) : 'Coast to Coast AM';
    let t2 = title.replace(/^\d{1,2}[-.]\d{1,2}[-.]\d{2,4}\s*[–-]?\s*/, '').replace(/^coast\s+(?!to)/i, '').trim();
    if(normaliseShow(show) === 'Ghost to Ghost' && t2.length < 12) t2 = 'Ghost to Ghost ' + date.slice(0, 4);
    return { id:item+'/'+f.name, item, file:f.name, date, year:date.slice(0,4), show:normaliseShow(show), title:t2 || title, size:+f.size||0, length:parseLength(f.length) };
  }
  return { id:item+'/'+f.name, item, file:f.name, date, year:date.slice(0,4), show:normaliseShow(show), title, size:+f.size||0, length:parseLength(f.length) };
}
const NOT_GUEST = /^(global warming|ab\b|ab dreamland|reverse speech|climate change|theoretical physics|open lines|area 51|coast to coast|ghost to ghost|dark matter|dreamland|midnight in the desert|somewhere in time|predictions|annual|y2k|best of|halloween|launch night|callers|part \d|hour \d|the |art bell|art’s|art's)/i;
const TOPIC_WORDS = /\b(project|viewing|cosmology|hole|lines|experiment|changes|lives|forecasts?|warning|extinctions?|disclosure|abductions?|ufos?|ghosts?|aliens?|time|travel|prophecy|prophecies|predictions?|earth|area|remote|psychic|conspiracy|government|science|show|night|special|update|news|report|bigfoot|sasquatch|crop|circles|end|world|dreams?|angels?|demons?|energy|health|planet|nibiru|mars|moon|sun|space|war|secrets?|hidden|ancient|lost|myster(y|ies)|hour|part|interview|music|callers?|weather|history|stories|story|theory|technology|mind|control|cosmic|universe|healing|spirits?|paranormal|phenomena|cattle|mutilations?|disasters?|economy|collapse|survival|vortex|portal|pyramids?|atlantis|egypt|bible|religion|church|vampires?|werewolves|monsters?|creatures?|cryptids?|reptilians?|greys?|contact|encounters?|sightings?|roswell|military|nasa|cia|fbi|chemtrails|weather|y2k|millennium|apocalypse|armageddon|rapture|consciousness|medicine|cancer|vaccines?|food|water|oil|money|gold|markets?|crash|tribute|memorial|best|classic|special|replay|rebroadcast|first|last|final|day|week|year)\b/i;
const GUEST_ALIASES = { 'john zajack':'John Zajack', 'gordon-michael scallion':'Gordon Michael Scallion', 'robert morning sky':'Robert Morningsky', "brian o' leary":"Brian O'Leary", 'linda howe':'Linda Moulton Howe', 'richard hoagland':'Richard C. Hoagland', 'richard c hoagland':'Richard C. Hoagland', 'david oates':'David John Oates' };
function normGuest(g){
  g = g.replace(/^(Major|Maj\.?|Dr\.?|Doctor|Prof\.?|Professor|Rev\.?|Col\.?|Sgt\.?|Mr\.?|Mrs\.?|Ms\.?|Father|Fr\.?)\s+/i, '').replace(/\b([A-Z])\s/g, '$1. ').replace(/\.\./g,'.').trim();
  return GUEST_ALIASES[g.toLowerCase().replace(/\./g,'')] || g;
}
function guestsOf(title){
  const parts = title.split(/\s+[–-]\s+|,\s*|\s+&\s+|\s+and\s+|\s+with\s+/).map(x => x.trim());
  const names = parts.filter(x =>
    /^(Dr\.?|Prof\.?|Rev\.?|Col\.?|Maj\.?|Major|Sgt\.?)?\s?[A-Z][\w'’.-]+(\s(de|van|von|del|la|St\.?))?(\s[A-Z][\w'’.-]*){1,2}$/.test(x) && !NOT_GUEST.test(x) && !TOPIC_WORDS.test(x) && !/\b(future|crisis|discovered|bases|death|life|disease|trends|extension|regression|hereafter|visions|threats|debate|hoax|night|stories)\b/i.test(x)).map(normGuest);
  return [...new Set(names)];
}
const addHay = e => (e.guests = guestsOf(e.title), e.hay = (e.date+' '+niceDate(e.date)+' '+e.show+' '+e.title).toLowerCase(), e.nd = niceDate(e.date), e);

// Programmes left out of the app
const HIDDEN_SHOWS = new Set(['Area 2000', 'Art Bell']);
// Art's voice only: leave out nights hosted by someone else and recordings Art isn't on
const NOT_ART = /hilly[\s_.-]?rose|billy[\s_.-]?goodman|jeff[\s_.-]?rense|rense[\s_.-]?art[\s_.-]?bell|at[\s_.-]?ohio[\s_.-]?state|dreamland[\s_.-]?with[\s_.-]?whitley[\s_.-]?strieber|phil[\s_.-]?hendrie|old[\s_.-]?time[\s_.-]?radio|george[\s_.-]?noory|mike[\s_.-]?siegel|ian[\s_.-]?punnett|barbara[\s_.-]?simpson|rollye[\s_.-]?james|psilocybin[\s_.-]?and[\s_.-]?the[\s_.-]?sands[\s_.-]?of[\s_.-]?time/i;
const notArt = e => NOT_ART.test(e.file) || NOT_ART.test(e.title || '') || (e.date && e.date < '1992-01-01');
// Turn archive.org item records into the show list
// every copy of each night across collections, so a failed file can fall back to another
const ALTS = new Map();
function ingest(items){
  const seen = new Map(); ALTS.clear();
  items = items.filter(it => !EXTRA_SOURCES.has(it.id)).concat(items.filter(it => EXTRA_SOURCES.has(it.id)));
  const nights = new Set(), partRx = /\b(hour|hr|part|pt)\.?\s*(\d)/i;
  for(const it of items){
    const extra = EXTRA_SOURCES.has(it.id);
    if(it.server && it.dir) hosts[it.id] = `https://${it.server}${it.dir}`;
    const files = (it.files || []).filter(f => /\.mp3$/i.test(f.name));
    const orig = files.filter(f => f.source !== 'derivative');
    (orig.length ? orig : files).forEach(f => {
      const e = parseFile(it.id, f, it.title || it.id);
      const night = e.date + '|' + e.show, pm = (e.title.match(partRx) || f.name.match(partRx) || [])[2];
      if(e.date.length === 10 && !notArt(e)){ const k = night + '|' + (pm || ''); if(!ALTS.has(k)) ALTS.set(k, []); ALTS.get(k).push({ item:e.item, file:e.file, length:e.length }); }
      if(extra){
        if(e.date.length !== 10) return;   // gap-fillers: dated files only; the longest copy of a night wins later
        const k2 = 'x|' + it.id + '|' + e.file; if(seen.has(k2)) return;
        e.extra = true; seen.set(k2, e); return;
      }
      const key = (e.date + '|' + e.title).toLowerCase().replace(/[^a-z0-9|]/g, '');
      if(!seen.has(key)){ seen.set(key, e); if(e.date.length === 10){ nights.add(night); if(!pm) nights.add(night + '|full'); } }
    });
  }
  // Area 2000 nights filed under Coast to Coast by other collections (Area 2000 is left out)
  const AREA2000 = new Set(['1993-09-12', '1993-09-19', '1993-10-17', '1993-10-24', '1993-11-14', '1993-11-28', '1993-12-19']);
  return Array.from(seen.values()).filter(e => !HIDDEN_SHOWS.has(e.show) && !notArt(e) && !AREA2000.has(e.date)).map(addHay);
}
function mergeGuestSpellings(){
  const key = g => g.toLowerCase().replace(/\b(dr|prof|major|maj|rev|col|father|fr|sir)\b\.?/g, '').replace(/[^a-z]/g, '');
  const count = new Map(); episodes.forEach(e => (e.guests || []).forEach(g => count.set(g, (count.get(g) || 0) + 1)));
  const best = new Map(); [...count.entries()].sort((a, b) => b[1] - a[1]).forEach(([g]) => { const k = key(g); if(!best.has(k)) best.set(k, g); });
  episodes.forEach(e => { if(e.guests) e.guests = [...new Set(e.guests.map(g => best.get(key(g)) || g))]; });
  nameCache.clear(); knownGuests = null;
}
function applyTopics(){
  if(!TOPICS) return;
  episodes.forEach(e => {
    const t = (e.date && TOPICS[e.date]) || [], m = (e.date && MENTIONED[e.date]) || [];
    e.tags = t; e.ment = m; if(e.hay0 === undefined) e.hay0 = e.hay;
    if(!e.title0) e.title0 = e.title;
    const weak = /^(\d{4}|am|open lines?|coast to coast am?|dreamland|untitled|\s*)$/i.test(e.title0.trim());
    if(weak){
      const g2g = /-10-3[01]$/.test(e.date) && (/^(\d{4}|am)$/i.test(e.title0.trim()) || /ghost/i.test(e.hay0));
      const subj = t.filter(x => !/^[A-Z][\w.'’-]+ [A-Z]/.test(x) && !/open lines|ghost to ghost/i.test(x)).concat(m.filter(x => !/open lines/i.test(x))).slice(0, 3);
      const base = g2g ? 'Ghost to Ghost ' + e.year : /^\d{4}$/.test(e.title0.trim()) || !e.title0.trim() ? (subj.length ? 'Open Lines' : e.show + ' ' + e.year) : e.title0;
      e.title = titleCase(smartText(g2gTitle(e) || (subj.length && !g2g ? base + ' – ' + subj.join(', ') : base)));
    }
    e.about = (e.hay0 + ' | ' + t.join(' | ')).toLowerCase();
    e.hay = e.about + (m.length ? ' | ' + m.join(' | ').toLowerCase() : '');
  });
}
// Undated files: match them to the same show elsewhere in the library (then they're duplicates),
// or to an air date by the guest's name in the topic facts
const UD_STOP = new Set('dreamland coast bell part with from about predictions prophecies show night full more open lines hour interview first second'.split(' '));
const udWords = t => new Set((t || '').toLowerCase().replace(/['’]/g, '').split(/[^a-z]+/).filter(w => w.length > 3 && !UD_STOP.has(w)));
function resolveUndated(){
  const undated = episodes.filter(e => !e.date || e.date.length < 10); if(!undated.length) return;
  const dated = episodes.filter(e => e.date && e.date.length === 10);
  const drop = new Set();
  for(const e of undated){
    const w = udWords(e.title); if(w.size < 2) continue;
    // a match needs the guest AND the subject, and has to be the only good match
    const score = t => { let sc = 0; for(const x of udWords(t)) if(w.has(x)) sc++; return sc; };
    const ranked = dated.map(d => [d, score(d.title)]).sort((a, b) => b[1] - a[1]);
    if(ranked[0] && ranked[0][1] >= 3 && (!ranked[1] || ranked[1][1] < ranked[0][1])){ drop.add(e.id); continue; }   // same show, already in with its date
    if(TOPICS && w.size >= 3){
      const tr = Object.entries(TOPICS).map(([d, tags]) => [d, score(tags.join(' '))]).sort((a, b) => b[1] - a[1]);
      const bd = tr[0] && tr[0][0], bsc = tr[0] ? tr[0][1] : 0;
      if(bsc >= 3 && (!tr[1] || tr[1][1] < bsc)){ e.date = bd; e.year = bd.slice(0, 4); e.nd = niceDate(bd); e.hay = (bd + ' ' + niceDate(bd) + ' ' + e.show + ' ' + e.title).toLowerCase(); e.hay0 = undefined; }
    }
  }
  if(drop.size) episodes = episodes.filter(e => !drop.has(e.id));
}
// Rough titles from the gap-filling collections become "Topic – Guest", like the rest
const CAPS = [[/\bufo(s?)\b/gi, 'UFO$1'], [/\bet(s?)\b/g, 'ET$1'], [/\bEt(s?)\b/g, 'ET$1'], [/\bnasa\b/gi, 'NASA'], [/\bhaarp\b/gi, 'HAARP'], [/\bdna\b/gi, 'DNA'], [/\bjfk\b/gi, 'JFK'], [/\bcia\b/gi, 'CIA'], [/\bfbi\b/gi, 'FBI'], [/\bnde(s?)\b/gi, 'NDE$1'], [/\bobe(s?)\b/gi, 'OBE$1'], [/\bevp\b/gi, 'EVP'], [/\by2k\b/gi, 'Y2K'], [/\bmufon\b/gi, 'MUFON'], [/\bseti\b/gi, 'SETI']];
function smartText(t){
  return String(t || '')
    .replace(/\.\.\./g, '…')
    .replace(/\s+-{1,2}\s+/g, ' – ')
    .replace(/(^|[\s(\[–—-])"(?=\S)/g, '$1“').replace(/"/g, '”')
    .replace(/(^|[\s(\[–—-])'(?=\S)/g, '$1‘').replace(/'/g, '’')
    .replace(/‘(\d\d)s\b/g, '’$1s');
}
// Ghost to Ghost: the Halloween specials are named by year; the ghost-story open-lines nights from other times of year say so
function g2gTitle(e){
  if(e.show !== 'Ghost to Ghost' || !e.date || e.date.length < 10) return null;
  const raw = (e.file || '').replace(/\.[a-z0-9]+$/i, '').toLowerCase(), m = +e.date.slice(5, 7), d = +e.date.slice(8, 10), y = e.date.slice(0, 4);
  const halloween = (m === 10 && d >= 25) || (m === 11 && d <= 2);
  if(halloween){
    let t = 'Ghost to Ghost ' + y;
    const n = raw.match(/night[\s_]*(\d)/); if(n) t += ' · Night ' + n[1];
    if(/hoagland|shostak|pegasi/.test(raw)) t += ' – Seth Shostak, R.C. Hoagland';
    else if(/partial/.test(raw)) t += ' (partial)';
    return t;
  }
  if(/friday[\s_-]*night[\s_-]*ghost[\s_-]*tales/.test(raw)) return 'Friday Night Ghost Tales';
  if(/stories/.test(raw)) return 'Ghost Stories Open Lines';
  return 'Ghost to Ghost Open Lines';
}
/* Every word starts with a capital, except the small joining words (unless they start the title or a part of it) */
const SMALL_WORDS = new Set(['a','an','and','as','at','but','by','for','from','in','into','nor','of','on','or','the','to','vs','via','with']);
function titleCase(t){
  return String(t).replace(/[A-Za-z][A-Za-z’']*/g, (w, i, all) => {
    const before = all.slice(0, i).replace(/\s+$/, ''), starts = !before || /[–—:(\-\/"“.!?]$/.test(before) || /\s[–—-]$/.test(all.slice(0, i));
    const low = w.toLowerCase(), nx = all[i + w.length] || '';
    if(/^x+$/.test(low) && (/\d/.test(all[i - 1] || '') || (nx === '-' && /\d/.test(all[i + w.length + 1] || '')))) return w;   // dates like 07-xx-199x
    if(SMALL_WORDS.has(low) && !starts) return /^[A-Z][a-z’']*$/.test(w) || w === low ? low : w;
    if(/^[a-z]/.test(w)) return w[0].toUpperCase() + w.slice(1);
    return w;
  });
}
function tidyTitles(){
  const count = new Map(); episodes.forEach(e => (e.guests || []).forEach(g => count.set(g, (count.get(g) || 0) + 1)));
  const known = [...count.entries()].filter(([g, n]) => n >= 2 && g.split(' ').length >= 2).map(([g]) => g).sort((a, b) => b.length - a.length);
  episodes.forEach(e => {
    let t = e.title;
    if(EXTRA_SOURCES.has(e.item) && !/ – /.test(t)){
      const low = t.toLowerCase();
      const g = known.find(n => low.includes(n.toLowerCase().replace(/\./g, '')) || low.includes(n.toLowerCase()));
      if(g){
        const gl = g.toLowerCase(), i = low.indexOf(gl) >= 0 ? low.indexOf(gl) : low.indexOf(gl.replace(/\./g, '')), len = low.indexOf(gl) >= 0 ? gl.length : gl.replace(/\./g, '').length;
        let topic = (t.slice(0, i) + ' ' + t.slice(i + len)).replace(/\b(major|maj\.?|dr\.?|doctor|col\.?|colonel|professor|prof\.?|rev\.?|father)\s*$/i, '').replace(/^\s*(major|dr\.?|col\.?|colonel|professor)\b/i, '').replace(/\s{2,}/g, ' ').replace(/^[\s,&–-]+|[\s,&–-]+$/g, '');
        t = topic.length >= 3 ? `${topic} – ${g}` : g;
        if(!(e.guests || []).includes(g)) e.guests = (e.guests || []).concat(g);
      }
    }
    // "Guest – Topic" becomes "Topic – Guest"
    const two = t.split(' – ');
    if(two.length === 2){ const [a1, b1] = two.map(x => x.trim()); const isG = x => known.some(n => n.toLowerCase() === x.replace(/^(col\.?|dr\.?|major|maj\.?|fr\.?|father|prof\.?)\s+/i, '').toLowerCase());
      if(isG(a1) && !isG(b1) && !/^(hour|part)\b/i.test(b1)) t = `${b1} – ${a1}`; }
    if(/rec test/i.test(t)) t = 'Test broadcast before launch';
    t = t.replace(/^[\s,.;:–-]+/, '');
    for(const [re, to] of CAPS) t = t.replace(re, to);
    e.title = titleCase(t);
  });
}
const PROG = { 'Coast to Coast AM':'cc', 'Dreamland':'dl', 'Ghost to Ghost':'gg', 'Dark Matter':'dm', 'Midnight in the Desert':'md' };

const lib = read('library.json');
try{ const t = read('topics.json'); TOPICS = t.dates || null; MENTIONED = t.mentioned || {}; }catch(x){}
episodes = ingest(lib.items);
resolveUndated();
mergeGuestSpellings();
// Somewhere in Time re-runs: kept only as backup copies of the original night
{ const byNight = new Map();
  episodes.forEach(e => { if(e.show !== 'Somewhere in Time' && e.date && e.date.length === 10){ if(!byNight.has(e.date)) byNight.set(e.date, []); byNight.get(e.date).push(e); } });
  episodes = episodes.filter(e => {
    if(e.show !== 'Somewhere in Time' || !e.date || e.date.length < 10) return true;
    const orig = byNight.get(e.date);
    if(orig) orig.forEach(o => { const k = o.date + '|' + o.show + '|'; if(!ALTS.has(k)) ALTS.set(k, []); ALTS.get(k).push({ item:e.item, file:e.file, length:e.length }); });
    return false;
  });
}
// first broadcasts only, in Art's own programmes
// ---- guests must look like people, so topics ("N. Korea", "Parallel Universes") don't show up as names ----
const FIRST = new Set(`aaron adam adrian al alan albert alex alexander alfred alice allan allen amanda amy andrea andrew andy angela ann anna anne annie anthony art arthur barbara barry ben benjamin bernard beth betty beverly bill billy bob bobby bonnie brad bradley brenda brendan brian bruce bryan bryce bud budd byron carl carla carol caroline carolyn catherine charles charlie cheryl chris christina christine christopher chuck cindy claire clark clifford colin connie craig dale dan dana daniel danny darrel darryl dave david dean deborah debbie dennis derek derrel diana diane dick don donald donna doris dorothy doug douglas duane dwight ed eddie edgar edward elaine eleanor elizabeth ellen elton emily eric erich ernest eugene evelyn frances francis frank fred frederick gary gene george gerald gil glen glenn gordon graham grant greg gregory hal harold harry heather helen henry herbert howard ian irene jack jacques jake james jan jane janet jason jay jean jeff jeffrey jennifer jerry jesse jill jim jimmy joan joe joel john johnny jon jonathan jordan joseph josh joshua joyce judith judy julia julie karen kate katherine kathleen kathy keith ken kenneth kevin kim kirk kurt larry laura lauren lawrence lee leo leonard leslie lewis linda lisa lloyd lori louis lynn malachi marc marcia margaret maria marie marilyn mark martha martin mary matt matthew maurice max melvin mel michael michel michelle mike milton mitch mitchell nancy nathan neil nick nicholas norman oliver pamela pat patricia patrick paul paula peggy peter phil philip phillip preston rachel ralph randy ray raymond rebecca richard rick rob robert robin roger ron ronald rose ross roy russell ruth ryan sally sam samuel sandra sara sarah scott sean sharon sheila shirley sidney stan stanley stanton stephen steve steven stuart sue susan sylvia ted terry theresa thomas tim timothy todd tom tony tracy travis troy valerie vicki victor vincent virginia wade walter wayne wendy whitley william willie zecharia zecharia brian jim bob ed hector loren colm graham dannion danion uri riley hoagland greer courtney dolores gordon lynn jordan whitley wilbert zachary orson sylvie kenny kerry clarke`.split(/\s+/));
const HONORIFIC = /^(dr|prof|professor|col|colonel|capt|captain|major|maj|gen|general|lt|cmdr|commander|sgt|father|fr|rev|reverend|sir|mr|mrs|ms|miss|sister|brother|rabbi|chief|dame|lady|lord|senator|sen|rep|congressman|governor|gov|judge|det|detective|officer|astronaut)\.?$/i;
const NOT_PERSON = new Set(`training physics advocate possession adventure radio universe universes korea america russia china japan iraq iran israel egypt mexico canada confrontations confrontation experiment experiments lines line accounts account energy effect disaster island aliens alien ufo ufos ghosts ghost predictions prediction weapons weapon report reports update updates hotline interview research project projects society societies theory theories show night special hour hours part world order earth mars moon space time travel government conspiracy conspiracies technology science sciences news calls callers caller topics topic program programs mystery mysteries secrets secret history future life lives death power grid crisis war wars city cities center centre institute foundation association network university college church agency trends records missions files papers documents tapes lights sightings sighting crash flight base bases hole head wound files photos evidence case cases incident investigation defector scientist researcher author expert investigator priest psychic medium physicist astronomer astronaut whistleblower insider witness caller callers lady man woman guy`.split(/\s+/));
function personLike(g, tags){
  const w = g.replace(/[,()]/g, ' ').split(/\s+/).filter(Boolean);
  while(w.length && HONORIFIC.test(w[0])) w.shift();
  if(w.length < 2 || w.length > 5 || NOT_PERSON_RE.test(g)) return false;
  if(w.some(x => NOT_PERSON.has(x.toLowerCase().replace(/[^a-z]/g, '')) || TOPIC_WORDS.test(x))) return false;
  if(!w.every(x => /^[A-Z]/.test(x) || /^(de|van|von|der|da|la|le|du|of)$/.test(x))) return false;
  const f = w[0].toLowerCase().replace(/\./g, '');
  return FIRST.has(f) || /^[A-Z]\.(?:[A-Z]\.)*$/.test(w[0]) || (tags || []).some(t => t.toLowerCase() === g.toLowerCase());
}
// a title naming another year is a repeat or a compilation of older nights
const otherYear = e => (e.title.match(/\b(19[89]\d|20[01]\d)\b/g) || []).some(y => e.date && y < e.date.slice(0, 4));
episodes = episodes.filter(e => !/\breplay\b|\brepeat from\b|\bclassic\b|\bbest of\b|\brebroadcast\b|\bencore\b/i.test(e.title) && !otherYear(e) && !notArt(e) && PROG[e.show]);
tidyTitles(); episodes.forEach(e => { e.title = titleCase(smartText(g2gTitle(e) || e.title)).replace(/^(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?,?\s*(?:\d{4})?\s*)?(?:art bell\s*)?[–:-]\s*/i, '').replace(/^(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s*(?:\d{4})?\s+)(?=art bell)/i, '').replace(/^art bell\s*[–:-]\s*/i, '').trim(); });
applyTopics();

// ---- One entry per night: join split recordings, drop second copies and anything short of a full show ----
const FULL_MIN = { 'Coast to Coast AM':90, 'Dreamland':70, 'Ghost to Ghost':90, 'Dark Matter':90, 'Midnight in the Desert':90 };
const PART_RX = [
  [/\((\d)\)\s*(?=\(|$)/, null],                          // "(2)(3-19-94)"
  [/\((\d)\)\s*$/, null],
  [/\(?\b(\d)\s+of\s+(\d)\b\)?/i, 2],                     // "2 of 5"
  [/(?<![\d-])([1-9])-([1-9])(?![\d-])/, 2],              // "1-3"
  [/\b(?:hour|hr)\.?\s*(\d)\b/i, null],                    // "Hour 3"
  [/\b(?:part|pt)\.?\s*(\d)\b/i, null]
];
function partOf(e){
  let name = e.file.split('/').pop().replace(/\.mp3$/i, '').replace(/\(redo\)/ig, '').replace(/\(\s*\d{1,2}-\d{1,2}-\d{2,4}\s*\)/g, '').trim();
  for(const [rx, of] of PART_RX){ const m = name.match(rx); if(m){ return { n:+m[1], of:of ? +m[of] : 0, base:name.replace(rx, ' ') }; } }
  return { n:0, of:0, base:name };
}
const COMMON = new Set(['coast','dreamland','ghost','night','lines','about','their','there','return','update','special','calls','callers','part','hours']);
const norm = s => s.toLowerCase().replace(/\b(19|20)\d\d\b/g, '').replace(/[^a-z]/g, '');
const DROPPED = [];
const stats = { joined:0, joinedFrom:0, copies:0, partial:0, incomplete:0 };
{
  const groups = new Map();
  for(const e of episodes){
    const p = partOf(e); e._p = p;
    const k = (e.date || 'nodate') + '|' + e.show + '|' + (p.n ? norm(p.base) : 'whole:' + e.id);
    if(!groups.has(k)) groups.set(k, []); groups.get(k).push(e);
  }
  const shows = [];
  for(const g of groups.values()){
    if(g.length === 1 && !g[0]._p.n){ shows.push(g[0]); continue; }
    const byN = new Map(); g.forEach(e => { const o = byN.get(e._p.n); if(!o || (e.length || 0) > (o.length || 0)) byN.set(e._p.n, e); });
    const parts = [...byN.values()].sort((a, b) => a._p.n - b._p.n);
    const of = Math.max(...parts.map(x => x._p.of), 0);
    if(of && parts.length < of){ stats.incomplete++; continue; }        // a set with pieces missing
    const head = Object.assign({}, parts[0]);
    head.length = parts.reduce((a, x) => a + (x.length || 0), 0); head.size = parts.reduce((a, x) => a + (x.size || 0), 0);
    head.title = head.title.replace(/\s*\(redo\)/ig, '').replace(/\s+[1-9]-[1-9](?=\s|$)/g, '').replace(/\s*[-–(]*\s*\b(?:hour|hr|part|pt)\.?\s*\d\b\)?/ig, '').replace(/\s*\(\d\)\s*/g, ' ').replace(/\s*\b\d\s+of\s+\d\b/ig, '').replace(/\s+[1-9]-[1-9]$/, '').trim();
    if(parts.length > 1){ head.parts = parts.map(x => ({ item:x.item, file:x.file, length:x.length || 0 })); stats.joined++; stats.joinedFrom += parts.length; }
    head.guests = [...new Set(parts.flatMap(x => x.guests || []))]; head.tags = [...new Set(parts.flatMap(x => x.tags || []))];
    shows.push(head);
  }
  // recordings short of a full show go first, so they can't stand in for the real thing
  const full = shows.filter(e => { if(e.length && e.length < FULL_MIN[e.show] * 60){ stats.partial++; DROPPED.push(e); return false; } return true; });
  shows.length = 0; shows.push(...full);
  // the same night filed under two programmes (some collections call every show Coast to Coast)
  const sig = t => new Set(t.toLowerCase().replace(/[’']s\b/g, '').split(/[^a-z]+/).filter(w => w.length >= 5 && !COMMON.has(w)).map(w => w.slice(0, 6)));
  const byDate = new Map(); shows.forEach(e => { if(e.date && e.date.length === 10){ if(!byDate.has(e.date)) byDate.set(e.date, []); byDate.get(e.date).push(e); } });
  for(const l of byDate.values()){
    const progs = new Set(l.map(e => e.show)); if(progs.size < 2) continue;
    for(const a of l) for(const b of l){
      if(a === b || a.show === b.show) continue;
      const sa = sig(a.title), same = [...sig(b.title)].some(w => sa.has(w)) || (a.guests || []).some(g => (b.guests || []).includes(g));
      if(!same) continue;
      const own = ['Ghost to Ghost', 'Dreamland', 'Dark Matter', 'Midnight in the Desert'].find(p => a.show === p || b.show === p);
      if(own){ a.show = own; b.show = own; }
    }
  }
  // second copies of the same night: keep the longest, the rest become backups
  const nights = new Map();
  shows.forEach(e => { if(e.date && e.date.length === 10){ const k = e.date + '|' + e.show; if(!nights.has(k)) nights.set(k, []); nights.get(k).push(e); } });
  const drop = new Set();
  for(const l of nights.values()){
    if(l.length < 2) continue;
    l.sort((a, b) => (b.length || 0) - (a.length || 0));
    const top = l[0];
    for(const o of l.slice(1)){
      // one show per night: the longest recording wins, the rest are kept as backup copies
      drop.add(o); stats.copies++; if(!o.parts && !top.parts){ const k = top.date + '|' + top.show + '|'; if(!ALTS.has(k)) ALTS.set(k, []); ALTS.get(k).push({ item:o.item, file:o.file, length:o.length }); }
    }
  }
  // a "(redo)" upload of a night that's already in the list under another date is a repeat
  const titleKey = e => norm(e.title.replace(/\(redo\)/ig, '')) + '|' + e.show;
  const firsts = new Set(shows.filter(e => !/\(redo\)/i.test(e.file)).map(titleKey));
  shows.forEach(e => { if(/\(redo\)/i.test(e.file) && firsts.has(titleKey(e))){ drop.add(e); stats.copies++; } });
  episodes = shows.filter(e => {
    if(drop.has(e)) return false;
    return true;
  });
  if(process.env.SHOW_DROPPED) DROPPED.forEach(e => console.error(e.show.slice(0, 5), e.date, Math.round(e.length / 60), e.file.split('/').pop().slice(-70)));
  console.log('joined', stats.joined, 'shows from', stats.joinedFrom, 'files; dropped', stats.copies, 'second copies,', stats.partial, 'part-shows,', stats.incomplete, 'sets with parts missing');
}
nameCache.clear(); knownGuests = null;
let catNo = 0; const progNo = {};
episodes.sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || a.id.localeCompare(b.id));
episodes.forEach(e => { e.no = !e.date || e.date.length < 10 || e.date < '1992-12-12' ? 0 : ++catNo; e.pno = e.no ? (progNo[e.show] = (progNo[e.show] || 0) + 1) : 0; });

const items = [...new Set(episodes.map(e => e.item).concat([...ALTS.values()].flat().map(a => a.item), episodes.flatMap(e => (e.parts || []).map(p => p.item))))];
const ix = it => items.indexOf(it);
const partRx = /\b(hour|hr|part|pt)\.?\s*(\d)/i;
const out = episodes.map(e => {
  let { head, topic } = nameParts(e);
  const guests = (e.guests || []).filter(g => personLike(g, e.tags));
  if(head && !guests.includes(head) && ((e.guests || []).includes(head) || (guests.length && !personLike(head, e.tags)))){   // the "name" was really a topic
    const segs = e.title.split(/\s+[–-]\s+/).map(x => x.trim()).filter(Boolean);
    if(guests.length){ head = guests[0]; topic = segs.filter(x => !x.includes(guests[0])).join(', '); }
    else { head = segs[0]; topic = segs.slice(1).join(', '); }
  }
  e.guests = guests;
  if(/^(whole|full|complete|entire)\s+show$|^hour\s*\d$/i.test(head || '') && topic){ head = topic; topic = ''; }
  if(!topic){ const rest = e.title.split(/\s+[–-]\s+/).map(x => x.trim()).filter(x => x && !x.includes(head) && !head.includes(x.replace(/^(dr|prof|professor)\.?\s+/i, '')) && !/^(whole|full|complete|entire)\s+show$|^hour\s*\d$/i.test(x)); topic = rest.join(', '); }
  const pm = '';
  const alts = (ALTS.get(e.date + '|' + e.show + '|' + pm) || []).filter(a => !(a.item === e.item && a.file === e.file) && (!e.length || !a.length || Math.abs(a.length - e.length) / e.length < .2)).slice(0, 4);
  const o = { i: ix(e.item), f: e.file, d: e.date, s: PROG[e.show], t: e.title, h: head, p: topic, l: Math.round(e.length) || 0, z: e.size || 0, n: e.no };
  if(e.pno) o.pn = e.pno;
  if(e.guests && e.guests.length) o.g = e.guests;
  if(e.tags && e.tags.length) o.tg = e.tags.slice(0, 14);
  if(e.ment && e.ment.length) o.m = e.ment.slice(0, 10);
  if(alts.length && !e.parts) o.a = alts.map(a => [ix(a.item), a.file]);
  if(e.parts) o.pt = e.parts.map(p => [ix(p.item), p.file, Math.round(p.length)]);
  return o;
});
const cat = { built: lib.built || Date.now(), items, hosts: Object.fromEntries(items.map(it => [it, hosts[it] || ''])), eps: out };
fs.writeFileSync(root + 'catalogue.json', JSON.stringify(cat));
const by = {}; out.forEach(e => by[e.s] = (by[e.s] || 0) + 1);
console.log('catalogue.json:', out.length, 'shows', JSON.stringify(by));
