# Produce a branded site with real materials

Use this route for a company site, editorial product, campaign, shop, hospitality experience or portfolio whose first impression depends on typography, imagery and material. Keep the main transaction or useful action in the composition. For a dense working application, use its active object as the visual material.

## Find a direction, then render it

The small original catalog contains 12 materially different directions, 15 stack routes and licensed artwork records. Query it from the installed skill directory:

```sh
python3 scripts/design-catalog.py search ceramics warm shop --kind style
python3 scripts/design-catalog.py search editorial nature --kind style --density airy
python3 scripts/design-catalog.py search javafx table keyboard --kind stack --version 21
python3 scripts/design-catalog.py search react-native accessibility --kind stack --version 0.88
python3 scripts/design-catalog.py search ocean art --kind asset
```

The agent chooses the direction. The catalog supplies composition, typography, material, density, semantic palette and concrete review actions. Search compares whole words in the actual subject and design fields, prefers the strongest coverage of the request, and reports unmatched terms. Read those gaps before choosing a direction; use the real subject and content to develop what the catalog does not describe. Querying a stack returns its current official route and a version action; inspect the project's installed version before using an API. JavaFX and React Native queries can target their versioned documentation. Other stacks name the runtime/deployment constraint to inspect.

Choose a material because it expresses the product's actual subject: paper for a reading or print experience, an exact working specimen for an engineering tool, real food or a useful menu for a restaurant. Produce two compositions with the same content, not two recolorings. The catalog is a starting grammar; modify it when the actual brand and content earn a better one.

## Explore a wider maintained material collection

For public brand work, search Hallmark's maintained material directions through the same installed tool. The query uses the actual subjects, type character, surfaces and photographic treatment in its current catalogue:

~~~sh
python3 scripts/design-catalog.py themes ceramics gallery --limit 3 --out project/design-sources/themes.json
python3 scripts/design-catalog.py themes research tables --limit 3
python3 scripts/design-catalog.py theme --id atelier --out project/design-sources/atelier
~~~

The search returns each direction's complete metadata, preview URL, reference URL and matched terms. Inspect the actual preview and material description; choose the direction that suits the available content. The acquisition command saves the complete reference, original preview, exact token CSS, source metadata and MIT license together. They remain available locally for continued work. No second Skill installation or external theme-selection executable is needed.

Use a theme's type, palette balance and surface relationships as material. Compose the actual product around its own strongest subject, working object or offer. Render two different arrangements of the same complete content; a palette swap leaves the arrangement unresolved. Carry the chosen material into active controls, full content and the resulting customer output. Keep the acquired source and license alongside adopted tokens and assets. Fetch and license any required font through its original provider, or choose the project's appropriate available face and record that design choice.

## Use Taste's type and material tools when they fit

For a company site that needs a stronger type or material starting point, read Taste's current [tool contract](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/scripts/start.mjs) and the [reference for the asset family](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md#3-what-serves-which-page). Resolve its tools in the project's tool cache. Acquire the selected scripts, data and assets with their MIT notice; preserve relative paths. Productive UI remains the installed Skill and owns the design decisions.

The Node 22+ material route needs `scripts/start.mjs`, `library/palettes.json`, `library/type.json` and its imported `assets/effects/fx.js`. List compatible type pairings, choose a palette from the library and a type ID from that output, then emit their font links and tokens:

```sh
node /absolute/tool-cache/taste/scripts/start.mjs types --page software
node /absolute/tool-cache/taste/scripts/start.mjs css --page software \
  --palette "$palette_id" --type "$type_id"
```

Set the two IDs to the agent's selected entries and use the actual page kind. Run from the project; `css` records the choice in its local history. Map the emitted tokens into existing roles. When adopting the emitted stylesheet links, acquire those files and their referenced assets; for a selected layout or motion fragment, read its upstream recipe and use its documented markup. Inspect the real text, crop and action in the product. This route uses `types`/`css`; Taste's `deal` operation also initializes its separate finish-gate state.

## Compose the first useful frame from the working object

Start with the complete source material: exact records, dates, units, authored notes, photographs or offers, plus the action that changes or delivers them. Choose one relationship that belongs to that material. A harbour log can give its independent observations precise marks on a shared ruled scale; a collection can let actual objects establish scale and rhythm; a reading product can make the typography and annotation its main image. Keep that relationship recognizable in empty, loaded and active work.

