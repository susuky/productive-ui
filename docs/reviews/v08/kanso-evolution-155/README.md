# Kanso refinement155 — builder handoff

## Result

Composition B is ready for root integration. Root directly viewed the live A/B desktop and true 2× frames and selected one navigation column with a centered manuscript. The frozen, fully exercised candidate is `.artifacts/kanso-evolution-155/dist-final2`. TypeScript and Vite both completed with exit 0 on these exact source postimages.

The actual app was not edited by this builder. Seven complete preimages, seven complete postimages, and a 208-line unified patch are under `evidence/v08/kanso-evolution-155/source-freeze/`. The source manifest is also copied to this directory. Root owns actual integration, deployment, and publication.

## Composition and behavior

The manuscript keeps its complete stored title and existing green/cream typography. Repeated navigation uses compact representations: the fixed notebook location occupies one line, tree/list titles use two lines, and existing location/detail interactions expose full original names and hierarchy. The location control retains its complete accessible name and title. Main document text and title remain untouched by presentation changes.

The default opens one navigation rail and the manuscript only when no explicit list preference exists. The existing list toggle remains available, and both modern saved layout values and legacy true/false choices stay authoritative. An initial navigation path that previously overrode an explicit expanded list preference is corrected.

Opening a note selects its existing notebook, opens any collapsed ancestors through the existing tree disclosure state, and reveals that row with nearest rail scrolling after virtual row measurement. The reveal completes once per selection. Later editing and deliberate rail scrolling preserve their positions. In a fresh profile importing the original workload, the selected notebook is at y=534–589 inside the y=151–901 rail, with scrollTop 0.

Scheduling uses its existing native dialog through an icon in the existing content toolbar. It no longer consumes an independent row between the title and body. The control retains its full accessible label and unfinished-task count.

Search keeps full stored titles and native keyboard selection. Its title/excerpt/notebook composition permits two complete selectable matches and the third title at 390×480 with true 2× text. Existing advanced search and archive inclusion are available from the filter control in the query row. Root directly viewed and approved the compact search frame.

## Source changes

| File | Change |
| --- | --- |
| `src/App.tsx` | Respect explicit saved list choice on initial navigation; use the active note's notebook for tree selection. |
| `src/lib/useWorkspaceLayout.ts` | Default the parallel list to collapsed only when no explicit preference is stored. |
| `src/components/WorkspaceNavigation.tsx` | Open ancestor disclosures and reveal the selected notebook once after virtual row measurement. |
| `src/components/NoteTabs.tsx` | Compact location trigger with disclosure chevron; complete location identity remains accessible. |
| `src/components/NoteTasks.tsx` | Place the existing scheduling control in the existing toolbar action area. |
| `src/components/CommandPalette.tsx` | Compact search options and results while retaining full accessible names and keyboard behavior. |
| `src/writing-desk.css` | Compact navigation/search layout, toolbar scheduling, and manuscript spacing. |

The thin overlay shares dependencies and unchanged source files. Modified targets were independently copied before editing. No full repository or node_modules copy was made.

## Matched full-workload evidence

The source is the original native export from cold150: 18 notes, 10 notebooks including Inbox, three hierarchy levels, 23 existing versions, and two PNGs of 8,433 and 7,664 bytes. The main note is `3d5e63dd-45b2-45f7-b556-aa7965032e59`; the search query is `maintenance`.

All eight final normal/2× frames at 1440×960, 390×844, 320×568, and 390×480 were directly viewed. Their geometry and font measurements are stored alongside them.

| Measurement | Exact baseline | Final2 |
| --- | ---: | ---: |
| 320×568, true 2×, fixed toolbar height | 285.375px | 53px |
| 320×568, true 2×, reading viewport height | 211.625px | 444px |
| 320×568, true 2×, complete manuscript title height | 408.59375px | 408.59375px |
| Final document horizontal overflow, all eight frames | — | 0px |
| Desktop manuscript width | — | 732px |

The regained 232.375px comes from fixed chrome. The long manuscript title remains complete and scrolls naturally.

Final 2× audits have zero font mismatches and zero uncovered rendered elements: desktop 376, each phone 211, search 268, and mounted mobile navigation 352. All numeric computed line heights match the requested doubled value. Desktop Chrome's native select reports computed line-height as `normal`; the raw record retains that result, its 13→26px font, requested 31.2px line height, and 46px rendered control height. The complete method and individual exceptions are in `verification.md`.

## Exact final native lifecycle

The final2 build was exercised from a new empty runtime and profile, using native import/export controls throughout.

1. Import the original cold150 ZIP, then export the whole workspace.
2. Replace a meaningful middle sentence with native keyboard input; verify exact whole-editor Undo, Redo, Save, and Reload.
3. Import the resulting online export into a fresh runtime/profile and export it again.
4. Complete the native offline pack for all 18 notes.
5. Close the entire browser and every owned runtime; verify all four owned ports closed.
6. Reopen the retained profile at about:blank, set offline before its first app navigation, and read all 18 full titles and 97 blocks. All reads occurred offline with zero text differences.
7. Make a second meaningful native edit offline, Save, Reload, and export the actual offline state.
8. Open both original images offline, then import that offline ZIP into a new runtime/profile and export again.
9. Close all remaining owned browsers/runtimes and clean completed isolated profiles/data.

Every JSON field and array order was compared. Every ZIP member received a direct byte comparison. The complete raw manifests, member differences, Markdown differences, and media comparisons are preserved without normalization or exclusion.

Each fresh native import/export changes exactly four manifest fields: source origin, export time, and two generated attachment storage paths. The two Markdown image links follow those storage paths. All note IDs, content, notebook relationships/order, original timestamps, and original 23 versions remain intact. The deliberate online edit adds one native automatic version (24 total); the offline edit retains those 24. Both PNGs remain byte-identical at every comparison.

## Concurrent actual CSS: root integration action

During this work, actual `src/writing-desk.css` acquired a separate 237-byte mobile notebook rule. The exact observed actual file, original preimage, candidate postimage, and parallel diff are all retained. The other six actual targets still directly equaled their preimages at source freeze.

Root has already chosen to merge this concurrent change paragraph by paragraph and recheck the actual narrow header. The candidate's three-class selector sets `display:block; white-space:nowrap; overflow-wrap:normal`. The actual concurrent four-class selector sets `display:-webkit-box; -webkit-line-clamp:2; line-height:1.3`. The four-class display declaration wins regardless of order; the candidate's nowrap still applies because the concurrent rule does not set white-space. See the manifest for full selectors and declarations.

## Handoff files

- `manifest.json`: exact paths, source sizes, direct comparisons, build logs, and concurrent CSS cascade.
- `evidence-index.md`: final evidence, A/B evidence, and preserved superseded attempts.
- `verification.md`: native comparison and real text scaling methods.
- `operations.md`: completed lifecycle and cleanup record.
- `runtime-setup-neutral.md`: reproduce with the existing launcher and a native import.

All owned processes are closed. Ports 24310–24313 are released. Cleanup removed 14 completed owned runtime/profile directories (248,344,334 logical bytes); all native ZIPs, original evidence, source files, and built A/final2 artifacts remain. Root filesystem usage was 76% before and after cleanup.
