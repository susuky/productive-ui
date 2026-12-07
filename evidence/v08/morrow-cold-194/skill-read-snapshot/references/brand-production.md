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

## Materialize the chosen grammar

```sh
python3 scripts/design-catalog.py materialize --style field-notes \
  --asset cypress-landscape --out project/public/brand
```

Output:

- `design-system.tokens.json` and `design-system.css`, using the existing DTCG exporter.
- `material.svg`: a small original procedural material.
- `brand.css`: type, surface, rule, focus and action primitives.
- `DESIGN.md`: the chosen composition and production decisions.
- `ATTRIBUTION.json`: the actual asset creator, source, license, local path and download time.
- An optional locally downloaded image. There is no remote runtime image dependency.

Import the CSS in the existing stack and map its semantic tokens onto real components. Use logical spacing/alignment for RTL. Keep textures quiet around text and data; use the material's strongest moment around the main object. The system-font stacks need no downloaded font. If the brand uses a licensed font, place the supplied font and its license with the project assets, declare `@font-face` and replay the same typography with fonts settled.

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
