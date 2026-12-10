# Skill refinement 445 — replacement manifest

Seven Markdown replacements against `docs/reviews/v08/skill-refinement-429/candidate`. The main route remains **99 lines**. Apply these files over a fresh copy of that base; retain all other files unchanged.

- Task: `0f23165263e249ba8ad9a608d269c6c0`.
- Review scope: `docs/reviews/v08/skill-refinement-445/`.
- Evidence scope: `evidence/v08/skill-refinement-445/`.
- Root execution/cache scope: `.artifacts/skill-refinement-445/`.
- Actual work here: source reads, official-source opens, new-file writes and readback. No process or browser runtime was started.

## Replacements

| Relative path under `replacements/` | Purpose |
|---|---|
| `SKILL.md` | Make A, B or neither explicit; judge the requested quality before relative preference. Route changed web work to task accessibility and viewport passes. |
| `references/platforms.md` | Use current Modern Web Guidance in the project tool cache; connect capability, source, support policy, implementation and observed result. |
| `references/source-auditing.md` | Retrieve only the needed current Jakub review method and license into the project cache; keep a compact cause/replay result. |
| `references/accessibility.md` | Expose actual states before axe; operate keyboard and affected assistive-technology flows, then replay the original failure. |
| `references/measure.md` | Inspect relevant breakpoint bands, fresh route loads and active resize transitions; reuse existing audit and geometry tools. |
| `references/frontend-engineering.md` | One clause for stable role + record identity when different sibling roles share one record. |
| `references/interaction.md` | Tighten the existing native ownership paragraph for raw focused text and adjacent glyph stability. |

No scripts, catalogs, dependencies, checksums or public Skill files were added or changed. Native Enter and other ongoing product repairs have no completion claim here. The original439 verdict remains product8.04, Skill8.77, primary yes, sole no.

## Root execution plan

Run from the Productive UI project root with the existing authorized task. First assemble a disposable complete candidate:

~~~sh
R=docs/reviews/v08/skill-refinement-445
E=evidence/v08/skill-refinement-445
A=.artifacts/skill-refinement-445
mkdir -p "$E" "$A/candidate"
cp -a docs/reviews/v08/skill-refinement-429/candidate/. "$A/candidate/"
python3 "$R/replacements/restore-replacements.py" "$A/candidate"
~~~

Exercise the current platform route with Node22+; reuse an already acquired copy when it has the required current contract:

~~~sh
npm install --prefix "$A/tools/modern-web-guidance" --no-package-lock --ignore-scripts --no-audit --no-fund modern-web-guidance@latest
web_guidance="$A/tools/modern-web-guidance/node_modules/modern-web-guidance/skills/modern-web-guidance/modern-web.mjs"
node "$web_guidance" search "dismiss modal dialog" > "$E/platform-search.txt"
~~~

Read the returned descriptions, then invoke `node "$web_guidance" retrieve "RETURNED_MATCHING_ID"` with the actual matching ID and retain its complete output. Read any file named by the output. Read the installed package's `package.json` for its version and license; the official package inspected on2026-12-10 was1.0.4, Apache-2.0, Node22+. Finish one task-local source/support/implementation decision. A broad legacy scan is outside this targeted recipe.

Exercise retrieval for each selected review method; these commands fetch references into this task's cache:

~~~sh
for review_route in better-accessibility viewport-audit; do
  review_dir="$A/tools/ui-review/$review_route"
  mkdir -p "$review_dir"
  curl --fail --location "https://raw.githubusercontent.com/jakubkrehel/skills/main/skills/$review_route/SKILL.md" --output "$review_dir/SKILL.md"
done
curl --fail --location https://raw.githubusercontent.com/jakubkrehel/skills/main/LICENSE --output "$A/tools/ui-review/LICENSE"
~~~

Read the method and only its relevant linked browser/component file. Retain its source URL and retrieval date. Keep the user's authorized task scope and existing evidence directory.

For the live product, set `preview_url`, `ready_selector` and `root_selector` from its actual running route; run from the application project that owns Playwright and axe:

~~~sh
node "$PWD/$A/candidate/scripts/audit-page.mjs" "$preview_url" --viewport 390x480 --axe --ready "$ready_selector" --root "$root_selector" --out "$PWD/$E/audit-390x480.json"
~~~

Repeat at the changed boundary widths and a successful desktop state. Use the existing browser context for pending, authenticated and opened states: expose them through visible controls, call `page.evaluate(auditInterface, options)` and `new AxeBuilder({page}).analyze()`, keep the original results and viewport screenshot, then perform the completion action. Follow the two references' keyboard, screen-reader, fresh-load and active-resize passes on the actual changed task. Retain unexecuted flows as explicit next checks.

Use the project's ordinary package validation after assembling the full candidate and `python3 scripts/check.py` at final integration. No JavaScript source changed here. Freeze a new complete package only after root's actual execution, then obtain the planned independent review from that exact package.

## Sources and current verification

`evidence/v08/skill-refinement-445/source-review.json` records the inspected official sources and actual read-only observations. Source routes: [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance), [better-accessibility](https://github.com/jakubkrehel/skills/blob/main/skills/better-accessibility/SKILL.md), [viewport-audit](https://github.com/jakubkrehel/skills/blob/main/skills/viewport-audit/SKILL.md), [Playwright](https://playwright.dev/docs/accessibility-testing) and [React keys](https://react.dev/learn/rendering-lists#rules-of-keys).

Checked here: all seven replacement files read against frozen429; main99 lines; relative file targets exist in the60-file base; no executable changes. Still unexecuted: new acquisition commands, the live rendered passes, complete-package validation and independent judgment. Their execution belongs to root's active product work.

## Publication archive locations — 456

The complete original [manifest text](MANIFEST.md.txt) and each original replacement are retained verbatim. Replacement .md paths now locate the complete .md.txt inputs; the reconstruction command above reads those original values. [Replacement instructions](replacements/README.md). The 60-file candidate evaluated by source review 450 remains unchanged.
