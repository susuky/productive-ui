# P10, G10, H28 and font exporter — builder follow-up

## Delivered result

The pottery roster preserves authored whitespace, the lending app exposes all three navigation choices at narrow doubled text, and Stillwork now starts empty and performs useful local conversation, document and activity work. The font exporter preserves CSS generic-family semantics while quoting and escaping actual family names.

This is a builder follow-up to the sealed [phase 1](../ordinary-cold-25/README.md) and [phase 2](../ordinary-cold-25-phase2/README.md). Their original files, scores and adoption decisions remain unchanged. A14 remains unchanged. The new product candidates are P10, G10 and H28.

| Candidate | Entry | Source changes |
|---|---|---|
| P10 pottery | [Open roster](../../../studies/plain-brief-pottery/refinement-10/app/) | Preserve raw course title/note and student name/phone/note; distinct offline cache |
| G10 equipment | [Open lending](../../../studies/plain-brief-gear/refinement-10/app/) | Compact visible navigation labels, retained accessible names, wrapping navigation, distinct offline cache |
| H28 Stillwork | [Open homepage](../../../studies/stillwork/refinement-28/) | First-frame workspace entry; actual empty local workspace, conversation editing, saved replies and downloads, real activity analytics, import, error and offline behavior |

## Matched repairs

### P10: every authored character reaches storage and native backup

P9 called `.trim()` while storing several text fields. Validation may inspect trimmed text; saved user values now retain the original strings. The primary original course note is 1,099 UTF-16 units, including its terminal newline. P9's original first save returned 1,098 units in all ten sealed cases. P10 returned all 1,099 units in all ten matched viewport/text cases.

A second matched input isolates leading/trailing spaces, tabs and multiple newlines. It uses the same original substantial note, with intentional surrounding whitespace. The results are preserved in [the field comparison](../../../../evidence/v08/ordinary-cold-25-followup/P9-P10-matched-whitespace.json).

| Field | Original length | P9 stored length | P10 original value preserved |
|---|---:|---:|---|
| Course title | 12 | 8 | Yes |
| Student name | 17 | 13 | Yes |
| Phone | 16 | 12 | Yes |
| Course note | 1,107 | 1,098 | Yes |
| Student note | 1,107 | 1,098 | Yes |

Each P10 matrix journey creates a course and student, edits original content, performs an offline write and reload, cancels a registration and uses Undo, and downloads the native backup. Intentional revisions are retained separately from the original text. The extended-whitespace backup was imported through the product's file control in a fresh context after removing the built-in examples. The exported class array, including every field, ID and student relationship, is exactly equal. See [P10 native restore](../../../../evidence/v08/ordinary-cold-25-followup/P10-native-fresh-roundtrip.json) and [P9 → P10 source diff](../../../../evidence/v08/ordinary-cold-25-followup/P9-P10-source.patch).

### G10: direct access to all navigation choices

At 320 × 568 with genuine doubled text, G9's navigation had a 288 px client width and 364 px scroll width. History began at x = 275.77 and extended beyond the viewport. One horizontal gesture moved the strip by 76 px before History could be used.

G10 retains the full accessible names while using the visible labels 器材 and 紀錄. Navigation may wrap and does not create a horizontally hidden strip. At the same size and text scale its client and scroll widths are both 288 px. The three controls begin at x = 16, 136.55 and 201.36; all were activated with actual pointer clicks and zero horizontal gestures. [Matched navigation](../../../../evidence/v08/ordinary-cold-25-followup/G9-G10-matched-navigation.json) and [all ten G10 measurements](../../../../evidence/v08/ordinary-cold-25-followup/G10-navigation.jsonl) retain the coordinates.

The business logic is unchanged. Each case creates two pieces of equipment and a borrowing record, preserves the 1,236-unit original note, edits useful record details, performs a partial return and Undo, writes and reloads offline, and exports native data. A fresh context imports that native backup and re-exports an identical full `data` object, including equipment IDs and loan relationships. See [native comparison](../../../../evidence/v08/ordinary-cold-25-followup/G10-native-fresh-roundtrip.json) and [source diff](../../../../evidence/v08/ordinary-cold-25-followup/G9-G10-source.patch).

### H28: a first-frame entry and an actual local workspace

