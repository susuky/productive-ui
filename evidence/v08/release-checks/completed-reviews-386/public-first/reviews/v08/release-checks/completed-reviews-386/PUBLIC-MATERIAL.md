# Public source and complete work — 386

Exact changed source files accompany plain patches. Original/final native work remains complete. Existing large files are uploaded directly; no new full-source archive is generated.

## Training Atlas 384

- [Complete fixed baseline 369](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-refinement-369-full.tar.gz), including source, built frontend, original Skill, materials and replay.
- [Shared original exercise catalog](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-exercise-catalog.tar.gz): all 1,329 JPEG and 1,329 GIF files. Extract this archive inside the extracted atlas-refinement-369 directory; its atlas-media directory resolves the baseline and overlay links. This single catalog is shared by the before/after candidates.
- [Exact nine changed files](materials/atlas/source/) and [plain patch](../../actual-refinement-384/source.patch). Apply with patch -p1 in the baseline's after/atlas-source directory, or overlay these files.
- [Owned build configuration](materials/atlas/build.config.mts), [build command](materials/atlas/build.mjs), [runtime launcher](materials/atlas/launch-atlas.py).
- [Complete matched input](materials/native/atlas-input-381.atlas): 284 records, five media, nine drafts.
- [Complete final workspace](materials/native/atlas-final.atlas): 344 records, six media, eleven drafts.
- [Runtime, catalog and dependency instructions](../../actual-refinement-384/REPLAY.md). Use an owned runtime and the supplied lockfile/dependencies; use the shared catalog download above when running on another machine.

## Kanso 379 and independent 382 work

