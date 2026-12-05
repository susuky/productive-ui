# Kanso native30: ARIA source correction

## Result

The candidate changes two source files: `src/App.tsx` and `src/components/WorkspaceNavigation.tsx`. TypeScript completed with exit code 0. Browser axe and interaction results belong to the parent native30 integration run.

The baseline is the copy of `.artifacts/daily-visual-26/kanso/source-candidate` supplied to `.artifacts/kanso-native-30/source`. The frozen original axe observations remain at `evidence/v08/daily-visual-26/open-desktop-axe-findings.json`; this packet includes an unchanged copy of its four Kanso findings.

## Concrete corrections

| Original finding | Source cause | Candidate correction |
|---|---|---|
| Critical aria-required-children on .tree-window | Virtualized section headings and their creation/toggle buttons shared the tree container with treeitems. | The scroll window is a named group. Each existing section heading precedes a named tree containing its actual rows. Utility buttons remain outside tree ownership. |
| Serious label-content-name-mismatch on .brand-home | Visible kanso was replaced by the accessible name 探索工作區. | Accessible name is kanso 探索工作區. |
| Serious label-content-name-mismatch on .nav-capture | Visible 速記 was replaced by 快速記錄. | Remove the overriding aria-label; native button text supplies 速記. The existing tooltip remains 快速記錄. |
| Serious label-content-name-mismatch on Course Hub | Visible 教材 was replaced by Course Hub. | Accessible name is 教材 Course Hub. |

The tree model already has section boundaries. The change records those boundaries and groups rendered rows under the relevant section. It retains all original model ordering, row keys, data IDs, aria-level, aria-posinset, aria-setsize, expanded state, active-page indication, row coordinates, virtualization window, row element references, and existing keyboard/drag handlers. The outer content height and absolute offsets remain unchanged. No CSS, homepage layout, CanvasEditor, or history source is edited by this subtask.

## Source basis

W3C's [Tree View Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) describes named tree ownership, treeitems, expanded state and declared set metadata for virtualized content. Its keyboard actions inform the operation checklist below. The source was read on 2026-12-05.

W3C's [Label in Name guidance](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) explains that the accessible name includes visible control text, preferably at the beginning. These fixes use the existing visible strings. The source was read on 2026-12-05.

## Actual checks completed by the ARIA subtask

- Inspected the full original four findings and their original HTML.
- Read the actual section model, virtualized rendering, focus/reveal functions, navigation handler, expansion and row action markup.
- Checked stylesheet selectors affected by the new wrappers. Absolute rows and section headings remain positioned by the existing .tree-window-content containing block; no direct-child selector depended on the removed single tree container.
- Executed node node_modules/typescript/bin/tsc --noEmit in the candidate source. Exit code 0, no stdout/stderr. Exact command/result: aria-typescript-check.json.
- Did not launch a browser or fixture; the parent agent owns actual candidate browser acceptance.

## Integrated browser operation packet

Use the current native30 candidate and the same synthetic workspace for desktop and phone. Record the actual active element, row key, row level/expanded state, current page and screenshots after actions.

1. On desktop, read the accessible names of .brand-home, .nav-capture and the 教材 button. Activate each with keyboard Enter or Space, return to the workspace, and confirm the intended homepage/capture/course view appears. Cancel capture when only testing the entry.
2. Choose an existing notebook with a child. Focus its .notebook-name through normal keyboard navigation. Press ArrowLeft to collapse if expanded. Press ArrowRight to expand; focus stays on the parent. Press ArrowRight again to reach the first child. Press ArrowLeft on that child to return to its parent. Record aria-expanded and the focused data-tree-id at each step.
3. Exercise ArrowDown/ArrowUp between actual rendered entries and Home/End across the existing navigation model. Existing focusRow/reveal must bring offscreen entries into the viewport. Press Enter on a page and confirm its content and aria-current update.
4. Tab to the existing 新增筆記本 and 新增捷徑 section tools. Open each and cancel using its visible controls; confirm both remain exposed, reachable and in their original location. If shortcuts exist, confirm their activation and context menu still work.
5. On phone, open navigation, repeat a notebook expand/collapse and page activation, reopen navigation and confirm focus/selected page state and utility reachability. Use the same actual controls.
6. Run axe at 1440×900 and 390×844 in normal text and exact 2× text, using the existing all-HTMLElement enlargement helper. Open phone navigation for the navigation audit. Record original/requested/actual typography and a post-rerender observation after opening a notebook or destination.
7. Preserve full axe results, screenshots and any failed attempts. Verify the original four findings disappear. Keep any newly observed finding as a separate actual observation.

## Artifacts and scope

- aria-fix.patch: exact two-file unified patch.
- aria-source-before/ and aria-source-after/: complete source snapshots.
- aria-original-findings.json: original four findings copied unchanged.
- aria-typescript-check.json: actual compiler execution.
- aria-public-manifest.json: exact public file list for this subtask.

Actual /home/nvidia/ping/kanso was not modified; no stage/commit was performed. KnowledgeDesk.tsx and knowledge-desk.css were not modified. All subtask commands completed and no owned fixture/browser remains.
