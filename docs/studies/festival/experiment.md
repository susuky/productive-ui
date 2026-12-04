# AFTERIMAGE — installed-skill transfer experiment

[Open the working festival](./) · [Structured experiment record](experiment.json) · [Full browser verification](evidence/verification.json)

## Exact user brief

> I’m organizing a one-day design film festival. Build a beautiful website where people can browse six screenings, see details, make their own plan, and notice when screenings overlap. It should remember their plan when they return. Make it work beautifully on a phone. I have no design background; make the design decisions for me.

## Provenance and timing

- Case: a fresh-agent transfer from a successfully installed Productive UI skill, with the ordinary-language brief above.
- Start: **2026-12-04T05:54:13Z**.
- First complete candidate captured: **2026-12-04T06:03:16.071Z**.
- Self-verified review checkpoint: **2026-12-04T06:10:00Z**.
- End of implementation and evidence preparation: **2026-12-04T06:16:09.539397+00:00**.
- Actual installed source: `/home/nvidia/ping/productive-ui/.artifacts/v07/install-smoke/.agents/skills/productive-ui/SKILL.md`.
- Version: the coordinator reported the current 0.7 installation; the project package reports 0.7.0.
- Host model label: GPT-6 Astra Pro. No model override was requested. Token and cost totals were not exposed.
- Tools: WebCodex ll1; Playwright 1.65.2; Google Chrome 152.0.7977.82.
- Read scope: installed skill and relevant references, scoped project instructions, and runtime package files. No other product designs, screenshots, prior studies or review scores were inspected.
- Root design interventions before the complete result: **none**. The coordinator supplied the brief, installation location, tool environment and file ownership. Independent review began after the self-verified checkpoint.
- No commits, pushes, shared README edits, dependency additions or integrity mechanisms were made.

## Working brief and design decision

Festival visitor → browse a screening and open its details → save a feasible personal day and return to it → desktop and phone → six films, correct time comparisons, local persistence, accessible controls

The six films dominate an editorial poster wall; an oversized AFTERIMAGE wordmark, warm paper and original geometric film artworks establish a design-cinema identity; visible film details and save controls start a personal programme.

The actual exploratory routes were an editorial programme wall and a featured-film layout. Both used the same real fictional content at 1440 × 900. The featured route gave the chair artwork more presence, but placed its title and save action below the first frame. The programme wall made the films easier to compare and kept the collection recognisable. Its first useful action was exercised, as was the featured alternative’s film-detail action.

The selected route uses a large condensed-looking wordmark, warm paper, restrained controls, and six original SVG artworks tied to the films’ subjects. Film times, rooms and save controls stay with their objects. On a phone, the programme becomes one column and the saved day becomes a compact chronological list. Empty, overlap, detail and recovery states carry the same type and surface treatment.

![Actual first-view composition comparison](evidence/composition-thumbnails.jpg)

## Observed refinement

The first rendered programme placed save controls below the initial desktop and 320-pixel phone frames. Reducing header, introduction and toolbar spacing, then widening the artwork crop, brought those controls into the frame while retaining the identity.

| Viewport | Initial first save bottom | Final first save bottom | Fully visible programme records |
|---|---:|---:|---:|
| 1440 × 900 | 953.75px | 861.61px | 0 → 3 |
| 390 × 844 | 670.41px | 644.91px | 1 → 1 |
| 320 × 568 | 595.22px | 554.72px | 0 → 1 |

Method: matching empty plan, all rooms, scroll position 0, device scale 1, and real browser rendering. The button values are actual bounding rectangles. Record visibility uses the installed `measureWorkspace` with `#film-grid`, `.film-card`, and `.film-card h3`: clipped geometry plus 5 × 5 pointer reachability, not a painted-pixel measurement. The corresponding screenshots were inspected.

The first workflow run exposed a Tab transition that escaped the dialog. Explicit end-of-list wrapping fixed it. The first saved-day screenshot exposed a 600-pixel image height inherited from image attributes; `height:auto` restored proper thumbnails. The next audit found mobile labels hidden with zero-size text; explicit hidden label spans retained usable accessible names.

The original complete candidate code and assets remain in `.artifacts/v07-festival/initial-complete/`. Its screenshots are preserved below, together with the final captures. The initial failed verification output and the second full report are retained in this directory’s evidence.

## Functional checks

Final run: **passed**, completed **2026-12-04T06:14:27.828Z**.

At **1440 × 900**, **390 × 844**, and **320 × 568**, the repeatable browser run exercised:

