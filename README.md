# Overnight

Every night Art Bell was on air, as one long log, oldest first: Coast to Coast AM, Dreamland, Ghost to Ghost, Dark Matter and Midnight in the Desert. Audio streams from the Internet Archive; nothing is rehosted here.

Open **https://coryfrankbarnett.github.io/art-bell-radio/** in Safari, tap *Share*, then *Add to Home Screen*.

## Files

- `index.html`, `log.css`, `log.js`: the app.
- `sw.js`: keeps the app on the phone so it opens with no signal.
- `fonts/`: Schibsted Grotesk (SIL Open Font License, see `fonts/OFL.txt`).
- `icons/`: Home Screen icons.
- `catalogue.json`: the show list. Rebuilt every Monday by the GitHub Action from `library.json` (`build_library.py`) and `topics.json` (`build_topics.py`) using `tools/build_catalogue.mjs`.
- `moments.json`: when each subject comes up in a show.
