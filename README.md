# Overnight

Every Art Bell show on the Internet Archive (Coast to Coast AM, Dreamland, Ghost to Ghost, Dark Matter and Midnight in the Desert), on shelves of poster art, with search through every word said on air.

Open **https://coryfrankbarnett.github.io/art-bell-radio/** in Safari, tap *Share*, then *Add to Home Screen*.

Audio streams from archive.org; nothing is rehosted here.

## Files

- `index.html`, `app.css`, `app.js`: the app. Poster art is drawn in code (`posterSVG` in `app.js`).
- `sw.js`: keeps the app on the phone so it opens with no signal.
- `fonts/`: Bricolage Grotesque (SIL Open Font License, see `fonts/OFL.txt`).
- `catalogue.json`: the show list, one entry per night. Built by `tools/build_catalogue.mjs` from `library.json`:
  split recordings are joined into one show, second copies are dropped (kept as backups), and recordings shorter
  than a full show are left out.
- `search/`: the word index behind search, built by `build_search.py` from the transcripts in The Art Bell Archive
  podcast feed. Single words, counts and minute marks only.
- `topics.json`, `moments.json`: subjects per night and when they come up (`build_topics.py`).
- The GitHub Action in `.github/workflows/build-library.yml` rebuilds all of the data every Monday.