Write the first screen's content before decorating it. Give the principal object most of the useful area, put its deciding values beside it, and attach its correction to the selected object. A brand name, one strong type relationship and an intentional surface can establish identity without a descriptive banner. Use the existing header for secondary actions.

The [Tide room study](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-352/README.md) is a complete small example. It acquires Hallmark's actual Almanac reference, preview, tokens and MIT license through this route:

~~~sh
python3 scripts/design-catalog.py theme --id almanac --out project/design-sources/almanac
python3 scripts/design-catalog.py materialize --style field-notes \
  --intent project/design.intent.json --out project/public/brand
~~~

The complete input contains three observations, measured levels, times, observers and bilingual notes. Compare a chart-led sheet with a ledger-led reading surface at the same desktop and 320px viewports. A later instrument composition uses a dark field, pale marks, brass selection and aligned values; its alternative gives the full field note more space. Choose from the recurring work: comparison benefits from the shared instrument, sustained annotation from the wider reading sheet. Carry the selected motif into identity and correction; retain every paragraph and readable axis label.

The acquired material supplies cool paper, a lighter working sheet, dark ink, two rule weights and a magenta selection accent. The example records its local-font choice: system sans for navigation, Georgia for prose and monospace for values. Inspect the painted first frame and native editor; inheritance can flatten these roles.

Develop the three moments together:

| Moment | Concrete production decision |
|---|---|
| Empty | Keep the date, working sheet and direct entry action; use an honest known-empty state with the eventual object's geometry. |
| Loaded | Render the real chart/records and complete selected note. The accent identifies the selection in both the object and its control. |
| Active correction | Reuse the sheet, type, rule and accent in a bounded editor. Keep the whole note, native selection, caret and Save action usable. |
| Recipient result | Export the complete current records, IDs, times, units and authored text from the same state that was saved. Open and compare that output. |

Make the composition work before adding motion. In the study, the selected note updates immediately; only the marker moves from its current painted position. An interrupted move can retarget to a third observation. The [motion](motion.md) reference shows the implementation and a slow-motion inspection. Save, reload and export remain available when motion is reduced.

Use the materialized system's actual roles (`--type-display`, `--type-body`, semantic colors and scoped controls) in the new composition. Inspect inheritance when combining a theme's token names with the generated CSS. Render the first frame again after applying the real fonts; inspect the active native control, long note and phone composition with the same care. The theme preview is a material source; the product's actual data and action determine its arrangement.

Have a fresh reviewer operate the same empty → loaded → correction → saved result journey from the ordinary brief. Ask which decision they remember and what prevents them from choosing the product. Preserve that first assessment, correct the consequential issue and replay the same complete input. Use [art direction](art-direction.md), [typography](typography.md) and [refinement](refinement.md) for the remaining specific decision.

## Materialize a coherent product system

Write one short intent from the actual brief. The agent chooses these values; ordinary users do not select a mode or fill out this file. Use the existing product's vocabulary and meaningful sample content:

```json
{
  "name": "The product name",
  "task": "Find the next record, understand its state, make a change and resume later.",
  "object": "Records",
  "first_action": "Open a record",
  "reason": "Comparable values lead; details stay beside the selected work.",
  "layout": "split",
  "density": "compact",
  "language": "en",
  "states": {
    "positive": "Complete",
    "attention": "Waiting",
    "negative": "Needs correction"
  },
  "examples": [
    {"title": "A real-shaped record", "meta": "Owner · today", "value": "24", "state": "attention"},
    {"title": "A neighboring record with a longer name", "meta": "Owner · yesterday", "value": "108", "state": "positive"}
  ]
}
```

Choose `feature` when a representative object or image earns the entry, `split` for a collection and contextual detail, or `stack` for a reading sequence or narrow task. Density follows the working frequency and content. These are composition inputs, not domain templates. Keep the product's own reason in the intent.

Keep complete deciding values in each example's `title`, `meta`, `value` and `state`; the preview selects and edits those exact values together. Add optional `labels` when a combined value needs the product's own field name:

```json
"labels": {
  "title": "取書人 · 書名",
  "meta": "取書日期 · 聯絡資訊",
  "value": "金額",
  "state": "取書狀態"
}
```

