"""Short guest descriptions from Wikidata, written to guests.json.

Only matches we can tie to Art are kept (see STRONG and ART below).

Wikidata's one-line descriptions ("American author and ufologist") are released as CC0, so they can be reused.
A guest is only matched when a Wikidata person has exactly that name (or alias) and a description that fits
the kind of people Art had on (authors, researchers, scientists and so on). If anything is unclear the guest is
left out rather than guessed. Results are cached in guests-cache.json so each name is looked up once.
"""
import json, re, time, unicodedata, urllib.parse, urllib.request

API = 'https://www.wikidata.org/w/api.php'
UA = {'User-Agent': 'OvernightArtBellApp/1.0 (https://github.com/coryfrankbarnett/art-bell-radio)'}
# A Wikidata match is only trusted when we can tell it's the same person Art had on: either the description is
# specific to his world, or the person's English Wikipedia article mentions Art Bell or his shows. A name plus a
# broad job title ("Dutch physicist", "American historian") turned out to be someone else too often.
STRONG = re.compile(r'ufolog|\bUFO|paranormal|psychic|conspiracy|parapsycholog|remote view|cryptozoolog|abduct|near[- ]death|'
                    r'occult|mystic|\bmedium\b|astrolog|prophe|exorcis|spiritual|channel|ghost|alien|futurist|astronaut|'
                    r'new age|esoteric|metaphysic|survivalist|fortean|bigfoot|sasquatch', re.I)
NOT = re.compile(r'footballer|basketball|baseball|ice hockey|cricketer|rugby|wrestler|boxer|athlete|swimmer|cyclist|'
                 r'racing driver|golfer|tennis|skater|disambiguation|ORCID|politician|trade unionist|scholarly|singer|'
                 r'Wikimedia|family name|given name', re.I)
ART = re.compile(r'Art Bell|Coast to Coast AM|Coast to Coast with|Dreamland \(radio|Midnight in the Desert|Dark Matter with Art', re.I)
WP = 'https://en.wikipedia.org/w/api.php'

def mentions_art(title):
    url = WP + '?' + urllib.parse.urlencode({'action': 'query', 'prop': 'extracts', 'explaintext': 1, 'titles': title, 'format': 'json', 'redirects': 1})
    for n in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                pages = json.load(r).get('query', {}).get('pages', {})
                return any(ART.search(p.get('extract', '') or '') for p in pages.values())
        except Exception:
            time.sleep(2 + n * 3)
    return False

def years(e, prop):
    out = []
    for c in e.get('claims', {}).get(prop, []):
        t = c.get('mainsnak', {}).get('datavalue', {}).get('value', {}).get('time', '')
        m = re.match(r'[+-](\d{4})', t)
        if m: out.append(int(m.group(1)))
    return out

def tidy(d):
    d = re.sub(r'\s*\((?:\*|born |b\. )?\d{4}\s*[-–]?\s*(\d{4})?\)\s*$', '', d.strip())   # "(1934–2019)", "(*1942)", "(1947-)"
    d = re.sub(r'^U\.S\.-American', 'American', d)
    return d.replace(' & ', ' and ')

def norm(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z ]', '', re.sub(r'\b(dr|rev|father|col|sgt|maj|capt|prof|mr|mrs|ms)\b\.?', '', s)).split()

def get(params):
    url = API + '?' + urllib.parse.urlencode({**params, 'format': 'json'})
    for n in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                return json.load(r)
        except Exception:
            time.sleep(2 + n * 3)
    return {}

def lookup(name):
    hits = get({'action': 'wbsearchentities', 'search': name, 'language': 'en', 'limit': 8, 'type': 'item'}).get('search', [])
    ids = [h['id'] for h in hits]
    if not ids: return None
    ents = get({'action': 'wbgetentities', 'ids': '|'.join(ids), 'props': 'labels|aliases|descriptions|claims|sitelinks', 'languages': 'en', 'sitefilter': 'enwiki'}).get('entities', {})
    want, found = norm(name), []
    for i in ids:
        e = ents.get(i) or {}
        human = any(c.get('mainsnak', {}).get('datavalue', {}).get('value', {}).get('id') == 'Q5' for c in e.get('claims', {}).get('P31', []))
        names = [e.get('labels', {}).get('en', {}).get('value', '')] + [a['value'] for a in e.get('aliases', {}).get('en', [])]
        d = e.get('descriptions', {}).get('en', {}).get('value', '')
        died, born = years(e, 'P570'), years(e, 'P569')
        alive = not (died and max(died) < 1990) and not (born and min(born) > 1990)   # on air with Art, 1988 to 2015
        if not (human and d and alive and any(norm(n) == want for n in names)) or NOT.search(d): continue
        wiki = e.get('sitelinks', {}).get('enwiki', {}).get('title')
        if STRONG.search(d) or (wiki and mentions_art(wiki)):
            found.append((i, tidy(d)))
    return {'d': found[0][1], 'w': found[0][0]} if len(found) == 1 else None   # two different people of that name: leave it out

def main():
    eps = json.load(open('catalogue.json'))['eps']
    names = sorted({g for e in eps for g in e.get('g', [])})
    try: cache = json.load(open('guests-cache.json')) if json.load(open('guests-cache.json')).get('_v') == 3 else {}
    except Exception: cache = {}
    cache['_v'] = 3   # bump when the matching rules change, so every name is looked up again
    for n in names:
        if n in cache: continue
        cache[n] = lookup(n) or 0
        time.sleep(.2)
    json.dump(cache, open('guests-cache.json', 'w'), ensure_ascii=False, sort_keys=True)
    out = {n: cache[n] for n in names if cache.get(n)}
    json.dump(out, open('guests.json', 'w'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    print(f'{len(out)} of {len(names)} guests described')

if __name__ == '__main__':
    main()