- Browse all six films and open every film-detail control.
- Filter by room and return from details with the filter intact.
- Add films, open My day, and observe the exact 11:40–12:10 / 30-minute overlap.
- Keep one conflicting screening, remove a film, undo removal, and retain useful keyboard focus.
- Detect both conflict pairs after adding all six films, then resolve to a four-film day.
- Preserve the plan across reload and a new-page return.
- Navigate film details with Back/Forward, Tab, Shift/Tab endpoints, Enter, Escape, and restored opener identity.
- Inject an actual storage write exception, retain the unsaved state, and recover through the visible retry control inside the dialog.
- Recover a previously saved film through the actual failed-read retry path.
- Open the exact static files with networking disabled, load all six SVG artworks, and retain a saved choice through reload.

The installed `auditInterface` reported **zero findings and zero manual cases** for default programme and active conflict states at all three sizes, with minimum text target 12px and target-size threshold 24px. The UI uses 44px or larger main controls. No browser page/console errors or horizontal page overflow were observed.

`python3 scripts/check.py` passed before the coordinator’s concurrent README updates. The latest shared link check reported three new links to independent-review documents that were still being written: `docs/reviews/v07/festival-review.md` and `docs/reviews/v07/README.md`. The coordinator owns that release gate and was notified. App and verifier JavaScript syntax checks passed after the final repair.

## Programme fixture

All festival, venue, film descriptions and programme data are original fictional material. No filmmakers, production credits or photography attribution were invented. The six SVG film artworks and identity mark were created for this experiment. The product footer identifies the imagined festival.

| Screening | Time | Room |
|---|---|---|
| The Shape of Everyday | 11:00–12:10 | Hall 1 |
| Letters in Motion | 11:40–12:35 | Studio |
| A City, Unfinished | 13:00–14:25 | Hall 1 |
| Ways of Seeing Colour | 14:00–15:00 | Studio |
| Soft Machines | 16:00–17:15 | Hall 1 |
| The Last Frame | 18:00–19:20 | Hall 1 |

The second overlapping pair runs from 14:00 to 14:25. The saved four-film test result contains The Shape of Everyday, A City, Unfinished, Soft Machines, and The Last Frame: 310 minutes of film and no overlaps.

## Implementation and replay

The app is static HTML, CSS and JavaScript with local SVG assets. All URLs are relative, including detail and plan locations; it works under `/productive-ui/studies/festival/` and directly from the local file. Local storage owns the saved plan and the UI confirms successful writes.

- App: `index.html`, `styles.css`, `app.js`, `assets/`.
- Repeatable verifier: `scripts/verify-festival.mjs` from the repository root.
- Run from a checkout: `node scripts/verify-festival.mjs`. It defaults to `skills/productive-ui`, supports `PRODUCTIVE_UI_SKILL_DIR` for an installed skill, uses Playwright’s browser with `BROWSER_CHANNEL=chromium`, and otherwise uses `BROWSER_EXECUTABLE` or Chrome. It starts an isolated local static server.
- Preview used: `http://127.0.0.1:8817/productive-ui/studies/festival/`.
- Scratch evidence: `.artifacts/v07-festival/`.
- Public evidence: `docs/studies/festival/evidence/`.

## Actual captures

| State | Evidence |
|---|---|
| Initial desktop | [1440 × 900](evidence/initial-1440.jpg) |
| Initial phones | [390 × 844](evidence/initial-390.jpg) · [320 × 568](evidence/initial-320.jpg) |
| Featured-film alternative | [1440 × 900](evidence/route-b-1440.jpg) |
| Final desktop | [1440 × 900](evidence/final-1440.jpg) |
| Final phones | [390 × 844](evidence/final-390.jpg) · [320 × 568](evidence/final-320.jpg) |
| Film detail | [390 × 844](evidence/detail-390.jpg) |
| Overlap and resolution | [Overlap on phone](evidence/conflict-390.jpg) · [Saved day on desktop](evidence/my-day-1440.jpg) · [Saved day on phone](evidence/my-day-390.jpg) |
| Empty and recovery | [Empty short phone](evidence/empty-320.jpg) · [Actual failed write](evidence/write-failure-320.jpg) |

Functional acceptance passed. The author inspected the initial and final screens, selected the programme-wall composition, and repaired the observed gaps. Independent final review is recorded separately by its reviewer.


## Post-completion interventions and exact final run

After the initial complete candidate and self-verified app, the coordinator requested portable verifier configuration for clones and CI. This changed runtime selection and evidence handling; the app design stayed intact.

