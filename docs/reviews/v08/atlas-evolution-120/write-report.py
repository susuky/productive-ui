import datetime
frozen=json.loads((R/'phase1-frozen.json').read_text())
bench=json.loads((D/'benchmarks.json').read_text())
follow=json.loads((D/'followup-results.json').read_text())
checks=json.loads((E/'candidate-checks.json').read_text())
cleanup=json.loads((E/'cleanup.json').read_text())
comparisons={n:json.loads((E/(n+'.json')).read_text()) for n in ['native-original-to-main','native-main-to-fresh','native-original-to-fresh','native-post-edit-differences']}
note=json.loads((E/'notes-keyboard-edit.json').read_text())
offline=json.loads((E/'whole-browser-runtime-offline-restart.json').read_text())
def ev(name):return '['+name+'](../../../../evidence/v08/atlas-evolution-120/'+name+')'
def code(value):return chr(96)+str(value)+chr(96)
def render(value):return json.dumps(value,ensure_ascii=False).replace('|','\\|').replace('\n',' ')
difference_md=['# Complete native payload differences','',
'These tables enumerate every actual recursive difference. The JSON evidence retains both complete record arrays. Existing native envelope digest fields are compared as opaque exported values; no digest computation was added.','']
for name,data in comparisons.items():
 difference_md+=['## '+name,'','Source: '+ev(Path(data['source']).name)+'; destination: '+ev(Path(data['destination']).name)+'.',
 f"Records: {data['original_record_count']} → {data['reexport_record_count']}. IDs in stream order equal: {data['IDs_in_stream_order_equal']}. Timestamp fields compared: {data['timestamp_field_count']}.",'']
 for section in ['record_differences','stream_header_differences','envelope_differences']:
  difference_md+=['### '+section,'','| Field | Before | After |','|---|---|---|']
  difference_md += ['| '+code(x['path'])+' | '+code(render(x['before']))+' | '+code(render(x['after']))+' |' for x in data[section]]
  if not data[section]:difference_md+=['| — | Equal | Equal |']
  difference_md+=['']
(D/'native-differences.md').write_text('\n'.join(difference_md))
failures=[{'path':str(p.relative_to(P)),'category':'Retained initial harness observation'} for p in sorted(E.iterdir()) if p.is_file() and (p.name.startswith('failure-') or p.name.startswith('initial-'))]
failures += [{'path':'evidence/v08/atlas-evolution-120/first-candidate','category':'Retained first candidate product observations: residual 60px inset, trailing title glyph, expanded-title workspace.'},
 {'path':'docs/reviews/v08/atlas-cold-115/phase1-frozen.json','category':'Independent original scores, deductions, criteria, original failures and pending states remain unchanged.'},
 {'path':'evidence/v08/atlas-evolution-120/followup-before-targeted-layout.json','category':'Initial follow-up profiles had different usable content widths; no exact whole-geometry equivalence claimed.'}]
