"""Short guest descriptions from Wikidata, written to guests.json.

Wikidata's one-line descriptions ("American author and ufologist") are released as CC0, so they can be reused.
A guest is only matched when a Wikidata person has exactly that name (or alias) and a description that fits
the kind of people Art had on (authors, researchers, scientists and so on). If anything is unclear the guest is
left out rather than guessed. Results are cached in guests-cache.json so each name is looked up once.
"""
import json, re, time, unicodedata, urllib.parse, urllib.request

API = 'https://www.wikidata.org/w/api.php'
UA = {'User-Agent': 'OvernightArtBellApp/1.0 (https://github.com/coryfrankbarnett/art-bell-radio)'}
FITS = re.compile(r'author|writer|novelist|research|ufolog|paranormal|psychic|medium|physicist|scientist|astronom|astrophys|'
                  r'journalist|broadcaster|radio|presenter|host|conspiracy|investigat|astrolog|parapsycholog|futur|cryptozoolog|'
                  r'priest|theolog|exorcis|astronaut|engineer|inventor|professor|archaeolog|anthropolog|historian|filmmaker|'
                  r'physician|psychiatr|psycholog|hypno|economist|politician|activist|lecturer|pilot|officer|military|'
                  r'intelligence|biolog|geolog|seismolog|meteorolog|mathematic|philosoph|columnist|commentator|actor|actress|'
                  r'musician|singer|comedian|composer|occult|mystic|spiritual|healer|abduct|prophet|minister|rabbi|evangel|'
                  r'chemist|geneticist|neuroscien|doctor|surgeon|nutrition|survival|criminolog|lawyer|attorney|businessperson|'
                  r'entrepreneur|explorer|treasure|archivist|cartoonist|artist|photographer|channel|lecturer|speaker', re.I)
NOT = re.compile(r'footballer|basketball|baseball|ice hockey|cricketer|rugby|wrestler|boxer|athlete|swimmer|cyclist|'
                 r'racing driver|golfer|tennis|skater|disambiguation', re.I)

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
    ents = get({'action': 'wbgetentities', 'ids': '|'.join(ids), 'props': 'labels|aliases|descriptions|claims', 'languages': 'en'}).get('entities', {})
    want, found = norm(name), []
    for i in ids:
        e = ents.get(i) or {}
        human = any(c.get('mainsnak', {}).get('datavalue', {}).get('value', {}).get('id') == 'Q5' for c in e.get('claims', {}).get('P31', []))
        names = [e.get('labels', {}).get('en', {}).get('value', '')] + [a['value'] for a in e.get('aliases', {}).get('en', [])]
        d = e.get('descriptions', {}).get('en', {}).get('value', '')
        if human and d and any(norm(n) == want for n in names) and FITS.search(d) and not NOT.search(d):
            found.append((i, d))
    return {'d': found[0][1], 'w': found[0][0]} if len(found) == 1 else None   # two different people of that name: leave it out

def main():
    eps = json.load(open('catalogue.json'))['eps']
    names = sorted({g for e in eps for g in e.get('g', [])})
    try: cache = json.load(open('guests-cache.json'))
    except Exception: cache = {}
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
