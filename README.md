# Art Bell Tapes

A phone app for listening to Art Bell's shows (Coast to Coast AM, Dreamland, Ghost to Ghost, Dark Matter and Midnight in the Desert) from the Internet Archive. Built for the iPhone Home Screen.

Open **https://coryfrankbarnett.github.io/art-bell-radio/** in Safari, tap *Share*, then *Add to Home Screen*.

Audio streams from archive.org; nothing is rehosted here.

## How it fits together

- `index.html`, `app.css`, `app.js`: the app.
- `sw.js`: keeps the app on the phone so it opens with no signal.
- `catalogue.json`: the show list the app reads. Built every Monday by the GitHub Action from `library.json` (archive.org file lists, `build_library.py`) and `topics.json` (`build_topics.py`), using `tools/build_catalogue.mjs`.
- `moments.json`: when each subject comes up in a show.
