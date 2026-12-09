# Reproduce the sealed 353 examples

All paths below are under /home/nvidia/ping/productive-ui unless absolute. The original 352 package and the 353 first results stay unchanged. Commands are reference instructions for a later owned run; the 353 browser, HTTP server and Xvfb have already been closed.

## Soundings source and runtime

Capture-time source, including all fourteen source/material/input files:

```text
/home/nvidia/ping/productive-ui/.artifacts/kanso-cold-353/phase2/harbour-original/
```

Later narrow visual/field-sizing source:

```text
/home/nvidia/ping/productive-ui/.artifacts/kanso-cold-353/phase2/harbour/
```

The local static server needs no build or package installation. The original invocation is:

```sh
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node /home/nvidia/ping/productive-ui/.artifacts/kanso-cold-353/phase2/server.mjs /home/nvidia/ping/productive-ui/.artifacts/kanso-cold-353/phase2/harbour-original
```

It listens on 127.0.0.1:26846. Open http://127.0.0.1:26846/ in a fresh profile for composition A; use ?composition=ledger for B. Both use the full input.json. Browser used in the recorded work: /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome, headed on own Xvfb :353. Desktop 1440×1000; phones 390×844 and 320×760. See the source/results controller logs for exact Playwright calls and native zoom X11 commands.

The app's own persistence key is soundings-harbour-353. Its ordinary UI exports the complete saved records, drafts and history through Export day. The JSON export is retained as business data; the app has no added import UI. Replay a fresh initial run through its visible reading/editing controls.

## Meaningful edits used

For 06:10, append this exact full paragraph to the complete original note, preserving the initial newline of this addition:

```text

Handover correction: use the north landing; the brass marker remains in place.
交班補記：下午仍從北側平台複讀。
```

Use the native field's Undo and Redo, Save, another observation, return, reload and Export day. Full original history and untouched records are compared in journey-checks.json.

For 12:35, append:

```text

Pending follow-up: ask Ellis to confirm the cleared wake before next tide.
待續：交班時確認船浪已平復。
```

Leave it pending, switch observations, return and reload. The capture was taken with the native editor focused, selectionStart=83, selectionEnd=126, scrollTop=53 and window scroll 0,0, at 1440×1000, DPR 1.

The final 18:55 pending addition is:

```text

Next shift: inspect the staff cover and leave the brass marker on the north rail.
下一班：檢查尺套，保留北側欄杆的黃銅標記。
```

The exact full current data is final-full-day-with-pending.json. Earlier complete checkpoints are harbour-day-after-correction.json and before-apple-review-full-day.json. Complete paragraphs and whitespace are present in the JSON files.

## Capture invocation and original result

Original helper:

```text
docs/reviews/v08/skill-evolution-352/after/scripts/capture-design.mjs
```

Unchanged execution copy:

```text
.artifacts/kanso-cold-353/phase2/candidate-skill/scripts/capture-design.mjs
```

Exact invocation used the current operated Playwright page:

```js
await captureDesign(page, {
  out: "/home/nvidia/ping/productive-ui/.artifacts/kanso-cold-353/phase2/portable-note",
  title: "Inner harbour — high-water field note",
  notes: "The complete pending bilingual field note, non-empty selection and native editor scroll belong to observation obs-1235. Local source; no provider operations."
});
```

The existing directory contains the original screen.html, screen.png, DESIGN.md and capture.json. Keep it unchanged for later comparisons. The original result is partial, with the exact two geometry differences preserved in capture-invocation-result.json. Full content/focus/selection/scroll matched.

The recorded cold recipient run closed the complete own browser process and all own servers, checked PIDs/ports, started a fresh profile, set offline on about:blank before its first navigation, then opened the original screen.html via file URL. portable-cold-observed.json records the full native value and matching focus/selection/scroll.

## Apple ordinary query

Run from the project root with the unchanged copy:

```sh
python3 .artifacts/kanso-cold-353/phase2/candidate-skill/scripts/apple-guidance.py multiline text editing --platform macos --framework appkit --limit 2 --read --article --cache-dir .artifacts/kanso-cold-353/phase2/apple-official-cache --format json
```

Original output: evidence/v08/kanso-cold-353/phase2/apple-guidance-actual-output.txt. First results are context-menus and photo-editing. The explicit text-views follow-up is separately preserved.

For the saved Redo observation: select the saved 06:10 correction, activate Undo correction, verify the full original, press Ctrl+Shift+Z with focus on Edit note. The complete correction does not return and no Redo control exists. Restore the authored correction through Edit note and Save. See APPLE-NARROW-REVIEW.md and apple-review-operated.json.

## Other narrow commands

Modern Web Guidance used the copied installed CLI 1.0.3:

```sh
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node .artifacts/kanso-cold-353/phase2/modern-installed-copy/skills/modern-web-guidance/modern-web.mjs search "autosize multiline textarea"
```

The retrieved guide and actual search output are modern-retrieved-guide.txt and modern-search.json. The official downloaded source package is separately recorded as 1.0.4.

UI Pro Max:

```sh
python3 .artifacts/kanso-cold-353/phase2/official/nextlevelbuilder--ui-ux-pro-max-skill/source/src/ui-ux-pro-max/scripts/search.py "multiline keyboard focus" --stack winui
python3 .artifacts/kanso-cold-353/phase2/official/nextlevelbuilder--ui-ux-pro-max-skill/source/src/ui-ux-pro-max/scripts/search.py "focus not obscured" --domain ux
```

Diagram Design used its official scripts under official/cathrynlavery--diagram-design/source/skills/diagram-design/scripts/:

```sh
python3 .artifacts/kanso-cold-353/phase2/official/cathrynlavery--diagram-design/source/skills/diagram-design/scripts/export_svg.py .artifacts/kanso-cold-353/phase2/handover.html .artifacts/kanso-cold-353/phase2/handover.svg --system-fonts
python3 .artifacts/kanso-cold-353/phase2/official/cathrynlavery--diagram-design/source/skills/diagram-design/scripts/verify_geometry.py .artifacts/kanso-cold-353/phase2/handover.html
```

The source HTML, original SVG and results are retained. The main Skill's separate prepare command acquired its own candidate-diagram-route directory; candidate-on-demand-routes.json and diagram-workspace-actual-output.txt preserve that successful route.

## Runtime logs and cleanup

One reusable worker performed the evaluation: docs/reviews/v08/kanso-cold-353/worker.mjs. Exact request and result JSONL files are evidence/v08/kanso-cold-353/controller-requests.jsonl and controller-results.jsonl. Every original failure and later qualified observation is present.

phase2-cleanup-proof.json proves the recorded own process tree exited, all assigned ports 26840–26859 were closed, and X353's socket was absent. The final worker completion record is controller-completion.json.

The sealed phase 1 complete export B remains .artifacts/kanso-cold-353/export-B-after-real-work.zip; its final native readback is restored-B-readback.zip. Complete source344 remains .artifacts/actual-refinement-344/frozen/kanso344-source-dist-tools-config.tar.gz. Those inputs belong to the separate unchanged Kanso evaluation.
