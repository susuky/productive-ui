# Final publication execution

Run these commands from the productive-ui repository root through the existing owned controller. The release preparer owns no runtime.

## Selected inputs

Shipping is frozen **Skill 496: 68 files, 799,148 bytes**. Its executed source, shipping and normal project check receipts are in `evidence/v08/skill-replay-496/`. Current source review 498 assesses exact Skill 496 and chooses all four adoption decisions Yes after fully reading 44 of 68 files. Its initial sole/remove-nine No is retained. Review 491 remains an assessment of Skill 489. Reviews 482 and 483 retain their distinct judgments of Skill 486.

The product selection is read from `FINAL-PRODUCT-SELECTION.json`. Latest review 493 belongs to **Kanso 490 and Atlas 492**. Follow-up product sources retain their own author operation evidence and do not inherit those scores.

Completed metadata steps **58, 59 and 65** must be observed from their receipts. Do not run a completed mutation again. The existing 559-view gate remains retained.

## 1. Complete the prepared selection and render current content

After the final exact source/public manifests and primary frames are included in the selection:

```sh
node docs/reviews/v08/release-checks/current-refinements-456/49-integrate-selected-products.mjs
node docs/reviews/v08/release-checks/current-refinements-456/37-promote-selected-landing.mjs
node docs/reviews/v08/release-checks/current-refinements-456/52-update-selected-public-text.mjs
python3 docs/reviews/v08/release-checks/current-refinements-456/64-run-final-maintained-gates.py
```

The first three commands integrate exact pending views, retain all old views/publications, select the actual homepage images, render crawlable studies, and publish exact review associations in both READMEs, llms, the review register and Evidence page. Step 64 runs the existing static case renderer, syntax checks, the normal project check, and the complete 68-file shipping comparison. It starts and closes one owned HTTP server on 30120. No X display is created.

Read `64-final-maintained-gates.json` and its logs. Existing archived-snapshot broken-relative-link warnings remain visible in the normal check log. The selected live pages are inspected in the next step.

## 2. Operate only queued new views and the selected built pages

```sh
python3 docs/reviews/v08/release-checks/current-refinements-456/38-run-targeted-views.py 38 docs/reviews/v08/release-checks/current-refinements-456/TARGETED-VIEWS-FINAL.json
python3 docs/reviews/v08/release-checks/current-refinements-456/39-run-selected-pages.py 39
```

These wrappers refresh only changed files in the already-built prospective site. They use the existing build-pages transformations, then close their own server, browser and X456 display. The first operates only the exact new-view queue. The second checks the selected homepage and static studies at 1440, 390 and 320 px, with headed Chrome and with page JavaScript disabled, including canonical, robots, images, static evidence and source associations.

Success receipts are:

- `38-targeted-viewer-run.json`: exit 0; display socket absent and server port closed.
- `39-selected-pages-run.json`: exit 0; display socket absent and server port closed.
- Their corresponding detailed browser and targeted refresh receipts retain the actual scope.

If a command is queued or its outcome is unknown, observe that job/process and drain its output. Correct a concrete first failure in a separately named follow-up; retain the original result.

## 3. Stage and inspect the exact publication diff

```sh
python3 docs/reviews/v08/release-checks/current-refinements-456/60-stage-final-scope.py
```

Use **60-stage-final-scope.py**, the reviewed final stage module. It requires the successful gates, reads the explicit INTEGRATION-SCOPE, checks the existing main branch/index, and stages only selected changed paths. It preserves unrelated dirty paths. It does not add the whole repository, change branches, reset or force anything.

Inspect the actual result:

- `evidence/v08/release-checks/current-refinements-456/60-scoped-stage.json`
- `.artifacts/current-refinements-456/final-publication/staged-paths.txt`
- `.artifacts/current-refinements-456/final-publication/staged-stat.txt`
- `.artifacts/current-refinements-456/final-publication/staged.patch`
- `.artifacts/current-refinements-456/final-publication/staged-whitespace.txt`

The complete diff stays private because it is an operational review artifact. No unrelated staged work is committed. Scope size and preserved dirty paths are recorded explicitly.

## 4. Normal commit and push

```sh
python3 docs/reviews/v08/release-checks/current-refinements-456/61-commit-push-main.py
```

This checks the same staged paths and parent commit, writes the exact commit message to a file, commits normally, and runs `git push origin main`. The commit outcome is recorded before push. An interrupted or rejected push is observed and corrected against that existing commit; the module is not restarted blindly.

The result is `61-normal-commit-push.json`. The main push starts the existing **Check**, **Publish site**, and **Publish install branch** workflows.

## 5. Observe those workflows

```sh
python3 docs/reviews/v08/release-checks/current-refinements-456/62-observe-publication-ci.py
```

Each call is one bounded observation of the same pushed commit. It does not dispatch or rerun a workflow. It records public run URLs, current states and conclusions in `62-publication-ci.json`, with previous observations retained in `62-ci-observations.jsonl`. Continue ordinary observation while `ready` is false; inspect a concrete failed job if `failed` is true.

## 6. Actual public installation and HTTP inspection

After all three workflows succeed:

```sh
python3 docs/reviews/v08/release-checks/current-refinements-456/63-check-public-install-http.py
```

The module uses the official public command in a new isolated project:

```sh
npx --yes skills add "susuky/productive-ui#skill" --skill productive-ui --agent codex --yes --copy --no-gitignore
```

It compares the installed package's exact file set and complete bytes against all 68 frozen source files. It then requests the public homepage, site script, all six selected desktop/phone images, both static studies, robots, sitemap and the public Skill entry/capture helper. It checks the selected source names, canonical URLs, crawlable current evidence, image bytes and public install-branch source bytes.

The official CLI flags and project Codex location were read from the current primary [command reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md) and [agent mapping](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). The install stays local to the isolated project.

Results are `63-public-install.json` and `63-public-http.json`. If only HTTP propagation needs another observation, a subsequent call reuses the already-proven installation and retains each HTTP observation. Raw installer output remains private.

## Completion

Report the actual commit and public workflow URLs, selected source identities, exact newly published scope, executed gate outcomes, retained first failures and source-specific review results. Keep the unmet ranking goal unchanged; this release performs no ranking queries. Close and drain the controller's remaining owned children, ports and display before final handoff.