These labels name the existing four fields in the preview editor. Existing intents remain valid and get localized labels from `language` (English, Chinese, Japanese or Korean; English otherwise). Keep phone numbers, dates, units and state meanings in the supplied records; use the actual missing value when a field is unknown. For a course preview, the same four labels could be `課程名稱`, `課程時間 · 人數`, `課程費用` and `課程狀態`.

The generated preview opens on the authored working content: collection/detail for `split`, a single sequence for `stack`, and the selected object leading for `feature`. Task explanation and composition rationale stay in `DESIGN.md`. The header's Components control opens the generic state and validation demonstration. Edit preview applies a change to that page's in-memory copy, selecting another record uses its complete values, and reload restores the original examples. `first_action` remains in the design intent for the agent to connect to the product's actual behavior.


The style provides initial material and palette. When the brief or existing brand calls for different values, the intent can override `colors` (six-digit hex background/text/accent/border), `type.display` and `type.body` (font stacks), `type.title_weight`, `radius` (px), and `content_width`/`reading_width`/`detail_width` (rem). Name colors and states by what they mean in the task. A Chinese, Japanese or Korean language code adds appropriate system font fallbacks.

```sh
python3 scripts/design-catalog.py materialize --style field-notes \
  --intent project/design.intent.json --out project/public/brand
```

The output combines the same decisions into:

- DTCG tokens and CSS for palette, semantic states, typography, density, layout and motion.
- `design-system.intent.json` and `DESIGN.md`, recording the task, composition reason and state meanings.
- `production.css`: scoped, responsive materials for a hero, workspace, collection, record, summary, form, native controls and dialog.
- `production.mjs`: small arrival, reposition and retarget helpers that leave product state and focus with the application.
- `material-preview.html`: selectable actual sample records, a contextual preview editor, and component states available from the header.
- `material.svg`, `brand.css` and `ATTRIBUTION.json`; an optional locally downloaded image when `--asset` is selected.

Omitting `--intent` uses the selected direction's defaults. For a new product, supply the task and content so the system describes the actual work. An empty catalog search calls for a reasoned direction and intent from the brief, then a rendered comparison.

## Apply and reuse the materials

Open the preview at desktop and phone sizes before expanding it. Use the generated roles in the existing stack; retain the project's accessible primitives and state owners. `brand.css` imports the generated tokens and production CSS. Put `pui-root` on the application container or body when using the supplied materials.

| Job | Material |
|---|---|
| Compact identity and existing actions | `pui-header`, `pui-brand`, `pui-header-actions` |
| Main object, imagery and next action | `pui-hero`, `pui-display`, `pui-media`, `pui-actions` |
| Collection and contextual detail | `pui-workspace`, `pui-collection`, `pui-record`, `pui-detail` |
| Selected work | Real `aria-pressed`/`aria-selected` or `data-selected` on the record |
| Comparable values | `pui-summary`, `pui-metric`, `pui-number` |
| Native editing | `pui-form`, `pui-field`, `pui-control`, `pui-button` |
| Feedback and recovery | `pui-badge`, `pui-message` with the system's positive/attention/negative meanings |
| Bounded native overlay | `dialog.pui-dialog`, opened through the native dialog API |

Use semantic HTML: a record that performs selection can be a button; navigation remains a link; editable fields retain labels; errors sit beside the affected control. The CSS styles the chosen state. The product owns data, pending/saved transitions, validation, Undo and persistence.

Import `animateArrival` after committing usable new content or feedback. `animateReposition` takes the painted bounds measured before changing DOM order; it removes the earlier offset before measuring the new destination. `animateTo` commits a new presentation endpoint and continues from the current painted value when retargeted. Use a wrapper for a component that already animates its own transform. The [motion recipes](motion.md) include interruption, slow inspection and a live reduced-motion change.

Apply the same system to a second real record and an adjacent surface. Reuse the meaning of states and values, then operate selected, pending, failed, saved and returning work. Change the shared role only when both consumers improve. For a new identity, render two substantially different compositions with identical content; retain the stronger one and carry its type/material/state language through the journey.

System-font stacks need no external download. When a supplied licensed font is essential, store the font and its license locally, use `@font-face`, and inspect the settled type at both widths.

## Choose and prepare media