(D/'failure-index.json').write_text(json.dumps(failures,ensure_ascii=False,indent=2))
results={'task_id':'70b73359b5874e2db3d3d52ce8ac1eed','frozen_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'actual_source_read_only':str(A),'candidate':str(W/'dist-frozen'),'manifest':'source-manifest.json','source_patch':'source.patch','independent_review_115':{k:frozen[k] for k in ['review','scores','total','deductions','preregistered_threshold','hard_gates','world_class_threshold_met','every_dimension_at_least_80_percent']},'builder_replacement_grade':None,'primary_matrix':'benchmarks.json','followup':'followup-results.json','native_comparisons':{n:{k:d[k] for k in ['original_record_count','reexport_record_count','kind_counts','IDs_in_stream_order_equal','all_records_except_owner_userId_equal','timestamp_field_count','timestamp_differences','record_differences','stream_header_differences','envelope_differences']} for n,d in comparisons.items()},'keyboard_note':{k:note[k] for k in ['edit_index','insert','undo_exact','redo_exact','save_reload_exact','restored_original_exact','save_2x']},'whole_offline':{k:offline[k] for k in ['runtime_exit_codes','old_browser_processes_after_close','ports_after_close','before_first_navigation','after_first_navigation','final_browser_processes']},'build_and_typecheck':checks,'cleanup':cleanup,'failure_index':'failure-index.json','initial_results_preserved_in':'initial-freeze','replay':'replay-candidate.py','neutral_launcher':'start-thin-runtime.py'}
(D/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
score_rows='\n'.join('| '+name.replace('_',' ')+' | '+str(s['earned'])+'/'+str(s['possible'])+' |' for name,s in frozen['scores'].items())
metric_rows=[]
for entry in bench['matrix']:
 b,a=entry['before'],entry['after']
 metric_rows.append('| '+str(entry['viewport'][0])+'×'+str(entry['viewport'][1])+' | '+entry['mode']+' | '+f"{b['lowest_field_bottom_px']:.2f} → {a['lowest_field_bottom_px']:.2f}"+' | '+f"{b['field_bottom_spread_px']:.2f} → {a['field_bottom_spread_px']:.2f}"+' |')
metric_table='\n'.join(metric_rows)
post_rows='\n'.join('| '+code(d['path'])+' | '+code(d['before'])+' | '+code(d['after'])+' |' for d in comparisons['native-post-edit-differences']['record_differences'])
report=f"""# Training Atlas120 — bounded frontend refinement

## Frozen delivery

**Four frontend files are ready for root integration.** The final compiled candidate is {code(W/'dist-frozen')}. At the final freeze (2026-12-06T22:35:23.946151+00:00), all four actual Atlas source files matched their retained preimages byte-for-byte. Root owns subsequent integration. [Source manifest](source-manifest.json), [minimal patch](source.patch), [integration entry](INTEGRATION.md), and [machine-readable results](results.json) identify the exact handoff.

The full primary evidence was frozen first. A subsequent root review found inconsistent scope in the new set-row CSS. That bounded correction has its own [follow-up patch](followup-scope.patch), [results](followup-results.json), matched native states and final passing build. The first frozen source, manifest, benchmark and compiled frontend remain in the initial-freeze locations.

## Original independent review remains frozen

Reviewer115 evaluated actual112 at **95/100, world-class Yes under its own preregistered rubric**. Its score, every criterion, deductions, pending states and original failures remain unchanged in [phase1-frozen.json](../atlas-cold-115/phase1-frozen.json) and [phase1.md](../atlas-cold-115/phase1.md). This builder assigns no replacement grade.

| Original dimension | Original score |
|---|---:|
{score_rows}

The original threshold remains at least 92/100, every dimension at least 80%, and all four hard gates passed. The exact original deduction objects and hard gates are copied without changes into [results.json](results.json).

## Changes tied to the four observations

| Frozen observation | Product decision and operated result | Evidence |
|---|---|---|
| Recent-only picker exposed only the already used squat; finding a different exercise required search. | Default to the existing complete catalog, retaining recent-first ordering. After a first squat, 40 choices rendered; different movements were immediately visible. The row was added while the search remained empty. Native recent filtering and search still worked. | {ev('picker-operated-comparison.json')}, {ev('before-picker-after-first-movement.png')}, {ev('after-picker-after-first-movement.png')} |
| Session note appeared within the first exercise band on mobile. | Group title, date, note and session menu in one session header. Note shares the date line. Correct the existing relative-position rule by clearing its inherited 60px inset. Keep one note entry and the existing note form. | {ev('inherited-offset-observation.json')}, {ev('before-session-320x568-2x.png')}, {ev('after-session-320x568-2x.png')} |
| Small/short 2× views spent the initial workspace on heading/metadata/navigation; RPE wrapped below weight/reps. | Use restrained mobile title hierarchy; move previous-date text into its existing history disclosure; retain all navigation controls while reducing its padding. For weight/reps rows, use the set-number gutter for the existing row action and align the three real value controls on one baseline. | [Matched benchmarks](benchmarks.json), {ev('after-session-390x480-2x.png')} |
| Expanded full title at 320×568 and 2× occupied five lines. | Keep native expansion/collapse, complete text and 44px back/toggle targets. Let the full heading wrap around those targets and then use the full width. The authored Session B title occupies three lines; the first complete value row ends at 499.98px, above the navigation. | {ev('before-expanded-title-320x568-2x.png')}, {ev('after-expanded-title-320x568-2x.png')}, {ev('expanded-title-final-measurement.json')} |

The note placement observation remains an inference from layout; it was not rewritten as a measured user error. Recovery remains reachable inside the existing session menu and was opened natively: {ev('recovery-native-menu.json')}.

## Matched workspace measurements

These values come from native imported Session A, with the same authored values and operated states. “Value bottom” is the lowest bottom edge among the first weight/repetition/RPE controls. “Bottom spread” measures how far their bottom edges diverge. Full raw bounds and screenshots remain in the evidence directory.

| Viewport | Text | First value bottom, before → after (px) | Value bottom spread, before → after (px) |
|---|---|---:|---:|
{metric_table}

The expanded full Session B title case moved the first value bottom **844.67 → 499.98px** and its spread **109.09 → 0px**.

The normal mobile rows use about **24–32px more initial height** to keep separate action targets and the three value fields together. The true 2× cases gain about **101–167px** at the two constrained viewports. Desktop geometry is effectively unchanged. This tradeoff is retained in the benchmark.

All four required viewports were measured normally and at true non-root 2×: 1440×960, 390×844, 320×568 and 390×480. Root font remains **16px**, zoom **1**; enlarged states report **zero font mismatches and zero finite numeric line-height mismatches**. Weight and repetition inputs are **32px** with **51.2px** numeric line height at 2×. RPE remains a native select with **32px** font, **appearance auto**, and **line-height normal**. Its numeric line height and numeric doubling ratio remain unknown.

The title hierarchy changes only the mobile heading to 18px normally / 36px at 2×. Required controls, complete title text and complete notes remain available. Final primary screenshots were inspected individually.

## Native complete-data continuity

The canonical input is reviewer115's complete native-original.atlas, retained byte-for-byte at {ev('native-original.atlas')}. It contains two sessions, two exercises, four blocks, ten sets, one plan and one plan version: **20 records**. The exact multilingual notes remain **1,923 and 1,152 characters**.

| Native stage | Owner |
|---|---|
| Reviewer115 original | {code('770be7a1-58e8-448f-8765-b44c52020c7a')} |
| Atlas120 main native import/export | {code('44898805-ff97-43cd-90a5-748947e1739e')} |
| Independent fresh runtime/profile native import/re-export | {code('e777b050-f492-496b-8614-84f173710520')} |

The original → main, main → fresh and original → fresh comparisons recursively cover **every complete record and envelope field**. IDs in stream order, nested relationships, positions, full authored strings and **all 60 record timestamp fields** match. The record differences are exactly the 20 top-level userId remaps in each comparison; the stream owner makes the same remap.

Envelope difference counts are **7, 6 and 7**, respectively. Every exact field/value is enumerated in [native-differences.md](native-differences.md) and the underlying complete JSON arrays: {ev('native-original-to-main.json')}, {ev('native-main-to-fresh.json')}, {ev('native-original-to-fresh.json')}.

Fresh native UI readback separately opened both entire notes and read all ten weight/repetition/RPE triples: {ev('native-fresh-ui-full-content.json')}. Each import completed at the visible native message “已還原 20 筆紀錄。”; each primary native export was downloaded after its visible completed state.

### Real edit, undo, redo, save and reload

At character 738 of the 1,923-character Session A note, native keyboard input inserted **{note['insert']}**. Undo restored the entire original; Redo restored the entire edited value. Native Save, reopening and page reload retained the complete edited string. A second native middle deletion and Save/Reload restored the exact complete original.

At 390×480 true 2×, the 32px textarea reached its final character and the enabled 28px Save button ended at y=465px; its center hit the button. Evidence: {ev('notes-keyboard-edit.json')}, {ev('note-end-save-390x480-2x.png')}.

The native RPE keyboard check left an actual pending same-value edit. The completed session still displayed “已記錄”; the later native Save removed that pending action, and reload retained the original values. Evidence: {ev('ongoing-edit-completed-save.json')}.

A subsequent native backup enumerates exactly four intended record metadata changes after those saves:

| Field | Before | After |
|---|---|---|
{post_rows}

All record content, IDs, order and relationships are otherwise unchanged. The subsequent backup uses the product's existing incremental envelope, including its parent; its eight envelope differences are listed in the complete difference report. The pristine primary full-export/fresh-import chain above preserves all 60 original timestamps.

### Whole-browser and runtime closure, then offline first navigation

Both main/fresh browsers closed. Both runtimes exited 0; ports 24232 and 24233 were closed. A new browser launched with offline mode configured before its initial about:blank page navigated. Its first session navigation was offline, service-worker-controlled, and both ports remained closed. Native UI then read both complete notes and all ten triples again, exactly.

Evidence: {ev('whole-browser-runtime-offline-restart.json')}, {ev('whole-restart-offline-full-content.json')}, {ev('whole-restart-offline-first-navigation.png')}.

## Bounded selector-scope follow-up

The initial new row selector excluded seconds/meters, while several later child rules lacked the same exclusion. The source explicitly preserves historical metrics after a mode change, so the combination is reachable.

Through the native picker, the isolated follow-up runtime replaced a recorded row with a custom weighted-time exercise, accepted the native context-change confirmation, retained the historical repetitions, entered 30 seconds, and saved. Its native backup contains 21 records and was imported into a new owned runtime/profile. This separate fixture is {ev('followup-native-mixed-fixture.atlas')}.

All newly added row, child, input-minimum and label rules now use the identical weight-plus-reps **and no seconds/meters** predicate. The original weight/reps row retains its three aligned values. The mixed row uses the existing flex layout and exposes all four real value controls. All value controls fit horizontally at 320×568 true 2×. Native pointer/Tab navigation reached weight, time, repetitions and RPE; Save/Reload retained **35 / 30 / 12 / 7** exactly.

The initial paired profiles had 273px and 288px content columns. Their complete raw measurements are retained; exact full-width equivalence is not claimed. The regular row's values, font sizes, numeric line heights, relative value bottoms and alignment match. A later supplementary animation wait was cancelled after the keyboard/save/reload result had already been saved. The same managed driver continued.

Evidence: [followup-results.json](followup-results.json), {ev('followup-after-targeted-layout.json')}, {ev('followup-after-mixed-weight-time-reps-320x568-2x.png')}, {ev('followup-native-keyboard-save-reload.json')}.

The full primary matrix and continuity are the initial freeze's results; the final CSS-only scope correction received the targeted follow-up above. Their original data and original conclusions remain intact.

## Validation and closure

- Initial final candidate: typecheck exit 0 (26.536s), build exit 0 (9.767s).
- Follow-up candidate: typecheck exit 0 (20.829s), build exit 0 (8.006s).
- Productive project gate: python3 scripts/check.py, exit 0; final document pass recorded separately.
- Direct byte equality for all four actual source files passed at the final freeze, before root integration.
- Owned main, fresh and follow-up runtime/browser profiles were removed after completion. Ports 24232/24233 are closed; root df-h reports **76%**, below 80%.
- The source snapshots and frozen builds share the existing heavy media/dependencies; no full-repository/media/dependency copy was made.

The original reviewer115 failures remain untouched. Atlas120 also preserves its setup/locator/input-limit errors, initial missing-docs build failure, first candidate's title and positioning failures, premature download of an old completed backup row, and follow-up diagnostic/animation errors. The premature export was corrected by waiting for the same already-created native job, with no repeated export creation. [failure-index.json](failure-index.json) and raw artifacts retain these observations.

The final neutral launcher is [start-thin-runtime.py](start-thin-runtime.py). [replay-candidate.py](replay-candidate.py) assembles the executed native helper sequence into a fresh-workspace replay; its syntax is checked. [INTEGRATION.md](INTEGRATION.md) gives the exact four-file handoff and invocation.
"""
(D/'report.md').write_text(report)
F=chr(96)*3
integration=f"""# Atlas120 integration handoff

## Exact source set

Use [source-manifest.json](source-manifest.json) and [source.patch](source.patch). The four destination paths are:

1. apps/web/src/pages/Training.tsx
2. apps/web/src/pages/Training.css
3. apps/web/src/components/SetLogger.tsx
4. apps/web/src/components/SetLogger.css

Each final source is under {E/'source'} at the same relative path. Each retained actual-source preimage is under {E/'preimages'}. Direct byte equality against the actual source passed at final freeze.

The final compiled frontend is {W/'dist-frozen'}.
The initial frozen frontend is {W/'dist-frozen-initial'}.
Root owns applying these four files, archival, integration, build/deployment and the next independent review.

## Neutral next-review runtime

The copied neutral launcher is unchanged from reviewer115. It reads the backend source and frontend/media, and creates its own empty DB/auth files in the requested new owned workspace. It contains no builder evaluation.

{F}bash
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-evolution-120/start-thin-runtime.py \\
  --workspace .artifacts/NEW_REVIEW/runtime-main \\
  --dist /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-120/dist-frozen \\
  --source /home/nvidia/ping/training-atlas \\
  --port 24232
{F}

Authentication remains in that workspace's private local-development-access.json. Use the native sign-in and native .atlas import. The canonical original fixture is evidence/v08/atlas-cold-115/native-original.atlas.

## Replay

Run this as the single managed Python driver, with runtime/browser children beneath it. Use a new empty owned workspace:

{F}bash
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/atlas-evolution-120/replay-candidate.py \\
  --workspace .artifacts/atlas-evolution-120/replay-new \\
  --dist /home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-120/dist-frozen
{F}

The replay uses dedicated ports 24233 and 24232. It writes outputs into the new workspace, uses native UI import/authoring/export, compares complete payloads, performs the note keyboard journey, and closes both runtimes/browsers before a new offline browser navigates. It reuses the exact executed measurement, note, payload-comparison, full-UI-readback and offline helpers.

The original prepare/refine/build/freeze scripts retain the actual implementation history. Frozen evidence is the handoff; the standalone replay writes new evidence elsewhere.

## Follow-up reproduction

For the reachable mixed case, import the native followup-native-mixed-fixture.atlas (21 records) through the native restore UI in a separate empty owned account. Open Session A. The first block is the original weight/reps squat; the second is Atlas120 mixed hold, configured weighted_time and retaining its previous reps. At 320×568 non-root 2×, use followup-measure.py to capture these two rows. Native Tab order is weight → time → repetitions → RPE. The tested first mixed row values are 35 / 30 / 12 / 7.

The initial and final scope patch is [followup-scope.patch](followup-scope.patch), with retained before/after native screenshots and [followup-results.json](followup-results.json).

## Validation artifacts

- report.md and results.json: conclusions and evidence links.
- benchmarks.json: full matched primary matrix; original matrix source identified explicitly.
- native-differences.md: every record, stream-header and envelope difference.
- candidate-checks.json / followup-candidate-checks.json in evidence: passing build/typecheck.
- cleanup.json in evidence: browser/process/port closure and actual df-h usage.
- initial-freeze directories: original frozen source, manifest and results.
"""
(D/'INTEGRATION.md').write_text(integration)
syntax=[]
for path in sorted(D.glob('*.py')):
 compile(path.read_text(),str(path),'exec',flags=__import__('ast').PyCF_ALLOW_TOP_LEVEL_AWAIT)
 syntax.append(path.name)
(E/'replay-syntax-check.json').write_text(json.dumps({'method':'Python compile only; no UI or runtime effects repeated.','files':syntax,'passed':True},indent=2))
with (E/'project-check-final.log').open('w') as log:
 child=subprocess.Popen(['python3','scripts/check.py'],cwd=P,stdout=log,stderr=subprocess.STDOUT)
 code_result=child.wait()
(E/'project-check-final.json').write_text(json.dumps({'command':'python3 scripts/check.py','exit_code':code_result},indent=2))
assert code_result==0
print('REPORTS WRITTEN', [p.name for p in [D/'report.md',D/'results.json',D/'INTEGRATION.md',D/'native-differences.md']])
print('SYNTAX',len(syntax),'PROJECT CHECK',code_result)
