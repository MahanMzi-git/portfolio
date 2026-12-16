# Phase 1 foundation

Primary identity: Mahan Mizani. Approved title: Full-Stack Developer.
Future company: MZIco. Vanilla HTML/CSS/JavaScript and GitHub Pages remain authoritative.

## Current structure

```text
index.html                 Semantic document and existing content
pfstyle.css                Existing layout/components plus foundation fixes
assets/css/tokens.css      Ocean Blue semantic design tokens and legacy aliases
assets/css/components.css  Opt-in shared UI primitives and floating navbar shell
assets/css/hero.css        Phase 3 hero and responsive navigation presentation
assets/js/main.js          Progressive scroll-to-top behavior
assets/images/hero-portrait.webp  Optimized derivative
scripts/check.py           Dependency-free structural/publication checks
scripts/build_site.py      Strict allowlist packaging for a later Pages workflow
tests/main.test.mjs        Scroll behavior and reduced-motion tests
docs/architecture.md       Architecture, asset and content review decisions
README.md
LICENSE
mahan-pic.png              Preserved original image
mahan-mizani-CV-junior software-engineer.pdf  Preserved legacy CV
```

## Future structure (proposal, not implemented)

Keep index.html at the repository root for Pages project-path compatibility.
After the visual system stabilizes, move pfstyle.css into assets/css/styles.css;
introduce hero.css and hero.js only when the hero is approved for implementation.
Future repository UI belongs in assets/js/repositories.js. A later phase may add
scripts/sync-repositories.mjs, publication tests and .github/workflows/.
The Phase 1 allowlist builder copies only the page, styles, script, optimized
portrait and favicon into a fresh output directory. It excludes the legacy PDF
and original PNG, and refuses overwrite and repository-local output. A future
Pages workflow should publish only this artifact. No framework, database or
backend is required.

## Content and publication review

- GPA is withheld pending the official final transcript.
- Legacy CV link is withheld because the PDF contains unverified GPA and contact
  details. The file and Git history are preserved; unlinking is NOT erasure.
- Email, phone and LinkedIn links are withheld pending continued-publication approval.
  GitHub is retained as the explicitly supplied account. The existing Formspree
  form is preserved, with labels and provider disclosure; ownership, delivery,
  spam settings and consent copy still need verification before release.
- Unsupported metric cards and speculative coming-soon copy are removed from the
  page. Existing experience, skills and project text are preserved, not verified.
  Contribution attribution, degree status and project descriptions remain review items.
- The existing portrait is retained as decorative (empty alt), avoiding an
  unverified identity claim. Confirm rights and suitability before the redesign.
- Do not deploy the repository root blindly: the retained legacy PDF remains
  directly accessible in a root-based Pages deployment. Before any release,
  prepare an allowlisted site artifact excluding unapproved documents, or approve
  a sanitized replacement. This phase does not change hosting settings.

## Asset strategy

The original 1,683,913-byte PNG is preserved. A 760×832 WebP derivative (20,148 bytes,
about 98.8% smaller) is served; the allowlisted artifact includes only that optimized
copy. The hero is above the
fold, so it is not lazy-loaded. CSS reserves its frame and uses object-fit; HTML
provides accurate intrinsic dimensions. No remote fonts or runtime dependencies
were added. Future approved fonts should be self-hosted with their licenses.

## Phase 2 design-system foundation

The site remains vanilla HTML, CSS and JavaScript. `assets/css/tokens.css` is
loaded before component and page styles. It defines Ocean Blue primitive and
semantic colors, system-first typography (no remote font request), a type scale,
4px spacing rhythm, control sizes, radii, layout widths, restrained shadows,
layer indices and motion durations/easing. Legacy aliases (`--bg`, `--panel`,
`--blue`, `--text`, etc.) remain available so Phase 1 section CSS continues to
render without a broad visual rewrite. Breakpoints are 64rem and 40rem, with
fluid gutters. Motion tokens collapse under `prefers-reduced-motion`.

`assets/css/components.css` is the shared primitive layer. It provides opt-in
buttons, text links, surfaces/cards, labelled form controls, section heading,
container, stack and cluster patterns. Apply the reusable `.ui-glass-nav` class
to navigation shells that need the floating glass treatment. The current header
uses this class; its content and link layout rules remain in `pfstyle.css`.
Shared components use the `.ui-*` namespace (with modifiers such as
`.ui-button--primary`). New component markup must use these classes without
combining them with legacy component classes such as `.btn-primary`,
`.project-card` or `.contact-info-card`. Keep legacy section classes in
`pfstyle.css`; do not add them to new shared-component markup. This boundary
prevents the page-specific selectors loaded later from overriding primitive
styles. Focus-visible rings and hover, active, disabled and invalid states are
included. Logical properties are used in shared primitives to support a future
`dir="rtl"` document; the current page remains English/LTR.