At 390 × 420 with genuine doubled text, H27's workspace link began at y = 1,564.5. Four 320 px downward wheel movements were needed to reach it. H28 puts Workspace alongside Install in the existing header. In the matched case its y position is 88.89 and its height is 44 px. No scrolling is required. It remains in the first frame in every registered size/text case. [Discovery comparison](../../../../evidence/v08/ordinary-cold-25-followup/H27-H28-matched-discovery.json) and [H28 matrix](../../../../evidence/v08/ordinary-cold-25-followup/H28-matrix-results.jsonl) preserve the results.

H28 implements the following local work:

- Create and edit conversations with a name, email, subject and complete body. Fresh contexts start with no conversations or documents.
- Save a reply to the conversation and download its original text as a native text file. The action is labelled Save reply and reports the actual saved result.
- Keep reply drafts, saved documents, unsaved document edits, selection and ordering across reloads.
- Archive and restore conversations, including Undo, with status and draft behavior retained.
- Compute seven-, fourteen- and thirty-day activity from actual persisted conversation, reply, document, edit, archive and restore events. The daily table, chart, summaries and CSV use the same event data, including real zero-activity days.
- Export and restore the complete local workspace. Old H27 backups retain their original fields and receive an empty activity collection; the app does not invent historical events.
- Remove untouched old examples while preserving edited records and drafts; the operation supports Undo. Seed definitions remain only for recognizing these old examples. They are not inserted into fresh workspaces.
- Show an actual loading state, empty states and storage errors, and retain offline assets. The inherited fixed account identity was removed.

The existing `/demo/` route and layout comparison modes remain compatible. H28 has a dedicated candidate directory. Canonical homepage and demo files were not edited by this builder.

Every H matrix journey starts at the homepage, opens the workspace, creates a conversation, uses the complete 1,196-unit original multilingual body, saves and downloads an exact reply, edits the intended subject, archives and undoes, retains a reply draft, saves a full document, makes an offline document revision, reloads, reads computed analytics and exports the native workspace. All thirteen assertions pass in all ten cases.

The matrix produces six actual activity events per case. A separate retained regression creates five events and checks every seven-, fourteen- and thirty-day table/CSV row against the actions it performed. The original document/reply strings and intentional edits are tested separately.

[Fresh H28 restoration](../../../../evidence/v08/ordinary-cold-25-followup/H28-native-fresh-roundtrip.json) compares every workspace field, ID and relationship after a native download, native import into an empty context and another native download. It preserves one conversation, one saved note, one document draft and six events. [H27 → H28 import](../../../../evidence/v08/ordinary-cold-25-followup/H27-H28-original-native-upgrade.json) compares the original sealed H27 backup's tickets, notes, noteDrafts, noteOrder and selectedNote without changes.

## Font export semantics

The exporter now emits CSS generic families without quotes, case-insensitively, and emits actual family names as escaped CSS strings. It preserves DTCG values, aliases and page override data. CSS-wide keywords used as family names stay quoted; quotes, backslashes, control characters and NUL follow CSS string serialization.

