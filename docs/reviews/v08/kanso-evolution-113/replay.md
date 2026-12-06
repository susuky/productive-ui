# E113 replay and integration handoff

## Frozen source

Repository: `/home/nvidia/ping/productive-ui`. Artifact root: `.artifacts/kanso-evolution-113`. Evidence root: `evidence/v08/kanso-evolution-113`.

`changed-manifest.json` maps exactly five source preimages and candidates. `source.patch` is their complete unified difference. At builder freeze, direct byte comparisons found each preimage equal to the corresponding actual `/home/nvidia/ping/kanso` file. The actual App back/forward changes are present in both preimage and candidate.

The root integrator should compare current actual files with these exact preimages before applying the five changes. If concurrent changes exist, reconcile their precise differences while preserving the existing source. Build/deploy using the root task's authorized integration flow. The builder has not written actual source or deployed the candidate.

Frozen compiled input:
`.artifacts/kanso-evolution-105/dist-integrated-actual`

Frozen compiled candidate:
`.artifacts/kanso-evolution-113/dist-candidate`

The first-five build is retained as `dist-first-five` for the independently discovered plain-CSV-link offline failure.

The thin build stage shares `node_modules`, `public`, `scripts` and `server` from actual Kanso. It contains the copied frontend/shared build input with the five candidate files overlaid. Its successful TypeScript/Vite logs are frozen in evidence. To reproduce compilation into a separate output without replacing the frozen candidate:

```text
python3 .artifacts/kanso-evolution-113/rebuild.py dist-replay-check
```

The command checks the strict disk threshold and writes a fresh owned directory. It shares unchanged public assets and excludes the service-worker input from hardlinking so the build can generate its own worker.

## One-process native session

Use the installed WebCodex ll1 instructions and exact project `local/productive-ui`. The installed native browser plugin inventory was empty for this task; the retained driver uses the existing Python Playwright and Chromium installations.

Check `df /` below 80% and allocate free main/preview ports before starting. E113 used 24218/24219 sequentially for baseline/candidate and 24220/24221 for the independent blank import. All are released after builder completion. Never use shared 19544 or actual 4310.

A replay can run in one managed process with its backend as an owned child. Start this argv with `cwd: "."`, `tty: true` and an adequate task timeout:

```text
/home/nvidia/ping/coursehub-repair-20261116/.venv/bin/python3
-u
.artifacts/kanso-evolution-113/replay-session.py
replay-candidate
24218
/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-113/dist-candidate
```

Wait for `KANSO_READY` and `DRIVER_READY`. A non-PTY process can receive stdin EOF and complete immediately; use the managed PTY for this interactive driver. Continue the same process with `write_stdin`; each line is JSON containing a Python `code` string. Read the same process cursor after each action. The driver records code and failures in the E113 action logs and writes result files using the distinct `replay-` label.

Load helpers, verify the blank workspace and import the exact complete fixture through the native file chooser:

```python
exec((W/'native_helpers.py').read_text(), globals())
exec((W/'matrix.py').read_text(), globals())
exec((W/'attachments-native.py').read_text(), globals())
home()
assert p.locator('[data-desk-note]').count() == 0
p.get_by_role('button', name='設定', exact=True).click()
with p.expect_file_chooser() as chooser:
    p.get_by_role('button', name='匯入檔案', exact=True).click()
chooser.value.set_files(str(E/'original-e106/native-export-source.zip'))
expect(p.get_by_role('textbox', name='筆記標題', exact=True)).to_have_value(long_title)
native_export('initial-export')
```

The native fixture retains all four original notes, 22 long-note paragraphs in five languages, notebooks, tags, links, aliases, original versions, PNG and CSV. Do not replace it with repeated filler or regenerated attachments. The helpers read original complete UI expectations from E106; identical copies accompany the frozen fixture.

For a baseline A/B run, close and remove the completed candidate replay runtime/profile, then start a different `replay-` label with the frozen E105 baseline. Use the same native import and actions. Keep baseline and candidate results separate.

## Meaningful native checks

Use the existing helper functions rather than backend mutation:

```python
child_context()
for width, height in [(1440,960), (390,844), (320,568), (390,480)]:
    for mode in ['normal', 'text2x']:
        run_cell(width, height, mode)
quick_contrast('normal')
quick_contrast('text2x')
native_attachment_downloads('online')
middle_edit()
full_ui()
native_export('workspace')
```

