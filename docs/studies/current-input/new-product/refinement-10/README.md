# Coffee Notes · refinement 10

Source frozen at **2026-12-05T11:18:35.416384+00:00**.

## Changes

- Removed the two 3,000-character HTML limits. Notes and recipe preserve original whitespace.
- Save feedback is floating and dismissible, outside document flow. Ordinary success feedback expires; actionable feedback remains.
- Long list titles use a two-line preview and source names use one line. The detail and editor retain full values.

## Recorded work and results

- Same input: A9 stored 3,000 of 3,608 characters; A10 stored all 3,608. After editing, 3,671-character notes and a 3,663-character recipe survived save, reload, real JSON download and fresh-context UI import.
- Draft continuation, edit cancellation, repeat-brew values and actual offline reload passed. Fresh UI values include dose 18, water 288, temperature 91 and duration 3:15.
- Long card height at 1440: 249.14 to 174.27px; at 1024: 279.58 to 174.27px. Working list content starts 59px higher after removing the flow status strip.
- All five normal viewport document widths matched their viewport. The 2x form captured 188 rendered elements including HTML, with no ratio mismatches.

## Evidence

Evidence root: evidence/v08/current-input-new-product-refinement-10/

- raw/A-final-authored-values.json
- raw/A-fresh-ui-values.json
- raw/session.jsonl
- screenshots/before-A-*
- screenshots/after-A-*
- downloads/

The evidence retains actual downloads, paired screenshots, original input and timestamped operations. Each candidate has source-before, source-after, a unified source.patch and source-freeze.json. No new rating was assigned.
