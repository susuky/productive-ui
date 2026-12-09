# Reading and use ledger — 400

This ledger records the reading and use that led to the separately sealed 400 assessment. It was written after the execution controller closed. The independent decision was sealed at **2026-12-09T16:29:19.034Z**.

## Order

1. The original 395 product criteria, empty/imported first impressions and product verdict were sealed before Productive UI Skill reading. That product verdict remains 88.75/100.
2. The phase-2 adoption criteria and ordinary workshop brief were sealed before the nine comparison repositories and frozen Skill 399 were read.
3. The nine official comparison sources were read and assessed in `docs/reviews/v08/kanso-cold-395/phase2-nine-competitors.md`.
4. The fixed 399 package was read and applied to the ordinary brief in scope 400. The live main Skill was not used for this exercise.
5. Candidate implementation, substantial work, complete native continuation, observed failures and the resulting product were assessed. The independent 400 decision was sealed before seeing any fresh-reviewer feedback.

## Fixed Productive UI package used

Root:
`/home/nvidia/ping/productive-ui/.artifacts/skill-refinement-399/candidate/skills/productive-ui`

| File | Use in this exercise |
|---|---|
| `SKILL.md` | Person, working object, next decision, completed result, device and retained work; focused plan and evidence discipline |
| `references/refinement.md` | Preserve the existing product's useful identity and behavior; choose a small, observable improvement |
| `references/reference-examples.md` | Select a relevant working reference for note/source context |
| `references/interaction.md` | Editor state, focus return, reference opening and native file/save behavior |
| `references/layout.md` | Writing width, phone/short-screen use, content growth and existing action rows |
| `references/art-direction.md` | Keep a coherent product-specific visual language |
| `references/typography.md` | CJK titles, mixed-script prose and reading measure |
| `references/measure.md` | Separate enlargement methods, actual rendered states, retained work and independent audit |

The package is the supplied fixed 60-file candidate. This table identifies the selected reading used for this task.

## Scripts and measurements

- `scripts/audit-page.mjs`: CLI help and relevant implementation were inspected.
- `scripts/audit-interface.mjs`: executed against the actual main workspace and active reference pane through `page.evaluate`.
- Installed `axe-core` **4.14.1**: injected into the actual owned page and run as the independent engine. Complete results are in the audit JSON files.
- `scripts/text-enlargement.mjs`: used the supplied enlargement/restore functions, including root-inclusive and fixed-root options.
- `scripts/measure-workspace.mjs`: its measurement interface was inspected along with the measurement reference.
- The prior 395 direct-text method was replayed through an external stylesheet with root 16 px and body 14 px. The supplied helper's root-excluding mode also enlarged the body/container fonts; both observations were retained with their values.
- Native Chromium zoom used actual Ctrl+0 and five Ctrl+plus commands. The qualifying small-window run used a fresh persistent browser with `viewport:null` and recorded 780×798 CSS px at 100%, 390×399 at 200%, DPR 2 and visual viewport scale 1.

Operational scripts and full outputs are in `docs/reviews/v08/skill-cold-400/` and `evidence/v08/skill-cold-400/`.

## Working references actually used

### Obsidian Backlinks

Official documentation: https://help.obsidian.md/Plugins/Backlinks

Used to consider source proximity and surrounding context in a note-to-note relationship.

### Minutes

Live source: https://oil-ui-gallery.vercel.app/works/minutes/live/index.html

The live interface was operated in the owned browser. Selecting the team-invites claim located its original source while keeping the notes visible. Desktop active state and phone frames were captured. The transferred idea was note/source correspondence within the working context.

Evidence includes `reference-minutes-live-1440.png`, `reference-minutes-active.png` and `reference-minutes-phone.png` under `evidence/v08/skill-cold-400/screens/`.

## Nine official comparison sources

The full pre-399 decisions and citations are retained in the comparison document. These were documentary comparisons; no competing package was installed or executed.

| Repository | Actual Skill/reference reading |
|---|---|
| https://github.com/googlechrome/modern-web-guidance | `skills/modern-web-guidance/SKILL.md` |
| https://github.com/google-labs-code/stitch-skills | `plugins/stitch-design/skills/generate-design/SKILL.md`; `plugins/stitch-build/skills/react-components/SKILL.md` |
| https://github.com/jakubkrehel/skills | `skills/better-interface/SKILL.md`; `skills/better-layout/SKILL.md` |
| https://github.com/Leonxlnx/taste-skill | `skills/taste-skill/SKILL.md` |
| https://github.com/pbakaus/impeccable | `.agents/skills/impeccable/SKILL.md`; `reference/operate.md` |
| https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | `.claude/skills/ui-ux-pro-max/SKILL.md` |
| https://github.com/Nutlope/hallmark | `skills/hallmark/SKILL.md`; `references/flow.md` application branch |
| https://github.com/cathrynlavery/diagram-design | `skills/diagram-design/SKILL.md` |
| https://github.com/dickwu/apple-design-skill | Canonical root `SKILL.md`; the nested Skill points to it |

Each official README/catalog was also read. The comparison used mechanisms, task fit, decision quality and burden.

## Existing application code inspected for implementation

The fixed Kanso base was read after the separate 395 product verdict. The relevant code included `App.tsx`, `NoteConnections.tsx`, `GraphRecommendations.tsx`, `SecondaryNote.tsx`, `NoteTabs.tsx`, `LinkHoverPreview.tsx`, existing CSS rules for the workspace/navigation, `main.tsx`, the Vite configuration and the supplied review runtime.

Only the owned 400 candidate files were changed. `runtime-closeout.json` records the five owned files: four product files and the Vite runtime configuration. The remaining complete source entries refer to the retained fixed base.

## Evidence access after controller close

The final controller receipt was saved through the file API. A later attempt to read the entire event log in one file-API request exceeded the 128 KiB selected-lines limit; that read failed without changing files. Reference filenames for this ledger were then checked against the fixed `SKILL.md`. No managed process was started after the normal close.
