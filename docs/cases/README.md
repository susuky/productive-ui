# Product studies

[Open the comparison viewer](https://susuky.github.io/productive-ui/cases/)

| Product | Case |
|---|---|
| Training Atlas | [Daily navigation and complete note writing](products/atlas/v08/iteration-67/README.md) |
| Kanso | [Earlier prose and direct tag authoring](products/kanso/v08/iteration-68/README.md) |
| Markword | [Document discovery and concise export](markword.md) |
| Course Hub | [A usable home and working lesson entry](coursehub.md) |
| System Design | [Readable controls and diagram playback](system-design.md) |
| DSA | [Reading, bookmarks, and learning continuity](dsa.md) |

Each report records the starting revision, chosen task, preserved design, changes, review iterations, fixture, viewports, and observed outcome. Public bundles contain matching screenshots, focused UI patches, and browser observations. Application source availability is stated in each report.

The original [Codex Fleet study](codex-fleet.md) retains its observations and the owner's visual rejection. The [Arena](../arena.md) contains the separately generated skill-comparison runs.

## Run the comparison checks

From the repository root:

```bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
BROWSER_CHANNEL=chromium node scripts/verify-products.mjs
```

This exercises the public viewer's case/view/mode controls, image dimensions, linked evidence, keyboard input, URL restoration, and responsive layout.
