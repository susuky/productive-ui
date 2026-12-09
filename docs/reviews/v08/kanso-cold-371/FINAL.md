# Kanso independent ordinary-use review 371

**8.59/10 (8.6 displayed). Daily adoption: yes. World-class finished product for a non-designer using the Skill: no.**

The product is a strong daily notebook. I completed the full work without changing product code, retained the original material, and recovered the two new work products through both empty restores. The main deductions are recurring losses of reading and editing space when the layout is narrow or magnified.

## Independent scores

The criteria were sealed at 08:34:21 UTC before seeing the UI. Empty first-view wow remains **7.8**; populated first-view wow remains **8.0**. Final scores were sealed at 09:30:00 UTC. No author report, another reviewer's score, or product source text was read during this review.

| Dimension | Weight | Score |
|---|---:|---:|
| Daily task completion | 25% | 8.8 |
| Continuity and trust | 20% | 9.2 |
| First-use comprehension | 15% | 8.2 |
| Sustained and mobile ergonomics | 15% | 7.6 |
| Visual quality | 15% | 8.4 |
| Recovery and portability | 10% | 9.2 |

The sealed world-class threshold required an overall score of at least 9, every dimension at least 8, preservation of complete values and media, and independent completion of the main tasks. The data and completion conditions passed. The overall and ergonomics conditions did not.

I would use this notebook daily for workshop coordination and reading groups. The long-form editor, search, native editing history, unfinished capture, offline work and clean restores supported actual planning work. Cream and green, serif headings and comfortable desktop line spacing make it inviting to return to. Small-screen toolbars and enlarged history views need further refinement.

## Concrete deductions

1. **Desktop history competes with editing width.** With the navigation, note list, editor and history panel visible at 1440px, the formatting bar exposes a conspicuous horizontal scrollbar. The user must manage panes or scroll the toolbar while comparing versions. See [010-earliest-history-comparison.png](../../../../evidence/v08/kanso-cold-371/screenshots/010-earliest-history-comparison.png).
2. **The normal 320px toolbar wastes a row.** The Insert label breaks into two vertical characters and a lone formatting control occupies the second row. This is repeated overhead above every paragraph, especially when the document already has a long title. See [033-phone320-normal.png](../../../../evidence/v08/kanso-cold-371/screenshots/033-phone320-normal.png).
3. **Magnified history leaves too little body visible.** At 320px with fixed-root 200% text, the history controls and long title leave approximately one line of body text visible. Scrolling still works, but comparison becomes laborious. See [036-fixed200-320-history-corrected.png](../../../../evidence/v08/kanso-cold-371/screenshots/036-fixed200-320-history-corrected.png).
4. First-use entry points are understandable, while the icon utilities and collapsed list states require exploration. The small-phone save state is less immediate than on desktop. These are modest comprehension and continuity deductions, alongside the stronger layout findings above.

The appearance at normal desktop size is more refined than these constrained states. [The second work product](../../../../evidence/v08/kanso-cold-371/screenshots/052c-task-two-attached-and-reloaded.png) shows the successful long-form layout.

## Completed ordinary work

All 24 original notes and all 83 earlier versions were opened and read through product UI controls. Full UI text is saved in `ui-readbacks/`, and the complete text comparison found no missing original text segments. All 18 original attachments were downloaded through their product links and compared directly with the original archive bytes. The unfinished quick capture was extended, closed, reloaded and retained with its original attachment.

The first new task, **十二月修繕｜報到至開工的接力單**, consolidated arrival, doorway trial, resident handoff, rain arrangements and follow-up into a usable volunteer plan. It includes a real six-row CSV, phone and native-zoom additions, and a useful offline contingency paragraph. Native Undo/Redo, reload, manual history snapshots, comparison and restoration all completed.

After the first empty restore, the second task, **十二月十九日閱讀小聚｜主持人的時間與接續卡**, consolidated four existing reading-group notes into a 90-minute hosting proposal with arrival, late-join handling, conditional purchasing, return of the room and individual follow-up. It contains five sections, 1,408 UI text characters including the attachment label, and a real 13-row CSV. Reload and download byte comparison passed.