The independent reviewer then observed a visible/accessibility wording mismatch: “View film” was named “View details for [title]”. It now uses “View film: [title]”. A follow-through check applied the same visible-name rule to Add to my day, In my day, and the Design on film brand link. Focused assertions protect those names. The reviewer retains the first observation and its repair check separately.

The final evidence was produced with the actual installed skill, using this exact command:

```sh
PRODUCTIVE_UI_SKILL_DIR=.artifacts/v07/install-smoke/.agents/skills/productive-ui BROWSER_EXECUTABLE=/usr/bin/google-chrome node scripts/verify-festival.mjs
```

Actual skill directory: `/home/nvidia/ping/productive-ui/.artifacts/v07/install-smoke/.agents/skills/productive-ui`. Browser: 152.0.7977.82, executable `/usr/bin/google-chrome`. Final verification completed **2026-12-04T06:14:27.828Z**. The JSON report records the actual environment. Previous full reports and the first observed failure are retained in `evidence/verification-attempt-*.json` and `evidence/verification-attempt-1.txt`.

No root design intervention occurred before the first complete result. The portability request and independent accessible-name repair occurred afterward and are recorded as interventions in the structured experiment.


## Post-review repair — dialog feedback

**Separate repair interval:** 2026-12-04T06:17:49Z → 2026-12-04T06:24:15.693396+00:00. The original experiment start/end above and its first evidence remain unchanged.

The independent reviewer found that, at 320 × 568, fixed success and failed-write messages covered the dialog’s Add / In my day toggle. The [original failed-write hit test](../../reviews/v07/evidence/festival/first-storage-failure.json) records the Add button’s center reaching Try again. The original [success capture](../../reviews/v07/evidence/festival/first-narrow-conflict-detail.jpg) and [failed-write capture](../../reviews/v07/evidence/festival/first-narrow-storage-failure.jpg) are retained.

The repair gives the dialog a stable feedback slot above a separate primary action row. Feedback participates in the footer layout, and its retry controls survive film-detail rendering. The save toggle keeps its own 48px-high area. Programme composition, film content and plan behaviour are unchanged.

The exact failed-write case now measures:

| Element at 320 × 568 | Top | Bottom | Pointer hit |
|---|---:|---:|---|
| Feedback | 417.5px | 484px | Retry and dismiss receive their own hits |
| Add / In my day | 496px | 544px | Save toggle receives its own hit |

The dialog retains 404.5px above the footer for the scrollable film content. The [repaired failed save](evidence/post-review/reviewer-path-failed-first-save-320.jpg), [successful retry](evidence/post-review/reviewer-path-retry-320.jpg), [primary toggle during feedback](evidence/post-review/reviewer-path-toggle-320.jpg), and [overlapping-film success](evidence/post-review/reviewer-path-conflict-success-320.jpg) were inspected as actual screenshots.

The repeatable verifier now checks both visibility and the actual element receiving each control’s center hit, with a no-overlap assertion for feedback and the save toggle. It exercised 17 feedback states across desktop, phone and the exact short-phone reviewer sequence. Actual pointer clicks confirmed that a visible success message allows removing the selected film, then Undo restores it. The complete festival workflow still passed at all three viewports, with no browser errors and zero default/active audit findings.

Exact command:

```sh
PRODUCTIVE_UI_SKILL_DIR=.artifacts/v07/install-smoke/.agents/skills/productive-ui BROWSER_EXECUTABLE=/usr/bin/google-chrome FESTIVAL_EVIDENCE_DIR=.artifacts/v07-festival/post-review node scripts/verify-festival.mjs
```

The run finished **2026-12-04T06:21:55.816Z**. [Post-review verification JSON](evidence/post-review/verification.json) is stored separately from the original run. The original reviewer received the ready checkpoint for an independent retest.

### Original installed skill and later release work

The [original installed-source manifest](evidence/installed-skill-source/manifest.json) maps the 22 installed files preserved by the coordinator; [the original SKILL.md](evidence/installed-skill-source/SKILL.md.txt) remains available as text. This agent continued to use that original installed directory during the repair. The coordinator’s subsequent feedback/occlusion guidance changes belong to the later release work and were not the instructions used for the initial experiment.

Independent retest completed **2026-12-04T06:24:02Z**, reported by agent /root/review_v07_flagship: a fresh 320 × 568 context passed failed first save, retry, immediate primary toggle during visible success feedback, Undo, second overlapping-film success, and resize to 390px. Every footer control received its own center hit, focus stayed on the intended toggle, and no page errors occurred. The reviewer preserved the initial evidence.