Start with the user's product photography, existing brand assets or supplied licensed images. For a new editorial/cultural direction, the catalog provides three actual CC0 images from The Met. Choose artwork only when its subject belongs in the product's story.

For photographs, search for the actual subject through the built-in Commons route. It returns the original provider metadata, creator, source page, current license and selected image URL without an API key:

```sh
python3 scripts/design-catalog.py photos coffee beans --limit 6 --width 1600 \
  --out project/assets/coffee-sources.json
python3 scripts/design-catalog.py acquire --record project/assets/coffee-sources.json \
  --id commons-41936 --out project/public/brand
```

For a curated photographic starting point, search [Hallmark's public Commons collection](https://github.com/Nutlope/hallmark) through the same command:

```sh
python3 scripts/design-catalog.py photos pottery hands warm --collection hallmark \
  --limit 4 --width 1600 --out project/assets/pottery-sources.json
```

This fetches the collection metadata, ranks its actual subject/tags and visual descriptors against the request, then retrieves current attribution and image URLs from Commons for the selected files. The result keeps the original curatorial description, palette, focal point when supplied, collection source and complete MIT notice. The curator's original quality label is a tie-breaker, not a product-design score. Read unmatched terms and inspect the real image; keep only photographs that fit the product. The existing `acquire` command carries all this provenance into the local asset record, and `materialize` retains it when changing the visual direction. This route uses the public metadata without installing another Skill or downloading the whole photo collection.

Read the result's source page and license, then inspect the actual image before choosing its ID. Search results describe subjects; choose the main image by composition, light, subject relevance and useful negative space. Check desktop and phone crops. Visible third-party packaging, a distracting setting or an unsuitable focal point can make an otherwise usable photograph a secondary reference. Keep that decision in development notes. A requested preview width is the provider request; inspect the downloaded file's actual intrinsic dimensions.

The command preserves the provider's full metadata and reports missing provenance. When Commons explicitly marks an image public domain but supplies no separate license URL, the source page is retained as the declaration location. The requester identifies Productive UI and its repository according to the [Wikimedia User-Agent policy](https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy). Provider documentation: [Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo) and [Commons reuse](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia).

For another provider, choose a specific result through its available image/search route, inspect the original image and its current provider terms, then download the chosen asset into the product. Keep its title, creator, original page, license/terms URL and intended crop in the project's asset note. [Unsplash's license](https://unsplash.com/license) and [The Met Open Access](https://www.metmuseum.org/hubs/open-access) are primary starting points. Follow the provider's API conditions when using its API. Supplied assets retain the user's supplied rights information.

After reading the selected source and license, put the actual record in a local JSON file. Include `id`, `title`, `creator`, `source`, `license`, `license_url`, and the selected image's `asset_url`; add its intended crop and alt text. Download that specific asset and append its record to the existing kit:

```sh
python3 scripts/design-catalog.py acquire --record project/assets/hero-source.json \
  --out project/public/brand
```

The command uses the supplied provenance, records the actual download and keeps the other assets' attribution. Choose the rights and source by inspecting the original provider page before writing the record. Re-running `materialize` in the same brand directory updates the style and retains the complete acquired asset records; selecting another asset replaces only that asset's matching ID. Keep the readable credits and license alongside the image in the final product when its terms require them.

Use an image-generation tool when an original image would materially improve the work and one is available. Keep the generated asset with the implementation and describe its actual provenance. A generic decorative image earns no space in an operational screen.

Choose crops at desktop and phone sizes. Set intrinsic image dimensions, use an appropriately sized local file, inspect the subject's focal point, and provide meaningful alt text when the picture conveys content. Put decorative material in CSS or use empty alternative text. An artwork's readable attribution can sit with its caption or the product's existing credits; keep the full record in project files.

## Finish and prove the result

Operate the actual conversion or task: book, select, buy through the connected service, read, save a collection, or contact through its configured channel. Keep the content truthful and the storage/result real. Review default, selected, pending, error and returning states in the same visual grammar.

Inspect the first desktop and phone frames, then the action's active state. Verify image loading, intrinsic size, type settling, reduced motion, keyboard focus, readable contrast and long content. Run the existing rendered audit with axe. Save the exact before/after viewport, content, asset and state.

The original directions and materials use this package's MIT license. Downloaded assets retain the license named in their attribution record.
