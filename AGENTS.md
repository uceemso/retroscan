# RétroScan

Keep this repository independent of Les Petits Bugs. Do not commit personal photos or private test inputs. All photo processing must remain on the device; no external runtime dependencies or paid services.

Before edits, read the current main version of each file you will change. Before publication, refresh main again and integrate concurrent changes. Never overwrite another session's changes with a stale full-file copy. Prefer atomic commits or SHA-guarded writes; when using the upload UI, verify main immediately before committing.

VERSION is the release version source. Use `python3 release.py <new-version>` to stamp a strictly newer MAJOR.MINOR.PATCH version and `python3 release.py --check` before publication. Minor versions add features; patch versions fix behavior. Never reuse a published version. Keep the versioned detector URL and offline cache aligned.

Preserve the single fixed save action: no save, original or readyShare buttons and no download link in the page. A temporary anchor inside downloadReady is fine for browsers without Web Share. Test the production app with selftest.html, and run `node orientation.test.cjs` and `node sw.test.cjs`. For face logic, ambiguous or conflicting results must preserve the current orientation.