Each cell records complete body equality, menu geometry, actual Tab traversal, Enter/Escape behavior, root font and zoom, numerical non-root type measurements, native appearance and screenshots. The retained measurement script uses generated styles rather than per-element DOM mutation. It records computed `normal` line heights explicitly.

The middle-edit helper inserts a marker in paragraph 12 using the native keyboard, checks full Undo/Redo strings, saves/reloads, selects the whole paragraph natively, restores its original complete paragraph and checks the entire note again. The first baseline visual-line restoration error remains in the raw evidence; the replay uses the corrected native paragraph selection.

The download helper clicks the actual PNG and CSV controls, waits for native download events, preserves suggested filenames and directly compares their complete bytes with the original attachment entries. It never substitutes a resource fetch for a native download.

## Strict offline sequence

After exporting the original four-note workspace, run:

```python
exec((W/'offline-native.py').read_text(), globals())
```

This script uses the native complete-workspace offline action, waits for its completed UI state, closes the whole browser and Playwright instance, stops the owned runtime, confirms both ports refuse connections, relaunches the same profile at `about:blank`, sets offline before its first navigation, opens all four original notes, and performs both native downloads.

It leaves the browser offline and the runtime stopped. It writes the full process/browser sequence and attachment results under the current replay label. The original first-five failure and its exact cached 116-byte CSV remain separately frozen.

To exercise the paired title acceptance after the four-note portability/offline export:

```python
runtime = start_runtime(replay_dist, replay_data, port)
ctx.set_offline(False)
title_repro('fill')
title_repro('keyboard')
```

Both routes immediately enter the same full title after the native notebook Save, write all 22 original paragraphs through the keyboard, add tags and reload. No sleep or added wait is inserted between Save and title entry. The passive trace records whether a title input event actually occurs and whether a modal still owns focus.

## Independent blank import

Use another newly created runtime directory and browser profile on a separate free port pair. Record zero notes before native import. Import the candidate's four-note native export through the file chooser, check all complete notes and native downloads, and export again. The executed original example is preserved in `fresh-import-native.py`; when replaying, choose new labels/data/profile paths and import the newly produced replay export instead of replacing frozen evidence.

Close the completed runtime and profile immediately after export. Preserve the exported ZIP for structural comparison. Compare complete JSON structures, ordered IDs, hierarchy, all original version content and attachment bytes. The retained `compare-exports.py` preserves every raw difference. `summarize-results.py` documents the narrow existing local-link rewrite and distinguishes native edit timestamps/additional versions from original fixture content. The frozen `results.json` and comparison JSON preserve the builder run; use new result filenames for a new review.

## Cleanup

Close only this replay's browser and runtime, then remove its completed owned data/profile:

```python
ctx.close()
pw.stop()
if runtime.poll() is None:
    runtime.terminate()
    runtime.wait(timeout=15)
shutil.rmtree(profile)
shutil.rmtree(replay_data)
```

Exit the driver with EOF and observe its completed process result. Verify the two ports are released and `df /` remains below 80%. Keep source preimages, candidates, distributions, original fixture, ZIP exports, logs and screenshots.

## Evidence map

- Original observations and score: `original-e106/phase1.md`, `preregistered-rubric.md`, `reproduce.md`.
- Title A/B: `before-title-fill.json`, `before-title-keyboard.json`, `after-final-title-fill.json`, `after-final-title-keyboard.json`.
- Child tree context: `before-fixture-child-context.json`, `after-final-child-context.json`.
- Viewports/type/menu/metadata: `before-fixture-matrix.json`, `after-fixture-matrix.json`, `after-final-matrix.json` and corresponding screenshots.
- Contrast: `before-fixture-quick-*.json`, `after-final-quick-*.json`.
- Middle native edit: `after-final-middle-native.json`; baseline restoration failure and correction remain separately.
- Native attachments: `after-final-online-native-downloads.json`, `after-final-offline-native-downloads.json`, `fresh-import-online-native-downloads.json`.
- Strict offline: `after-final-offline-proof.json`, `after-final-offline-full-ui.json`, initial CSV failure/cached-byte evidence.
- Independent import: `fresh-import-blank-before-import.json`, `fresh-import-full-ui.json`, `fresh-import-roundtrip.zip`.
- Complete comparison: `complete-export-comparison.json`, `results.json`.
- Raw work: `native-actions.jsonl`, `original-failures.jsonl`, build/typecheck logs.