- [Existing complete baseline 365](https://github.com/susuky/productive-ui/releases/download/verified-candidates-370/kanso365-portable-review.tar.gz).
- [Exact four changed files](materials/kanso/source/) and [plain patch](../../actual-refinement-379/source.patch). Apply at the source directory containing src/.
- [Owned Vite configuration](materials/kanso/vite-owned.config.mts) and [runtime launcher](materials/kanso/review-runtime.mjs).
- [Complete matched input](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/docs/reviews/v08/release-checks/completed-reviews-386/materials/native/kanso379-input.zip), [complete 379 output](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/docs/reviews/v08/release-checks/completed-reviews-386/materials/native/kanso379-final.zip), [complete independent 382 output](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/docs/reviews/v08/release-checks/completed-reviews-386/materials/native/kanso382-final.zip).
- [Operating sequence](../../actual-refinement-379/REPLAY.md) and [independent source-specific judgment](../../kanso-cold-382/score-sealed.md).

The independent output retains 30 notes, 118 versions, 23 attachments and 57 aliases, with relationships and pending work.

## Silver Room 383

The [complete served frontend source](https://github.com/susuky/productive-ui/tree/main/examples/completed-reviews-386/silver-room/source/) and [Python server](https://github.com/susuky/productive-ui/blob/main/examples/completed-reviews-386/silver-room/server.py) use Python's standard library. From the repository root:

    python3 examples/completed-reviews-386/silver-room/server.py --bind 127.0.0.1 --port 27260 --source examples/completed-reviews-386/silver-room/source --data /path/to/owned/film-runtime

Open the local origin in a fresh profile and restore the [complete final native file](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-refinement-383--between-restores-complete-native.json): 22 orders, 147 history entries, seven drafts, 42 files, 135 Undo entries and one Redo entry. [Full replay](../../film-refinement-383/REPLAY.md).

## Folio 374 and Cue 380

Folio's [complete application](https://github.com/susuky/productive-ui/tree/main/examples/completed-reviews-386/folio/app/), [launcher](https://github.com/susuky/productive-ui/blob/main/examples/completed-reviews-386/folio/run.py), [original full day](https://github.com/susuky/productive-ui/blob/main/examples/completed-reviews-386/folio/original-full-day-with-pending.json) and [complete final day](https://github.com/susuky/productive-ui/blob/main/examples/completed-reviews-386/folio/final-day.json) are available together. From the repository root:

    python3 examples/completed-reviews-386/folio/run.py --port 27141 --state /path/to/owned/folio-day.json --empty

Use the product's native import to continue the supplied day. [Neutral entry](../../skill-refinement-374/NEUTRAL-ENTRY.md).

Cue includes its [complete accepted source, built app and native original/final work](../../skill-cold-380/REVIEWER-START.md).

## Complete raw capture records

[Download the complete original raw evidence](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/complete-raw-evidence-386.tar.gz). Extract it at the repository root to restore the recorded paths. This one evidence-only archive keeps full measurements and raw operations accessible. The main repository carries the linked before/after screens, compact results, full native work and replay source. Large native files and traces below keep their own original downloads.

## Original large evidence

Every link serves an original existing file. Identical native outputs share one download; corresponding original paths remain in the release-asset record. Smaller measurements, screenshots and comparisons remain at their original repository paths.

- [atlas-refinement-369-full.tar.gz](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-refinement-369-full.tar.gz) — 43,878,254 bytes.
- [actual-refinement-384--after-warm-browser-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/actual-refinement-384--after-warm-browser-trace.zip) — 124,128,978 bytes.
- [actual-refinement-384--before-browser-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/actual-refinement-384--before-browser-trace.zip) — 132,785,888 bytes.
- [actual-refinement-384--recipient1-and-between-work-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/actual-refinement-384--recipient1-and-between-work-trace.zip) — 23,991,192 bytes.
- [atlas-cold-381--main-online-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-cold-381--main-online-trace.zip) — 75,331,891 bytes.
- [atlas-cold-381--restore1-and-new-plan-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-cold-381--restore1-and-new-plan-trace.zip) — 25,965,569 bytes.
- [film-cold-375--after-two-daily-jobs.json](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-cold-375--after-two-daily-jobs.json) — 75,905,787 bytes.
- [film-cold-375--before-full-shutdown.json](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-cold-375--before-full-shutdown.json) — 75,905,796 bytes; also covers 1 byte-identical original paths.
- [film-cold-375--final-cold-client-complete-native.json](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-cold-375--final-cold-client-complete-native.json) — 82,315,961 bytes; also covers 4 byte-identical original paths.
- [film-cold-375--initial-imported-native.json](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-cold-375--initial-imported-native.json) — 72,030,783 bytes.
- [film-cold-375--main-online-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-cold-375--main-online-trace.zip) — 71,091,781 bytes.
- [film-cold-375--offline-after-new-work.json](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-cold-375--offline-after-new-work.json) — 75,911,583 bytes; also covers 1 byte-identical original paths.
- [film-cold-375--restore1-complete-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-cold-375--restore1-complete-trace.zip) — 28,929,141 bytes.
- [film-cold-375--restore2-complete-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-cold-375--restore2-complete-trace.zip) — 35,215,078 bytes.
- [film-refinement-383--after-cold-initial-complete-native.json](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-refinement-383--after-cold-initial-complete-native.json) — 86,187,696 bytes; also covers 2 byte-identical original paths.
- [film-refinement-383--after-cold-new-work-complete-native.json](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-refinement-383--after-cold-new-work-complete-native.json) — 90,052,579 bytes; also covers 1 byte-identical original paths.
- [film-refinement-383--after-main-online-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-refinement-383--after-main-online-trace.zip) — 99,302,415 bytes.
- [film-refinement-383--before-complete-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-refinement-383--before-complete-trace.zip) — 30,302,842 bytes.
- [film-refinement-383--between-restores-complete-native.json](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-refinement-383--between-restores-complete-native.json) — 96,457,637 bytes; also covers 3 byte-identical original paths.
- [film-refinement-383--chrome152-warm-native-import-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-refinement-383--chrome152-warm-native-import-trace.zip) — 29,705,084 bytes.
- [film-refinement-383--existing-installation-after-upgrade-native.json](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-refinement-383--existing-installation-after-upgrade-native.json) — 82,316,369 bytes; also covers 1 byte-identical original paths.
- [film-refinement-383--recipient1-new-work-complete-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-refinement-383--recipient1-new-work-complete-trace.zip) — 37,580,177 bytes.
- [film-refinement-383--recipient2-complete-restore-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-refinement-383--recipient2-complete-restore-trace.zip) — 37,916,878 bytes.
- [kanso-cold-371--main2-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/kanso-cold-371--main2-trace.zip) — 259,975,789 bytes.
- [kanso-cold-371--restore-one-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/kanso-cold-371--restore-one-trace.zip) — 38,378,512 bytes.
- [skill-refinement-374--working-browser-trace.zip](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/skill-refinement-374--working-browser-trace.zip) — 297,411,991 bytes.
