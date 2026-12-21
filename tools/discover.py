"""One-off: list Art Bell audio on archive.org that the show list doesn't use yet, and how many new nights each adds."""
import json, re, sys, time, urllib.parse, urllib.request
sys.path.insert(0, '.')
from build_library import SOURCES
UA = {"User-Agent": "art-bell-radio-discovery (github.com/coryfrankbarnett/art-bell-radio)"}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90) as r: return json.load(r)
have = {e["d"] for e in json.load(open("catalogue.json"))["eps"] if len(e.get("d", "")) == 10}
D1 = re.compile(r"((?:19|20)\d\d)[-_. ](\d\d)[-_. ](\d\d)")
D2 = re.compile(r"(?<!\d)(\d{1,2})[-_.](\d{1,2})[-_.]((?:19|20)?\d\d)(?!\d)")
def secs(v):
    try:
        if ":" in str(v):
            return sum(float(x) * 60 ** i for i, x in enumerate(reversed(str(v).split(":"))))
        return float(v or 0)
    except ValueError:
        return 0
def date_of(n):
    m = D1.search(n)
    if m: return f"{m.group(1)}-{m.group(2)}-{m.group(3)}"
    m = D2.search(n)
    if m:
        y = m.group(3); y = ("19" + y if int(y) > 50 else "20" + y) if len(y) == 2 else y
        if 1 <= int(m.group(1)) <= 12 and 1 <= int(m.group(2)) <= 31: return f"{y}-{int(m.group(1)):02d}-{int(m.group(2)):02d}"
q = 'mediatype:audio AND ("art bell" OR "coast to coast am" OR "midnight in the desert" OR "dark matter with art bell")'
docs = []
for page in range(1, 31):
    j = get("https://archive.org/advancedsearch.php?" + urllib.parse.urlencode({"q": q, "fl[]": ["identifier", "title"], "rows": 500, "page": page, "output": "json"}, doseq=True))
    got = j["response"]["docs"]; docs += got
    if len(got) < 500: break
print("search hits:", len(docs))
rows = []
for d in docs:
    ident = d["identifier"]
    if ident in SOURCES: continue
    try: m = get("https://archive.org/metadata/" + urllib.parse.quote(ident))
    except Exception as e: print("skip", ident, e); continue
    mp3 = [f for f in m.get("files", []) if f.get("name", "").lower().endswith(".mp3") and f.get("source") != "derivative"]
    if not mp3: continue
    art = [f for f in mp3 if re.search(r"art.?bell|dreamland|dark.?matter|midnight.in.the.desert|mitd|ghost.to.ghost", f["name"] + " " + str(d.get("title")), re.I)]
    full = [f for f in art if secs(f.get("length")) >= 5400 or re.search(r"hour|hr\.?\s?\d|part|\(\d\)|\b\d of \d\b", f["name"], re.I)]
    dates = {date_of(f["name"]) for f in full} - {None}
    new = sorted(dates - have)
    t = d.get("title"); t = t[0] if isinstance(t, list) else t
    rows.append((len(new), ident, t, len(mp3), len(dates), new[:6]))
    time.sleep(.15)
rows.sort(reverse=True)
print(f"{len(rows)} items with mp3s not in the show list; {sum(1 for r in rows if r[0])} add new nights")
allnew = set()
for r in rows: allnew |= set(r[5])
for r in rows[:150]:
    if r[0] == 0: break
    print(f"{r[0]:5d} new nights | {r[3]:5d} mp3 | {r[4]:5d} dated | {r[1]} | {str(r[2])[:80]} | e.g. {', '.join(r[5])}")