The [DTCG 2025.10 font-family definition](https://www.designtokens.org/tr/2025.10/format/#font-family) includes generic fallbacks. [CSS Fonts Level 4, 2026-12-03](https://www.w3.org/TR/2026/WD-css-fonts-4-20261203/) distinguishes an unquoted generic from a quoted ordinary family name. [CSSOM string serialization](https://www.w3.org/TR/cssom-1/#serialize-a-string) supplies the escaping behavior.

The before and after CLIs ran against the same authored token input. In the actual HeadlessChrome 159.0.8154.6 consumer, the old `"sans-serif"` used Noto Sans for 27 glyphs. The repaired `sans-serif` and the intended native CSS both used Arial for those same 27 glyphs. The original text was “Reading day — Café Léa 0123”. [Actual browser/CDP measurements](../../../../evidence/v08/ordinary-cold-25-followup/font-export/actual-Chrome-consumer.json), the [consumer screenshot](../../../../evidence/v08/ordinary-cold-25-followup/screenshots/font-export-actual-Chrome-consumer.png), and [source diff](../../../../evidence/v08/ordinary-cold-25-followup/font-exporter.patch) are retained.

The permanent focused suite is [export-design-system.test.py](../../../../scripts/export-design-system.test.py), run with `python3 scripts/export-design-system.test.py`. Its eight cases cover generic strings, case, mixed named/generic families, CSS-wide names, quote/backslash escaping, control escaping, NUL and alias/page-override preservation. All eight pass. Root owns package/CI integration.

## Validation and retained failures

Five viewports were used: 1440 × 900, 1024 × 768, 390 × 844, 320 × 568 and 390 × 420. Each has ordinary and genuine doubled text. The enlargement method measures every HTMLElement, including html; doubles every computed font size and originally numeric line height; records `normal` line heights as `normal`; and retains native appearance. It is reapplied after relevant rerenders.

The matrix and comparison worker captured 30 matrix cases plus one earlier P10 desktop probe, 62 actual browser downloads and 12 stable copies, 7,484 passive browser events (7,400 trusted), 37,112 HTMLElement font measurements across 275 stages, and 130 screenshots. The 275 html-root measurements are included. All measured font sizes equal twice their originals, no measured native appearance changed, and the 83 geometry records show zero document-wide horizontal overflow. [Quantitative summary](../../../../evidence/v08/ordinary-cold-25-followup/quantitative-summary.json) provides exact counts.

The final required gates are:

| Gate | Result |
|---|---:|
| Complete P/G/H viewport/text matrix | 30/30 |
| H per-case original content and real activity assertions | 130/130 |
| Updated existing workspace verification | 23/23 |
| Updated existing quality and measurement verification | 12/12 |
| Focused exporter semantics | 8/8 |
| Actual Chrome generic-family consumer | After equals intended |
| P/G/H fresh native roundtrips | All original fields, IDs and relationships equal |

The verification scripts retain the original interaction, storage failure, clipping, mobile, disclosure, contrast and measurement gates. Their seeded test data is an actual H27 native download, explicitly imported through the product file chooser in each fresh test context. Separate tests operate empty first launch, a native loading state, actual reply downloads and complete fresh restoration. The scripts are supplied as an integration patch; root's canonical script paths remain unchanged by this builder.

The first required-gate run exposed the native dialog import race: the old queued close handler could run after immediate navigation. H28 now commits a confirmed native dialog form in its submit event. The regression confirms import and immediately reloads before comparing the full workspace. The same run found empty-inbox text at 4.37:1. The candidate now uses its existing muted text token; empty and imported states pass the rendered contrast gate. [Attempt 1](../../../../evidence/v08/ordinary-cold-25-followup/verification-attempt-1/diagnosis.md) preserves the 12/23 workspace and 11/12 quality results.

A later 22/23 workspace run exposed a harness error: it tried to click Workspace options inside the headerless embedded preview. The corrected test follows the actual Open workspace link destination in the same browser context, then uses the visible full-workspace control. [Attempt 2](../../../../evidence/v08/ordinary-cold-25-followup/verification-attempt-2/diagnosis.md) preserves that failure. The following run passed all 23 checks. The final source was checked again after removing the inherited fictional account identity.

Earlier retained failures include an initially incorrect reply-list binding, corrected before the matrix, and a navigation/readiness race in the first short H28 doubled-text harness attempt. The recovered matrix uses a new private context and waits for the actual destination URL. Tool lifecycle/path/capacity/input-size rejections are retained in their own records. No failed probe was removed from the evidence.

## Integration and lifecycle

[H28-canonical-integration.patch](../../../../evidence/v08/ordinary-cold-25-followup/H28-canonical-integration.patch) maps the dedicated candidate to the seven canonical homepage/workspace files. Candidate-only relative link adapters are reversed in that patch. [H28-verification.patch](../../../../evidence/v08/ordinary-cold-25-followup/H28-verification.patch) contains the two updated verification scripts and the native test fixture. The original H27 source comes from revision `98576a6694aebaa46a7a58716b0e23203bb7de8c`; both original verifier sources are retained.

The source patches, actual logs, passive events, native downloads, screenshots and exact file list are indexed in [README](README.md) and [public-manifest.json](public-manifest.json). The source freeze and cleanup files record final paths and lifecycle. All 43 private browser contexts closed. Both owned private preview/browser workers exited normally; their ports were 37003/36335 for the final matched run. The shared preview at 5840 remains root-owned.

The next reviewer can start in new empty contexts at the three candidate entries. This builder has assigned no new product scores. Root coordinates canonical publication and commits.
