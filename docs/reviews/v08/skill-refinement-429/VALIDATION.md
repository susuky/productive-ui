# Skill 429 — executed refinement and tool routing

## Delivered change

The complete candidate contains **60 files, 705,228 bytes**. Five existing files changed; the other 55 remain as supplied by the previous package. The main Skill remains **99 lines**. The exact package is [candidate](candidate/); its complete original source is retained in [preimages](preimages/). [Source record](SOURCE-FROZEN.json)

The design workflow now follows ordinary entry and collection through reading, editing, saving and returning. It chooses the weakest recurring state for the existing composition comparison. The implementation references expose maintained type/material selection, domain/stack design data, and composition diagnostics through Productive UI.

The shipping application updates these existing files:

- `SKILL.md`
- `references/art-direction.md`
- `references/brand-production.md`
- `references/design-systems.md`
- `references/source-auditing.md`

## Commands actually executed

The acquisition retained 29 selected upstream script/data/license files, totalling 2,483,057 bytes, in the owned tool cache. The full URL/status record is [01-acquisition.json](../../../../evidence/v08/skill-refinement-429/01-acquisition.json).

| Route | Observed execution |
|---|---|
| Taste compatible typography | `start.mjs types --page software`, exit 0; prints actual compatible pairings and font links. |
| Taste chosen palette/type | `start.mjs css --page software --palette white-link-blue --type geist`, exit 0; emitted CSS roles and stylesheet/font links, and recorded the selected IDs in local history. |
| UI UX Pro Max domain | `search.py "error summary validation" --domain ux --json`, exit 0; returned three source rows covering error summary, input preservation and validation timing. |
| UI UX Pro Max stack | `search.py "keyboard focus" --stack react --json`, exit 0; returned the current focus-management row and official documentation link. |
| UI UX Pro Max system | `search.py "research reading workspace" --design-system --tokens css --preview --output-dir …`, exit 0; emitted semantic CSS tokens and created the actual HTML preview. |
| Hallmark static | Actual homepage CSS, `--scope page --json`; the returned summary says `render: off`. |
| Hallmark browser | The same CSS and local running homepage with `--url`; the returned summary says `render: ran`, with five captured browser views. The maintained checker returned findings with exit 1. |

Taste command receipts: [04-taste-result.json](../../../../evidence/v08/skill-refinement-429/04-taste-result.json). Data/system receipts: [08-pro-result.json](../../../../evidence/v08/skill-refinement-429/08-pro-result.json). Hallmark runtime used local Chrome and project-owned puppeteer-core **26.1.0**: [10-hallmark-runtime.json](../../../../evidence/v08/skill-refinement-429/10-hallmark-runtime.json).

Primary contracts: [Taste start.mjs](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/scripts/start.mjs), [UI UX Pro Max search.py](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/src/ui-ux-pro-max/scripts/search.py), [Hallmark sloplint.mjs](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/scripts/sloplint.mjs).

## An observed correction on the real homepage

The first rendered report found three focus rings at **2.06:1**, one on each case-switching button. The homepage now draws a dark focus ring against its own light backing and uses 44px-high buttons at desktop, 390px and 320px.

The actual keyboard replay used Tab and Space to select all three cases. Each pressed state and destination updated correctly. No horizontal overflow was observed at the three measured widths. The existing stylesheet URL version was advanced so returning contexts receive the changed CSS.

Matched desktop focus states:

- [Before, 1440×900](../../../../evidence/v08/skill-refinement-429/15-home-focus-before.png)
- [After, 1440×900](../../../../evidence/v08/skill-refinement-429/27-home-focus-after.png)

The [320px final view](../../../../evidence/v08/skill-refinement-429/28-home-switcher-320.png) is a final-state capture. [Keyboard and geometry record](../../../../evidence/v08/skill-refinement-429/29-home-keyboard-and-targets.json)

The maintained browser checker was rerun against the corrected page. All three focus findings disappeared. The complete result changed from 110 to 107 FAIL findings; the remaining source/genre findings are retained, including its stamp, token and composition conventions. The output remains an unfiltered checker report. [First result](../../../../evidence/v08/skill-refinement-429/13-hallmark-first-result.json) · [Corrected result](../../../../evidence/v08/skill-refinement-429/24-hallmark-after-result.json)

## First outcomes retained

1. The author's initial five-file overlay did not contain the other relative reference targets. Cue423's first project check recorded those errors. Both candidate and preimages were expanded to the complete 60-file package. The completed-package project check exited **0 in 5,166ms**.
2. The initial harness combined stderr and stdout, then attempted to parse the combination as JSON. Hallmark had already rendered successfully and wrote its screenshot location to stderr. The replay preserves the two streams separately. The Skill's source-auditing reference now states this actual command contract.
3. The first keyboard replay read cached 36px styles and the old focus ring while current source contained the correction. That capture and readback remain. Advancing the existing stylesheet version and reopening a fresh context produced the corrected 44px controls.
4. The first source receipt calculated the unchanged count using the changed-path array, producing null. The corrected record is 60 total, five changed and 55 unchanged. Candidate and shipping file contents did not change during that metadata correction.

[Project check output](../../../../evidence/v08/skill-refinement-429/31-project-check.log) · [Metadata correction](../../../../evidence/v08/skill-refinement-429/32-freeze-metadata-correction.json)

## Independent evaluation

This record reports author work and observed execution. Independent product reviewers seal their own product judgments before reading the Skill. A separate fresh builder receives the ordinary Kanso brief, the fixed baseline, the same complete native input and this exact candidate. Its design result and subsequent independent review are recorded in their own scopes.
