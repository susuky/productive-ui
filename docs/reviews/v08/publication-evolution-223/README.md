# Ordinary214 publication helper — 223

## Prepared result

This files-only helper prepares the five frozen ordinary214 products for the existing public entries. It reads the [final handoff](../ordinary-evolution-214/HANDOFF.md), [20-file source manifest](../ordinary-evolution-214/source-manifest.json), [native validation](../ordinary-evolution-214/validation-summary.json), and [screenshot index](../../../../evidence/v08/ordinary-evolution-214/screenshot-index.json).

The selected source is `.artifacts/ordinary-evolution-214/after`, with the matching frozen `before` tree. The current repository supplies concurrent canonical edits, including the Morrow and Frame SEO added after the frozen input. The current verification-test correction remains outside this helper's target list.

| Product | Frozen input | New archive | Current entry |
| --- | --- | --- | --- |
| Stillwork | 54 | `docs/studies/stillwork/refinement-55/demo/` | `docs/demo/` |
| 頁邊 Bookshop | 17 | `docs/studies/plain-brief-bookshop/refinement-18/` | Existing case entry and gallery advance to 18 |
| 慢日 MANRI | 21 | `docs/studies/plain-brief-photography/refinement-22/` | `docs/studies/plain-brief-photography/` |
| Morrow Press | 4 | `docs/studies/morrow-press/refinement-5/` | `docs/studies/morrow-press/` |
| 留白 Frame Studio | 2 / Frame207 | `docs/studies/frame-studio/refinement-3/` | `docs/studies/frame-studio/` |

All five new archive directories were absent when the helper was prepared. Their names and runtime-file inventories are explicit in [publication-inputs.json](publication-inputs.json). Existing archive directories are never selected as write targets. Each new archive receives a short README linking the final source, native proof, previous version and original 211 review. New independent scores remain pending.

## Root execution

From `/home/nvidia/ping/productive-ui`:

```bash
python3 docs/reviews/v08/publication-evolution-223/promote_ordinary.py
```

The default dry run writes only:

- `evidence/v08/publication-evolution-223/proposed.patch`: all proposed text changes, plus exact binary-copy source/destination records.
- `evidence/v08/publication-evolution-223/planned-files.json`: the complete target list, source mapping, operations, byte sizes and all 13 portable entry names.

After reviewing those two files:

```bash
python3 docs/reviews/v08/publication-evolution-223/promote_ordinary.py --apply
```

Apply requires the previously generated target list. It recomputes the three-way merge against current canonical content, snapshots every existing changed file under `evidence/v08/publication-evolution-223/before/`, then writes only that reviewed path list and records `applied.json`. An overlapping concurrent source edit identifies the file and stops planning. Root owns the dry run, application, current-entry native verification, CI and publication.

## Bounded source and publication edits

The runtime inventories total 38 files across the five new archives, plus five archive READMEs. Stable aliases are updated only where the frozen 214 source changes their content. Stillwork and MANRI retain their shared original assets; Bookshop 18 keeps the existing sibling refinement-3 catalogue, styles, font and attribution paths.

Canonical text uses the frozen base, selected 214 source and current repository in a three-way merge. HTML tags are separate merge units, so Frame's versioned stylesheet and Morrow's original-download button can coexist with current canonical, robots, social and structured metadata. Morrow and Frame retain the exact current SEO tags and indexable stable entries.

The remaining target scope is one complete portable ZIP, five actual screenshots, the existing five gallery cards, Bookshop's existing current-entry links and account, and the current-work sections of both root READMEs. Historical review tables and scores, the seven other gallery cards, Atlas/Kanso content and all historical archives retain their current text.

Bookshop's root is a case-entry page. Its two current-app links, portable link and poster advance to 18; its 17 account becomes an explicitly linked historical account. No new control row is added.

### Offline adapters

The final Frame **v8** fetch fallback remains the source implementation: open the current cache and read the request or current `index.html`. Its activation cleanup is scoped separately to the canonical Frame namespace and the new archive-3 namespace, preserving historical archives' caches.

Every new root/archive worker has a separate cache name. The archive-only resource adapters are:

- Stillwork fonts: `../assets/fonts/` → `../../../../assets/fonts/`.
- MANRI photographs, shared stylesheet and cached shared assets: parent-relative paths; owner and customer application files stay within the new archive.
- Bookshop: existing sibling refinement-3 dependencies stay unchanged.
- Morrow and Frame: self-contained runtime paths stay unchanged.

New archive HTML uses `noindex,follow`. Stable canonical metadata stays with the current entry.

## Exact visual and portable sources

The screenshots are copied without conversion, cropping or edits. Original filenames remain under `docs/work/assets/ordinary-214/`.

| Product | Original screenshot |
| --- | --- |
| Stillwork | `evidence/v08/ordinary-evolution-214/screens/final-after-stillwork-desktop.jpg` |
| Bookshop | `evidence/v08/ordinary-evolution-214/screens/matched-after-bookshop-desktop.jpg` |
| MANRI | `evidence/v08/ordinary-evolution-214/screens/final-photography-owner-desktop.jpg` |
| Morrow | `evidence/v08/ordinary-evolution-214/screens/final-after-morrow-desktop.jpg` |
| Frame | `evidence/v08/ordinary-evolution-214/screens/final2-after-frame-desktop.jpg` |

MANRI's poster shows the owner queue introduced in this revision, reached through the existing footer owner entrance. The screenshot uses the complete three-inquiry comparison fixture; the subsequent native continuity proof adds the fourth inquiry. No new score or adoption judgment is attached to these captures.

The complete ZIP is copied from `evidence/v08/ordinary-evolution-214/portable/bookshop-214-offline.zip` to `docs/studies/plain-brief-bookshop/packages/bookshop-refinement-18-offline.zip`. Its 13 original entry names and bytes remain unchanged; the helper does not unpack or rebuild the distribution.

## Preparation record

Prepared through file reads and writes only. The helper has received static review; it has not been executed by this builder. No canonical files, Git state, apps, browsers, services or runtime evidence were changed during this preparation.
