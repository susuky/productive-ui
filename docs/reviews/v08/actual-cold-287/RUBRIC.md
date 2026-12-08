# Independent cold review 287 — sealed rubric

Sealed before opening either application: 2026-12-08 UTC. Task 8e4d1d18759d4de98243fc4541d898a3.

## Independence and scope
Only the neutral `docs/reviews/v08/actual-refinement-278/REVIEWER-START.md` was read before this rubric. No builder handoff, score, previous review, or findings were consulted. Required task setup returned repository instruction and filename metadata; no prior review contents were opened. Candidate sources remain unchanged. Work uses independent extracted source/frontend, runtime state, profile, ports 25760–25779, and evidence paths under actual-cold-287.

Evaluate Training Atlas and Kanso separately as finished daily-use products. A prior version is not the quality ceiling. Report what was actually operated and preserve original failed attempts.

## Fixed numerical dimensions (100 points)
| Dimension | Weight | Full-credit requirement |
| --- | ---: | --- |
| First glance and information hierarchy | 15 | Purpose, current state, and next useful action understood in one view; clear hierarchy, coherent type, restrained visible controls, useful density. |
| Daily work and interaction flow | 25 | Complete realistic records, edit/read/navigation/search and primary work are discoverable, direct, responsive, and reversible without lost context. |
| Reliability and continuity | 25 | Drafts, Save/Undo, reload, whole browser/server restart, offline start, full originals, export/restore and fresh-install continuation preserve complete work and expose accurate status. |
| Responsive layout and accessibility | 20 | 1440×900, 390×844, 320×740 and genuine 200% text/page enlargement remain legible and operable; logical keyboard order, visible focus, usable touch, no hidden essential action. |
| Craft and content presentation | 15 | Full real business content and original media receive consistent polished treatment; loading/empty/error states explain action; no decorative clutter, awkward truncation, or secondary rows wasting primary workspace. |

Score each dimension only after observed journeys. 90–100: exceptionally strong, 80–89: good with concrete friction, 70–79: usable with consequential compromises, 60–69: restricted daily willingness, below 60: unsuitable for the evaluated daily workflow.

## Acceptance decisions
- **Daily-use willingness:** Yes, conditional, or no for the actual evaluated work, with concrete reasons. Reliability failures affecting loss, restoration, or inaccessible essential controls are decisive regardless of cosmetic quality.
- **World-class UI/UX:** Yes only at total ≥90, no dimension below 80% of its maximum, and no severe unresolved workflow, accessibility, or continuity defect. Scores do not erase a failed essential scenario.
- Severity: critical = lost or corrupted complete work or unrecoverable original; high = essential workflow blocked, silent failed save/restore, key content unreachable; medium = repeated costly friction, inaccessible secondary workflow, incomplete state feedback; low = local polish or avoidable minor effort.
- A test harness failure is recorded separately and retried with corrected harness only. A product failure stays in the record even if later recovery succeeds.
- No grade target, averaging across applications, or compensating a failed workflow with another application's strengths.

## Mandatory observed journeys
1. Blank first entry, language/sign-in if present; record initial impression before seeding.
2. Native file import of entire provided primary fixture: Atlas 108 records plus three originals and plan draft; Kanso 14 notes plus ten originals and unfinished capture/file. Wait for committed completion.
3. Discover and work through populated home, navigation/search, record reading, original-media presentation and downloads. Keep long titles, full prose, tables, and originals.
4. Keyboard and touch operations at 1440, 390, and 320 widths; screenshots are native full viewport, never cropped composites.
5. Genuine 200% font/page size enlargement at physical viewport unchanged, measured computed font and viewport; screenshot and operate essential actions.
6. Edit existing complete content, draft interruption/reopen, explicit Save, meaningful Undo sequence; verify actual content and persistence through UI.
7. Create a genuinely new complete business record with multiple meaningful fields/sections and original file/media from supplied source collection as appropriate; no trivial sentinel note or placeholder image counts.
8. Download original files using visible native UI; retain completed download receipts and inspect original file name/type/byte length without introducing hashes or fingerprints.
9. Complete backup/export via native UI. Stop owned browser and servers entirely; restart from same private state, with offline active before first navigation. Verify existing/draft content and saved original media; continue a meaningful change if supported.
10. Fresh independent install/profile/state imports entire exported work, confirms counts/content/media/draft, then creates and saves a genuinely new complete record; closes/reopens it and checks final content.

## Evidence and reporting
Capture original native screenshots at all sizes and key completion/failure states, operation receipts with actual selectors/actions/results, browser errors when relevant, downloaded original files, and full backup artifacts. Record exact candidate source/archive paths, launch commands, owned ports/processes, fixture paths, times, relevant counts, and test limits. Keep a full chronological log while the report groups findings by impact. Seal final verdict in `docs/reviews/v08/actual-cold-287/VERDICT.md` before discussing evaluation conclusions with the parent.

Do not modify evaluated candidate source. Formal application repositories are strictly read only. No broad shared-tree checks, source rebuilds, new integrity schemes, search/auth/CAPTCHA/SERP activity, or non-owned resource cleanup.
