"""Builds the word index behind the app's search: for every night with a transcript, which words were said,
how often, and roughly when they first came up.

Transcripts come from The Art Bell Archive podcast feed (the same source as topics.json). Only single words,
counts and minute marks are stored, never sentences, so nothing of the wording can be read back.
Output: search/index.json (the nights) plus search/<2 letters>.json shards that the app fetches as you type.
Run by the weekly GitHub Action.
"""
import json, os, re, sys, time
from collections import defaultdict
from build_topics import feed_url, get, cues, air_date, dur_secs, PODCAST_NS, SUBJECTS
import xml.etree.ElementTree as ET

OUT = "search"
DELAY = 0.2
STOP = set("""a about above after again against all also am an and any are aren't as at be because been before being below between both but by
can can't cannot could couldn't did didn't do does doesn't doing don't down during each few for from further get got had hadn't has hasn't have haven't
having he he'd he'll he's her here here's hers herself him himself his how how's i i'd i'll i'm i've if in into is isn't it it's its itself just know
let's like me more most mustn't my myself no nor not now of off oh ok okay on once only or other ought our ours ourselves out over own really right same
say said says she she'd she'll she's should shouldn't so some such than that that's the their theirs them themselves then there there's these they
they'd they'll they're they've think this those through to too um uh under until up us very was wasn't way we we'd we'll we're we've well were weren't
what what's when when's where where's which while who who's whom why why's will with won't would wouldn't yeah yes you you'd you'll you're you've your
yours yourself yourselves going go gonna one two thing things lot little mean kind sort back still even much many people time see something""".split())
COMPOUND = [(re.compile(r"\bbig\s+foot\b"), "bigfoot"), (re.compile(r"\bu\.?\s?f\.?\s?o\.?s\b"), "ufos"), (re.compile(r"\bu\.?\s?f\.?\s?o\b\.?"), "ufo"),
            (re.compile(r"\bsas\s+quatch\b"), "sasquatch"), (re.compile(r"\bchupa\s+cabra"), "chupacabra"), (re.compile(r"\bmoth\s+man\b"), "mothman"),
            (re.compile(r"\bmk\s*-?\s*ultra\b"), "mkultra"), (re.compile(r"\bmj\s*-?\s*12\b"), "mj12"), (re.compile(r"\bnine\s*eleven\b|\b9/11\b"), "911"),
            (re.compile(r"\bhale\s*-?\s*bopp\b"), "halebopp"), (re.compile(r"\bnear\s*-\s*death\b"), "near death")]
WORD = re.compile(r"[a-z0-9]+")
# Subjects people search for as a phrase are also indexed as one word ("phoenix lights" -> "phoenixlights"),
# so a search for the phrase finds the nights where it was actually said together.
EXTRA_PHRASES = ["phoenix lights", "mels hole", "area 51", "remote viewing", "time travel", "shadow people", "men in black", "crop circles",
                 "near death", "out of body", "black helicopters", "new world order", "hollow earth", "planet x", "face on mars",
                 "philadelphia experiment", "zero point", "free energy", "cattle mutilation", "black triangle", "skunk ape", "loch ness",
                 "ghost to ghost", "open lines", "wild card", "east of the rockies", "west of the rockies", "first time caller", "kingdom of nye"]
PHRASES = sorted({re.sub(r"[^a-z0-9 ]", "", k.replace("'", "")).strip() for k in list(SUBJECTS) + EXTRA_PHRASES if " " in k.strip()}, key=len, reverse=True)
PHRASE_RX = [(re.compile(r"\b" + re.escape(ph) + r"\b"), ph.replace(" ", "")) for ph in PHRASES]


def norm_text(t):
    t = re.sub(r"<[^>]+>", " ", t).lower().replace("’", "'").replace("‘", "'")
    for rx, rep in COMPOUND:
        t = rx.sub(" " + rep + " ", t)
    t = t.replace("'", "")
    for rx, joined in PHRASE_RX:
        t = rx.sub(lambda m: m.group(0) + " " + joined, t)
    return t


