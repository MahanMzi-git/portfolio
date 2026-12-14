# Mahan Mizani — Portfolio

Personal portfolio for Mahan Mizani, Full-Stack Developer. Future company identity: MZIco.

Vanilla HTML, CSS and JavaScript, hosted on GitHub Pages. No framework or runtime
bundler; an optional allowlisted script packages approved files for deployment.

## Local preview

Run `python -m http.server 8000 --bind 127.0.0.1` from the repository root, then open
http://127.0.0.1:8000/. Opening index.html directly also supports the current site.

## Checks

- `python scripts/check.py` (Python 3, standard library only)
- `python scripts/build_site.py --output <new-directory>` (allowlisted static site; refuses overwrite)
- `node --check assets/js/main.js` (Node.js syntax check)
- `node --test tests/main.test.mjs` (scroll behavior and reduced-motion tests)
- `git diff --check`

See [architecture and content review](docs/architecture.md) for the current and
proposed directory structure, asset policy, publication restrictions and remaining checks.

## Phase 1 status

Foundation changes only: corrected nesting and navigation, semantic landmarks,
labelled forms, keyboard focus, reduced motion and shared CSS tokens. The existing
Formspree POST integration is preserved; message delivery has not been tested.
Hero animation and GitHub synchronization are deferred.

GPA, direct contact links and the legacy CV download are withheld pending review.
Original assets remain in the repository; the legacy PDF must be excluded from any
future deployment artifact until sanitized/approved. Do not deploy this branch as-is.

## License

[MIT](LICENSE). Image identity and usage rights remain under review.
