# Runnable replay

From /home/nvidia/ping/productive-ui, with the supplied services running:

```bash
node docs/reviews/v08/acceptance-3/replay.cjs mend
node docs/reviews/v08/acceptance-3/replay.cjs queue
node docs/reviews/v08/acceptance-3/replay.cjs squoosh
```

Each command launches and closes its own Chromium, creates fresh browser contexts, and writes a new timestamped directory under acceptance-3/replays/. It does not overwrite the frozen evidence. It starts no product servers.

- **mend:** normal entries; exact entered-work fixture; conflict suggestion/save/reload; Undo; assignment and long-note edit; short/320 px states; keyboard Escape; inline note reading; actual HTML/CSV; final Undo/reload and filters.
- **queue:** H/J/K plus post-reveal I; blocked Billing inspection; Mina assignment/save/reload; return/filter; archive/Undo/reload; actual CSV; keyboard and phone states.
- **squoosh:** real Large photo in before/after; Fit; desktop-to-phone resize; explicit zoom; settings; quality55 download; after Edit/320 px; browser decoding of both actual downloaded JPEGs.

The launcher reuses the recorded step scripts. It corrects the two already documented Export/Back selector mistakes and rewrites exported-HTML viewing to its new replay directory. The original scripts retain those failures. The launcher was checked with `node --check`; the underlying steps were executed in the original review. It was not rerun after the evaluated service versions were released for later repairs.

## Reuse an exact recorded step sequence

```bash
node docs/reviews/v08/acceptance-3/replay.cjs steps 09,10,11,12,15
```

The comma-separated two-digit prefixes select the exact saved scripts in order. They share one browser and explicit pages/contexts. Start with the prerequisite entry scripts; a step that assumes an existing dialog or selected note is not a standalone test. The original browser-service.cjs/run.cjs pair is also retained for interactive continuation. Neither prints credentials.

## Complete original Phase C paths

The original runnable scripts and evidence remain the replay record for account-backed and public-product journeys:

| Journey | Recorded scripts | Expected result |
|---|---|---|
| Atlas | 16–19,21,23,25,26,29,55 | Set 67.5 kg/7/RPE8.5 survives reload; sleep stages; selected HRV71.312 ms on12-03; width½ and hidden VO2 persist after completion |
| Kanso | 16–20,23,27,30,32,34,36,40–44,46,48–50,52,54 | Attention text/tags/search survive; actual tab departure preserved; graph14/11 and local2/1; real note inserted, source opens and reload retains it |
| Homepage | 16,33,56 | Selected product link changes correctly; clipboard contains exact install command |
| Margin | 35,37,38,41,44,45,47–49 | Art/Theo return; saved books; removal/Undo/reload; keyboard review/Next/Escape |
| Afterimage | 35,37,38,41,42,44,45,47 | Two films overlap11:40–12:10; Keep resolves; Undo/reload restores both; Studio and keyboard detail |

Several original steps intentionally combine observations from two products, and failed attempts are retained. See failures.md for their disposition. Atlas and Kanso use only the isolated account setup from acceptance-3-runtime.json. Their first complete operations are already preserved; a future account-backed rerun should use a newly designated isolated fixture if the same pending work has already been completed.

To inspect the original results without rerunning mutations, use the evidence JSON, downloaded CSV/HTML/JPEG and native screenshots referenced in criterion-ledger.md. Later service builds constitute a new review version.
