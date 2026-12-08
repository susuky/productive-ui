# Integration 231 — actual product delivery

Training Atlas and Kanso now serve the verified frontend builds described below. The source changes preserve concurrent work in each actual repository. Both backend services retained their running process and configuration.

## Delivered builds

| Product | Actual entry | Changed frontend files | Other captured source files retained |
|---|---|---:|---:|
| Training Atlas | `index-BgvJsR9x.js`, `index-BjjgTvsj.css` | 9 | 1,231 |
| Kanso | `index-LizwbGVh.js` | 5 | 422 |

The actual deployment scripts compare the complete current source bytes before changing owned files. Kanso's current served baseline was rebuilt from the actual current source, including its concurrent `workspaceNotes.ts` change; the rebuilt index, service worker and entry assets matched the served files exactly. The first Kanso deployment attempt stopped before any writes when an older baseline differed. The subsequent qualified deployment used the proven current baseline.

- [Atlas source patch](atlas-actual-source.patch)
- [Kanso source patch](kanso-actual-source.patch)
- [Atlas deployment record](../../../../../evidence/v08/release-checks/integration-231/atlas-deployment/deployment.json)
- [Atlas public static readback](../../../../../evidence/v08/release-checks/integration-231/atlas-deployment/public-static-readback.json)
- [Kanso deployment record](../../../../../evidence/v08/release-checks/integration-231/kanso-deployment/deployment.json)
- [Kanso current baseline](../../../../../evidence/v08/release-checks/integration-231/kanso-search/current-before-static.json)

## Training Atlas

The selected visual direction brings the current training action higher on the phone, reduces repeated card framing and gives exercise progress more space. A 320-pixel comparison moves the continuing action from approximately y=293 to y=203 and the exercise-progress section from y=633 to y=534. Native inputs and the existing routes remain available. Enlarged text reflows through the same controls.

The draft workflow retains the complete plan, including both exercises and advanced fields, through normal navigation, Undo/Redo, full Chrome and server closure, cold offline reopening, native export and empty-account restore. The first and next committed saves preserve all existing records and original attachments. English, Japanese and Chinese use complete count sentences; native invalid-file feedback follows the selected language. Singular set counts use the singular form.

| Verification | Result | Evidence |
|---|---:|---|
| Final complete native workflow | 34 checks passed | [Final report](../../../../../evidence/v08/release-checks/integration-231/atlas-native/candidate-final-2/report.json) |
| 320px, disclosure, two text-enlargement methods and native Chrome 200% | 5 cases passed | [Edge cases](../../../../../evidence/v08/atlas-visual-227/runs/edges-2/result.json) |
| Input corpus | 91 records, 3 original files | Native report above |
| Empty-account transfer | Pending and committed exports restored and re-exported | Native report above |
| Public delivery | Four GET responses, full built bytes equal | Public static readback above |

The initial public browser visit automatically posted to `/v1/auth/nonce`. Source inspection confirmed that the login endpoint deletes expired nonce rows and inserts a short-lived login nonce. This observed authentication-table write is retained in the deployment record. The subsequent public confirmation disabled JavaScript and read back the index, JavaScript, CSS and service worker using GET requests; it observed no non-read requests. There was no repeat deployment to change the earlier process exit result.

The initial native attempt, original public observer result and original receipt remain with the corrected final records.

## Kanso

Editable blank paragraphs retain their content and native block identity while using a tighter reading rhythm. Command-palette search resolves saved aliases online and from the downloaded offline workspace. Opening cached content no longer waits on an optional anchor lookup. A missing or stale anchor still opens the note itself.

A controlled secondary-service failure found an additional regression: successful body-search results were being erased when the alias lookup returned HTTP 503. The final source keeps the existing primary results and still exposes the error when there are no primary results. Both outcomes were exercised against the real private runtime.

| Verification | Current baseline | Final candidate |
|---|---:|---:|
| Layout, native data and alias search | 15 / 20; five expected failures reproduced | 20 / 20 |
| Complete native offline, block, capture, export and restore workflow | Preserved earlier baseline evidence | 34 / 34 |
| Secondary alias service HTTP 503 with two primary results | Results cleared | Both primary results retained |
| Secondary alias service HTTP 503 with no primary result | Error visible | Error remains visible |

- [Current baseline replay](../../../../../evidence/v08/kanso-search-layout-229/runs/before-4/result.json)
- [Final layout and alias replay](../../../../../evidence/v08/kanso-search-layout-229/runs/candidate-2/result.json)
- [Final complete native report](../../../../../evidence/v08/release-checks/integration-231/kanso-final-native/candidate-final-2/report.json)
- [Controlled failure before](../../../../../evidence/v08/release-checks/integration-231/kanso-alias-primary-3/result.json)
- [Controlled failure after](../../../../../evidence/v08/release-checks/integration-231/kanso-alias-primary-4/result.json)

The corpus includes 12 notes, 6 notebooks, 10 original files, 20 aliases and 18 historical versions, plus an unfinished capture. The native run checks full values and original bytes, complete Chrome/server closure, cold offline reopening, stale block links after a full rewrite, immediate reload after the save action, empty-workspace restore, and the next save. Original failed probes and their cleanup records remain retained.

## Independent assessment

The engineering counts above describe reproducible operations. Independent product assessment 236 uses its own rubric, chosen ordinary tasks and fresh context. Its protocol is sealed before reading product history. Historical reviews and their scores remain unchanged.
