# How this site is built

The HTML files at the top level, in `projects/` and in `writing/` are generated. Don't edit them by hand.

1. Edit the matching file in `_build/pages/` (or the project cards in `_build/build.py`).
2. Run `python3 _build/build.py`.
3. Commit everything and push.

To add an article, create `_build/pages/writing/<name>.html`, copying the first line of an existing one.
It is listed on the Writing page automatically, newest first.