This phase intentionally does not migrate existing portfolio section markup or
replace their established styles. WCAG 2.2 AA has not been certified: token text
contrast checks cover key solid pairs only. Alpha-composited glass contrast over
all underlying colors/images, hover/active/disabled states, forced colors,
browser rendering, RTL page layout, and full-page keyboard review remain
unvalidated and require rendered review. The navigation glass uses backdrop
blur with a translucent fallback surface; no scripts, fonts or artificial
loading delays are added.

## Phase 3 hero and navigation

`assets/css/hero.css` owns styling for the header hero and `.ui-glass-nav`; it
loads after shared tokens/components and before `pfstyle.css`. It adds the
Ocean Blue atmospheric background, responsive split/stacked composition, text
wordmark for MZIco alongside Mahan Mizani, primary/secondary CTA primitives,
and the existing decorative portrait. No new image or third-party asset is
required. Entrance motion uses opacity/transform only and is removed for reduced
motion. Pointer hover movement is limited to the portrait and also disabled
under reduced motion.

The navbar provides English/Persian buttons. English is the default; selecting
Persian updates the document language and translates the localized strings. The
choice is stored locally when storage is available. The document direction stays
LTR; Persian text runs receive their own language and direction attributes so
the text reads correctly without mirroring layout.
Responsive navigation wraps onto a separate row at tablet widths and uses a
horizontal scroll row on compact mobile widths to avoid compressed controls.

This phase reuses the already approved decorative portrait (empty alt remains
intentional) and existing contact/project anchors. It does not add unsupported
contact destinations or professional claims.

## Phase 4 About and Skills

The About and Skills content are separate sections in `index.html`. About uses a
concise full-stack developer introduction, a problem-solving approach, and an
independent-practice summary beginning November 2025 across web design, web
development and software development. The Experience timeline includes the
approved Freelance Software Developer entry from November 2025 to Present, with
Freelance / Self-employed as the organization label and the three work areas as
its description. It does not name clients or employers or add achievements.

Skills are presented as five informational categories: Frontend, Backend,
Database, AI & Machine Learning, and Tools & Engineering. They use only the skill
names supplied for Phase 4; there are no proficiency ratings or interactive
controls. Cards use the existing Ocean Blue semantic tokens, glass surface, and
spacing/radius system, with a restrained pointer hover treatment. The grid moves
from three columns to two and then one at the existing 64rem and 40rem breakpoints.

The existing language switcher localizes user-facing copy throughout the page,
including navigation, hero, About, Skills category headings, Projects
descriptions/actions, Education and certification details, Experience, form
labels, skip navigation and accessible labels. It updates in place without
a reload and restores the original English `data-en` values when switching back.
The document, sections, grids and navigation remain LTR in both languages;
translated text nodes receive their own `lang` and `dir` attributes. Persian
descriptions isolate embedded technical names and brands in LTR `<bdi>` runs.
Project titles, university and company names, certification issuers, technology
tags and external URLs remain English as approved. Metadata and ARIA/title
attributes use the same localization data without changing layout direction.
English remains the default. No framework, runtime dependency, font, or remote
asset was introduced.

The redundant “What I Do” capability section has been removed. DevOps is listed
as an English LTR skill in the Tools & Engineering category alongside Git,
Docker, Jenkins, OOP and Agile. Technical skill names remain English in both
language modes.

## Future GitHub publication contract — not implemented

Discover all account-owned repositories with authenticated REST pagination.
Public output must be constructed with a strict allowlist, never raw responses.
Private output is intentionally limited to repository name, primary language,
last-updated date and private status for a PRIVATE badge. No private URLs,
descriptions, topics, source code or customer information. Names themselves are
explicitly approved by the user for automatic publication. Credentials remain
only in Actions Secrets. No synchronization or credentials exist in Phase 1.

## Validation and limits

Run `python scripts/check.py`, `python scripts/build_site.py --output <new-directory>`,
`node --check assets/js/main.js` and `git diff --check`. The Python check is a strict nesting and project-invariant
check, not a complete HTML conformance validator or WCAG certification.
Review rendered desktop, tablet, mobile, keyboard focus and reduced motion before
release. Never send a test contact message without explicit authorization.

Phase 1 validation: structural/publication checks passed; four Node behavioral
tests passed (restored scroll position, focus retention, live reduced-motion
preference and optional-control absence); JavaScript syntax and diff whitespace
checks passed. Token text contrast pairs range from 6.23:1 to 18.38:1.
Browser review covered desktop, 768px tablet and 320px mobile, with no detected
horizontal overflow at the latter two widths. Keyboard activation of the skip
link moved focus to main. The accessibility tree names all four form fields.
Reduced motion was tested through the behavior harness and CSS source inspection,
not OS-level preference emulation or physical-device testing.
Impeccable's detector returned existing glow-style warnings and a punctuation
advisory; these are visual-direction/content matters deferred to the redesign.
