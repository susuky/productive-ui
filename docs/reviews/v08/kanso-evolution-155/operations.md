# Operations and cleanup

## Scope

This builder wrote only the evolution155 documentation, evidence, and artifact directories. The actual app, actual git index/history, backend source, environment/configuration, and shared services were left to root. The original86/rubric/failure material and sealed cold150 review were read without modification.

The candidate is a thin overlay. Changed source targets were copied before editing; unchanged source and dependencies are shared. Owned runtimes used the existing cold135 launcher with isolated data directories and seed:false. Only ports 24310–24313 were allocated. Root filesystem use was checked before build/profile creation and remained 76%.

## Durable execution

The WebCodex task is `de64ce863319416fa46ef308a04bf95f`. One durable browser driver (`826df2f046484987820942e1aefb73f7`, PID 2342025) handled the native browser work. Connector pauses were resolved by observing the existing job/process. The final driver exited 0 and its complete 149,391-byte PTY output is preserved in `driver-console.txt`. `driver-operations.jsonl` retains the submitted operations and errors.

The initial baseline navigation raced the launcher readiness message and received connection refused. The same launched runtime was observed, then navigation proceeded after KANSO_READY. The first TypeScript attempt lacked the server symlink in the thin overlay; the missing existing dependency was linked and later exact builds passed. Original errors remain in the evidence.

The initial console archive attempt exceeded a connector argument-length limit and was rejected before execution. The same completed driver output was then saved using smaller exact argv chunks. This did not launch another browser or runtime.

## Final2 sequence

1. Start a fresh final-candidate runtime on 24312 and a fresh final-candidate profile. Import the original cold150 ZIP through Settings → Import files.
2. Verify first-open layout and selected notebook/ancestor visibility, then capture the fully populated normal/2× matrix.
3. Exercise compact search with maintenance and keyboard ArrowDown/Enter.
4. Native whole-workspace export; meaningful middle edit, Undo, Redo, Save, Reload; native export.
5. New final-online-restore runtime/profile on 24310; native import and native export. Complete comparisons.
6. On the source profile, expand the native list, reload, and verify the explicit choice persists. Complete its 18-note offline download.
7. Close all browser contexts and both owned runtimes. Record all four owned ports closed.
8. Launch the retained candidate profile offline at about:blank before any app navigation. Read all 18 notes/97 blocks, edit/save/reload, export, render both images, and open narrow 2× navigation.
9. Close the offline profile without reconnecting it. Start a new final-offline-restore runtime/profile on 24310. Import the actual offline export, verify the complete edited text and media, and export again.
10. Close the final browser/runtime. Complete all direct comparisons, close the driver, and archive its complete output.

## Cleanup

`cleanup.json` records each deleted path, file count, logical byte total, before/after df output, process checks, and port checks. Fourteen completed owned runtime/profile directories were removed, totaling 248,344,334 logical bytes. No symlink target was followed for deletion.

All native source/export ZIPs, all screenshots, all raw JSON/diffs, all full source images, scripts, and built dists are retained. The candidate overlay and A/final2 builds remain available for root. All four owned ports refuse connections and no owned browser/runtime processes remain. Shared port19544 and other agents' work were untouched.
