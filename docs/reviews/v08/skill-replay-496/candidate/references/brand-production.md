# Produce a branded site with real materials

Routes: [Find a direction, then render it](#find-a-direction-then-render-it) · [Explore a wider maintained material collection](#explore-a-wider-maintained-material-collection) · [Use Taste's material or complete page-production route](#use-tastes-material-or-complete-page-production-route) · [Compose the first useful frame from the working object](#compose-the-first-useful-frame-from-the-working-object) · [Materialize a coherent product system](#materialize-a-coherent-product-system) · [Apply and reuse the materials](#apply-and-reuse-the-materials) · [Choose and prepare media](#choose-and-prepare-media) · [Finish and prove the result](#finish-and-prove-the-result)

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

Choose the actual visitor's job and content structure independently of the material. Retrieve the maintained structure index, then acquire the selected recipe with the theme:

```sh
python3 scripts/design-catalog.py structures document
python3 scripts/design-catalog.py theme --id almanac --structure 02-long-document \
  --out project/design-sources/almanac
```

Use the returned current ID. The `structure/` directory contains its anatomy, selected macrostructure, layout, state/responsive and hero/finish references. Read the actual job in `anatomy.md` and the selected structure before composing. Place the real action where that task needs it, then inspect the first useful frame, deeper content and completed result. Use `structure --id ... --out ...` when the material is already established.

For an explicitly selected Inspo or Together AI workflow, use [provider design](provider-design.md). It retains the current Hallmark provider recipes and carries the chosen source or generated composition into the actual built page.

## Use Taste's material or complete page-production route

Use the light `types`/`css` route for a type or palette starting point. For a branded company, place, service or product site that needs the coordinated page kit, acquire its complete maintained package in the project tool cache:

```sh
python3 scripts/design-catalog.py production-kit --source taste \
  --out project/.tools/taste
```

The acquisition preserves upstream scripts, libraries, references, starter markup and assets with their relative paths and MIT license. It does not install another Skill. Read its current `SKILL.md`, `references/sections.md`, `references/layout-v4.md` and the selected asset-family recipe. Its current tools require Node 22 or newer.

Start from the actual product/place, true copy, supplied assets and primary action. Choose the page kind from that task. Use the existing project's components and copy selected public assets into its normal asset directory; an empty static project can use the acquired `assets/starter.html`.

Use the maintained tools from the project directory, with the real page kind, trade and available material:

```sh
taste_tools="/absolute/project/.tools/taste"
node "$taste_tools/scripts/start.mjs" types --page place
node "$taste_tools/assets/layout/deal.mjs" --type place --has photo \
  --history .taste-skill/layout-history.json
node "$taste_tools/scripts/start.mjs" deal --page place --trade cafe \
  --history .taste-skill/history.json
```

Read the produced IDs and recipe, then emit the chosen CSS through `start.mjs css --page ... --palette ... --type ...`. Use `start.mjs brand` when the actual brand supplies its colors. Keep the stylesheet links and their referenced assets together. Choose the composition that serves the supplied task; the tool's catalog supplies material and structure.

Acquire real imagery through the selected `scripts/photos.mjs` contract or the media route below. Preserve its provenance and use the actual crop. Build the selected layout with its prescribed markup, replace the sample content and wire the primary action. If a selected motion fragment helps the story or operation, use `scripts/moments.mjs` and its in-page recipe; keep complete static and reduced-motion content. The current product state determines whether a large image, type moment or compact working object should lead.

Run the kit's concrete page checks against the built artifact and inspect the screenshots. For a static page, the current commands include:

```sh
node "$taste_tools/scripts/copy-lint.mjs" index.html --kind place
node "$taste_tools/scripts/consistency.mjs" index.html \
  --widths 1440,390 --page place --category "cafe" --primary "Book a table" \
  --profile .taste-skill/chrome-check
node "$taste_tools/assets/layout/check.mjs" --url index.html \
  --sizes 1440x900,390x844 --shots shots/layout --profile .taste-skill/chrome-check
```

Use the selected recipe's actual category, primary action and build root. When using Taste's finish workflow, initialize `gate.mjs --start` for that output and run its page gate after corrections. Keep a task-relevant design choice when a stylistic rule conflicts with the established product; judge the concrete result and operate its action. Keep browser processes scoped to this work and reuse the task's available browser for the required product interaction.

For branded work needing a different maintained visual world, the same acquisition command accepts `--source impeccable`. Read its `reference/new-work-world.md` and use the current engine's concept/material route through [Live design](live-design.md#use-the-maintained-live-engine). Productive UI still owns the brief, alternative compositions and implementation.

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

Write one short intent from the actual brief. The agent chooses its values. Name the task, native working object, available next action, composition reason, density and language:

```json
{
  "name": "Research notebook",
  "task": "Read the source and correct the selected annotation.",
  "object": "Document and annotations",
  "first_action": "Edit the selected annotation",
  "reason": "The source passage and its complete annotation stay together.",
  "layout": "document-and-margin",
  "density": "comfortable",
  "language": "en",
  "states": {"attention": "Draft", "positive": "Saved", "negative": "Save needs attention"}
}
```

```sh
python3 scripts/design-catalog.py materialize --style field-notes \
  --intent project/design.intent.json --out project/public/brand
```

The default emits tokens, CSS, material, motion helpers and the intent. Apply them to the actual document, schedule, comparison, spatial object or transaction. Operate its named first action in the product. The generator leaves that structure with its source owner.

For a collection/detail product whose deciding facts fit `title/meta/value/state`, supply complete `examples`, actual `states` and optional `labels`, then request its preview explicitly:

```sh
python3 scripts/design-catalog.py materialize --style field-notes \
  --intent project/record.intent.json --preview collection-detail \
  --out project/public/record-material
```

That preview accepts `feature`, `split` or `stack` arrangements of the same record model. Its input records need a title and a state named in the intent; extra domain fields belong in the product's own representation. Use `labels` for the actual names of the four fields. It selects supplied records and edits an in-memory copy; reload restores the examples. Connect `first_action` to the real data owner when applying the materials. Use the header's Components control to inspect the empty, unfocused input and other component states.

Choose color and state meanings from the product's actual lifecycle. A saved record can belong to an unfinished session. Keep the operation that completes the session explicit and keep the next usable action prominent.

The intent can override six-digit hex `colors` (including `control-border`), `type.display` and `type.body` font stacks, `type.title_weight`, `radius` in px, and content/reading/detail widths in rem. Text sizes are emitted in rem; control boundaries have their own contrasting role. Chinese, Japanese and Korean language codes add system font fallbacks.

Output:

- `design-system.tokens.json` and `design-system.css`: palette, semantic states, typography, density, layout and motion.
- `design-system.intent.json` and `DESIGN.md`: the actual object, next action, composition reason and state meanings.
- `production.css` and `production.mjs`: scoped materials and small motion helpers; the application owns state, focus and persistence.
- `material.svg`, `brand.css` and `ATTRIBUTION.json`; a downloaded image when selected.
- `material-preview.html` only for explicit collection/detail preview mode.

Apply these roles to the main task and one neighboring surface. Render actual content, perform the named action, inspect keyboard and phone use, then reopen its saved result.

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