def words_with_minutes(raw):
    """{word: [first minute, count]} for one transcript."""
    out = {}
    for sec, txt in cues(raw):
        m = int(sec // 60)
        for w in WORD.findall(norm_text(txt)):
            if w in STOP or (len(w) < 3 and not w.isdigit()) or len(w) > 32:
                continue
            o = out.get(w)
            if o:
                o[1] += 1
            else:
                out[w] = [m, 1]
    return out


def singular(w, vocab):
    for suf, rep in (("ies", "y"), ("ses", "s"), ("xes", "x"), ("ches", "ch"), ("shes", "sh"), ("s", "")):
        if w.endswith(suf) and not w.endswith("ss") and len(w) - len(suf) + len(rep) >= 3:
            s = w[: -len(suf)] + rep
            if s in vocab:
                return s
    return w


def main():
    root = ET.fromstring(get(feed_url()))
    ns = {"itunes": "http://www.itunes.com/dtds/podcast-1.0.dtd"}
    nights, per_night, failed = [], [], 0
    items = list(root.iter("item"))
    for it in items:
        title = (it.findtext("title") or "").strip()
        d = air_date(title)
        tx = it.find(f"{{{PODCAST_NS}}}transcript")
        if not d or tx is None or not tx.get("url"):
            continue
        try:
            raw = get(tx.get("url")).decode("utf-8", "replace")
        except Exception:
            failed += 1
            continue
        nights.append({"d": d, "len": dur_secs((it.findtext("itunes:duration", namespaces=ns) or "").strip())})
        per_night.append(words_with_minutes(raw))
        time.sleep(DELAY)
    if len(nights) < 200:
        raise SystemExit(f"Only {len(nights)} transcripts fetched ({failed} failed); keeping the previous search index")
    # put all words together, folding plurals into their singular where both exist
    df = defaultdict(int)
    for wm in per_night:
        for w in wm:
            df[w] += 1
    vocab = set(df)
    post = defaultdict(dict)   # word -> {night: [minute, count]}
    for i, wm in enumerate(per_night):
        for w, (m, c) in wm.items():
            k = singular(w, vocab)
            p = post[k].get(i)
            if p:
                p[0] = min(p[0], m); p[1] += c
            else:
                post[k][i] = [m, c]
    n = len(nights)
    # Words said on most nights don't help find a show, so they're left out, except the subjects people
    # look for (UFOs, ghosts, Mars...): for those, only the nights where they come up a few times are kept.
    keep_common = {singular(w, vocab) for k in SUBJECTS for w in WORD.findall(norm_text(k))} - STOP
    keep_common |= {w + "s" for w in keep_common} | {w + "es" for w in keep_common}
    common, shards = [], defaultdict(dict)
    for w, p in post.items():
        if len(p) > n * 0.55:
            if w not in keep_common:
                common.append(w); continue
            p = {i: v for i, v in p.items() if v[1] >= 3}
            if not p:
                continue
        flat, last = [], 0
        for i in sorted(p):
            m, c = p[i]
            flat += [i - last, m, min(c, 999)]; last = i
        shards[w[:2]][w] = flat
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith(".json"):
            os.remove(os.path.join(OUT, f))
    total = 0
    for k, words in shards.items():
        path = os.path.join(OUT, k + ".json")
        with open(path, "w") as fh:
            json.dump(words, fh, separators=(",", ":"))
        total += os.path.getsize(path)
    with open(os.path.join(OUT, "index.json"), "w") as fh:
        json.dump({"built": int(time.time() * 1000), "source": "The Art Bell Archive podcast transcripts (single words, counts and minute marks only)",
                   "nights": nights, "phrases": PHRASES, "common": sorted(common), "shards": sorted(shards)}, fh, separators=(",", ":"))
    print(f"search index: {n} nights, {len(post)} words, {len(shards)} shards, {total / 1e6:.1f} MB, {failed} transcripts failed")


if __name__ == "__main__":
    main()