Both tasks and the extended unfinished capture were read back after the second empty restore. Both new CSVs were downloaded again through the product and matched their source files exactly.

## Continuity and preservation

| Stage | Notes | Versions | Attachments | Notebooks | Links | Drafts |
|---|---:|---:|---:|---:|---:|---:|
| Full input | 24 | 83 | 18 | 6 | 3 | 1 |
| Real cold offline export | 25 | 91 | 19 | 6 | 3 | 1 |
| Resumed sync / first restore | 25 | 92 | 19 | 6 | 3 | 1 |
| Second task / second restore | 26 | 93 | 20 | 6 | 3 | 1 |

Each restore started with a fresh browser profile and fresh server data directory. Each empty account was exported before import: zero notes, versions, attachments, links and drafts, with the default Inbox notebook.

All original note objects, all original version objects, all six notebook objects and all three link objects remained exactly equal. All 24 original document binaries, 83 version binaries and the draft attachment remained byte-for-byte equal. Every original attachment retained its logical ID, metadata and exact bytes; import assigned a new storage path. The derived Markdown files were exactly equal after applying only those recorded storage-path substitutions. The original 45 aliases were retained; new note-title aliases brought the total to 49.

The full comparisons preserve the raw differences and the explicit attachment-ID path mapping:
- [native-roundtrip-values-and-bytes.json](../../../../evidence/v08/kanso-cold-371/native-roundtrip-values-and-bytes.json)
- [native-media-and-path-mapping.json](../../../../evidence/v08/kanso-cold-371/native-media-and-path-mapping.json)

## Cold offline operation and sizes

The product's own full-workspace download reported 25 notes and 48.9 MB downloaded. The entire owned browser and server were closed, recorded processes drained and owned ports closed. Chrome relaunched at about:blank with offline networking set before the first application navigation. The application loaded from its cache with the server absent.

A request to an uncached owned localhost URL failed with `net::ERR_INTERNET_DISCONNECTED`. Chrome's `navigator.onLine` returned true after application navigation despite blocked traffic; both observations are retained. Native editing, Undo, Redo, reload and complete native export succeeded in that same cold offline browser. After normal networking and the server resumed, the full edited text was unchanged.

The review operated 1440, 390 and 320px layouts, real touch and keyboard input, root-only 200% text, fixed-root 200% text, and actual native Chrome 200% zoom. The native zoom proof records a device pixel ratio of 2 and a 720px CSS viewport from a 1440px starting viewport. The full Xvfb desktop capture shows the browser's 200% badge. Measurements and screenshots are both included.

## Source and first failures

The reviewed route-a copy matches the fixed candidate by direct complete byte comparison: **566 source files plus one unchanged dependency symlink, and 822 build files**. The complete 237,893,480-byte supplied package matches its original copy. Product files were not changed. See [source-binding.json](../../../../evidence/v08/kanso-cold-371/source-binding.json).

All first failures remain in the action log, failure JSON files and screenshots. These include incorrect assumptions about settings remaining open after export, an empty history option, the file insertion dialog, mobile accessibility roles, a hidden phone status, a native file chooser holding keyboard focus, one script declaration and one rejected oversized tool input. The initial PTY shutdown interrupted tracing; later phases used an individually closed stdin controller. The replay index and tooling-failure records describe each correction.

Browser and server shutdown completed normally with server exit code 0, no remaining recorded child PIDs and all ports 27120–27139 closed. The controller is closed and its durable process result drained as the final task operation; its task/process IDs are in the replay guide.

## Deliverables

Start with [REVIEWER-START.md](REVIEWER-START.md) for the neutral candidate/input/output entry. [REPLAY.md](REPLAY.md) describes the complete sequence and raw failures. [REPLAY-INDEX.md](REPLAY-INDEX.md) maps every recorded action to its executable source and original result.

The complete portable archive is `.artifacts/kanso-cold-371/kanso371-independent-review.tar.gz`. Its embedded original package contains the full original source, builds, tools and material. The review evidence contains the complete final native workspace, all intermediate native exports, original UI downloads, screenshots, traces and action sources.
