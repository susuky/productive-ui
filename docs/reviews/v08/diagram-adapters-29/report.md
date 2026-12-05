# Diagram adapters 29 — implementation and native consumer record

Productive UI now has an executable source-reading and geometry-review entry for draw.io, Excalidraw, Mermaid flowcharts and PlantUML native graph models. The work uses official parsers and renderers. The final regression passed **20 tests**, comprising 11 portable semantic tests and 9 actual native-consumer tests. The exact source patch and public artifact inventory accompany this report.

The sealed Ordinary Cold 25 phase 1/phase 2 judgments and the 426-file P10/G10/H28/exporter follow-up remain unchanged. This record covers the newly authorized diagram implementation.

## What ships

The existing `read-diagram.py` remains the CLI. Its original draw.io XML, compressed-page, SVG-metadata and PNG-metadata paths remain available. The additions are:

- An Excalidraw JSON projection that retains the complete document and each native element, including bindings, groups, frame membership, deleted elements and custom fields.
- A browser bridge using Mermaid's official parser/database/render API and Excalidraw's official export/bounds APIs.
- A Java source-file bridge that reads the actual PlantUML model and exports its actual SVG. It retains aliases separately from qualified entity names, members, stereotypes, link endpoints, decorations, multiplicities, roles and ports.
- Geometry review mapped through native IDs, with explicit measured/expected counts and explicit unmeasured items.
- A format-specific reference with runnable commands, dependencies, exit semantics, field meanings and preservation rules.
- Portable and optional native regression tests with original fixtures.

The source manifest lists the exact maintained files. New dependencies are optional tools-directory dependencies; the root package and lockfile were left to root. The implementation adds no alternative diagram parser or editor.

## Native consumers and versions

| Consumer | Version actually executed | Operation |
| --- | --- | --- |
| draw.io official viewer | 32.8.0 | Its native codec decoded original XML; `Graph.getSvg` exported original cell geometry; its codec re-exported the live model. |
| Mermaid | 12.4.1 | `mermaidAPI.getDiagramFromText`, native flowchart database, `render` and Chromium geometry. |
| Excalidraw | 0.18.1 | Official skeleton conversion for initial authoring, then direct native scene JSON; `exportToSvg` and `getCommonBounds`. |
| PlantUML | 1.2026.10 | Official JAR model, `CucaDiagram` entities/links, actual SVG export. |
| Browser/runtime | Chromium 159.0.8154.6; Node 24.15.0 | Native output rendered and measured in a fresh ephemeral browser context. |
| Supporting runtime | Playwright 1.65.2; esbuild 0.28.2; Java 21; Graphviz 2.43.0 | Browser execution, native bundle construction and PlantUML layout. |

The public draw.io embed returned HTTP 403. The failed attempt, blank screenshot, timeout and network probe are retained. The successful consumer used the same official release's self-hosted viewer bundle acquired from its GitHub tag. Its SVG exposes `data-cell-id` for the original cells. See [acquisition](artifacts/drawio-local-native-acquisition.json) and [actual native consumer](artifacts/drawio-local-native-consumer-v2.json).

[Primary sources and versions](sources.md) identify the documentation and implementation APIs used.

## Original content and exact preservation

The original diagram describes a weekend reading circle: a volunteer checks an RSVP at the entrance desk, then hands off the attendee. Its labels include Traditional Chinese, English, Japanese, French diacritics, punctuation and an emoji. It contains a substantial three-line note with a terminal newline, and a separate string with two leading spaces, a Tab and two terminal newlines.

The raw values are in [original-inputs.json](artifacts/original-inputs.json). Native sources retain their own authored IDs and relationships. For Mermaid and PlantUML, complete source text is recoverable character for character from the reader result. Native interpreted labels are identified as such.

Three measured source/consumer distinctions are retained explicitly:

1. **Mermaid and PlantUML native display labels normalize whitespace.** Mermaid trimmed the note's terminal newline and the separate label's surrounding whitespace; PlantUML's displayed lines also differed from the original literal string. Complete `source_text` contains every original character, including the original long note and whitespace string. The reader does not present the interpreted label as the literal source token. [Field comparison](artifacts/original-field-comparison.json).
2. **Excalidraw's skeleton converter expanded a Tab into eight spaces in both `text` and `originalText`.** That initial output and failed equality comparison remain unchanged. The final native scene fixture directly carries the original Tab in both fields; the actual renderer accepts it, and the reader retains every native field exactly. [Converter observation](artifacts/excalidraw-converter-whitespace-observation.json).
3. **draw.io's native codec omitted an explicit `x="0"` attribute on the attached edge label.** Both live native geometry records still contained `x: 0`. Every original source string remains available, and the strict serialized-field difference is reported rather than silently normalized. [Strict field comparison](artifacts/drawio-native-field-comparison.json).

The final Excalidraw matched comparison retains all 12 native records, all original notes and whitespace, all IDs, bindings, group membership and `frameId` values. Seven coordinate/size fields change. The volunteer remains in its original frame; the frame is enlarged to contain it. [Exact before/after fields](artifacts/matched-excalidraw-before-after.json).

## Actual geometry results

These counts describe the implemented measured checks. The native outputs and coverage lists are retained alongside each result.

| Case | Native measured bounds/routes | Before | After |
| --- | --- | --- | --- |
| draw.io | 5 nodes, 2 groups, 3 labels, 2 routes | 3 findings: overlapping request/desk; request label outside its node; volunteer outside its group | 0 findings, complete coverage of these checks; exit 0 |
| Excalidraw literal native scene | 5 nodes, 1 frame, 4 bound labels; 2 edge routes unmeasured | 3 findings: two bound labels outside their owners; volunteer outside its frame | 0 measured findings; 2 routes remain unmeasured; partial, exit 3 |
| Mermaid flowchart | 5 nodes, 2 nested groups, 1 edge label, 2 routes | Native parser and renderer accept the original long content and explicit edge IDs | 0 findings in measured checks |
| PlantUML class graph | 5 nodes, 2 nested groups, 2 relationship labels, 2 routes | Initial invalid source attempts retained separately | Valid multiline source has 0 findings in measured checks |
| PlantUML detail fixture | Original stereotype, 1 and 0..* multiplicities, member and relation | Direct official model extraction | All asserted native fields retained |

The draw.io before/after changes only three geometry fields. The Excalidraw matched correction changes seven geometry fields while preserving all nongeometry fields. Its initial undamaged scene is a separate control; the final matched repair retains the damaged source's original group relationship.

The review checks are axis-aligned node overlap, labels outside owners, children outside group bounds, and sampled native routes entering unrelated nodes or labels. Missing endpoints, absent bound elements and nonreciprocal bound-text references are also reported. The output states its 1 px overlap and 2 px containment tolerances, route sampling interval, and capped-path spacing.

For Excalidraw, the official SVG does not expose element IDs. The implementation maps native element bounds through the official bounds API and matches rendered text by exact displayed content and position. It reports edge routes as unmeasured. The virtual selection group retains membership and has no invented visible boundary.

The visual check of the actual Excalidraw after screenshot confirmed that its labels fit their owners and the volunteer fits in the retained frame. The Mermaid long-note fixture is visibly narrow and tall; that is a reading-width composition decision. Perceptual readability, exact shape-silhouette intersection, line-line crossings, clipping/occlusion and contrast remain explicitly outside these automated checks.

## Unsupported and broken sources

Unsupported models never receive an empty clean graph verdict:

- Mermaid sequence: native parse/render succeeds, semantic projection returns `unsupported`, exit 3, and retains its native SVG.
- PlantUML sequence: official native model is outside `CucaDiagram`; it returns `unsupported`, exit 3, and retains its native SVG.
- Both have `review.status = "unavailable"` and `findings = null`.
- A malformed Mermaid flowchart returns the official parser error and exit 2.
- The invalid PlantUML class alias returns its native line 6 diagnostic and error SVG, exit 2.
- Duplicate Excalidraw IDs and malformed draw.io XML stop extraction.
- Missing native bindings and missing draw.io target IDs remain attached to their original records and are reported as findings.
- A source-only draw.io review returns partial coverage and `native-svg-required`, exit 3.

The [final native command log](artifacts/native-tests-final/commands.json) contains all commands, actual exit codes, stdout and stderr.

## Failure history and corrections

The evidence directory retains each material unsuccessful attempt and recovery:

| Attempt | Observed result | Correction |
| --- | --- | --- |
| `javap` on PATH | Tool unavailable | Used the JDK's actual `jdk.jdeps` module to inspect the installed JAR API. |
| Exploratory PlantUML GraphML output | Returned PNG bytes; UTF-8 decode failed | Used the official Java model directly. No GraphML projection was claimed. |
| First Java bridge compile | DOM Entity and PlantUML Entity import ambiguity | Explicit native Entity import; compilation and real model traversal succeeded. |
| First PlantUML alias / quoted long-note fixtures | Official native syntax errors | Preserved error SVGs; used valid quoted aliases and native multiline-note syntax. |
| First browser bridge | CommonJS Playwright namespace did not expose named `chromium` | Resolved its actual default/named export; browser consumer completed. |
| Hosted draw.io consumer | No init event; HTTP 403 from the public endpoints | Retained attempt and used the official local release bundle. |
| First local viewer logging | Tried XML serialization on a null root-cell value | Fixed the logger; original native model and SVG then saved successfully. |
| First draw.io geometry probe | Whole foreignObject canvas misidentified as label bounds; partial group outline used | Measured actual text ranges and all owned native shape primitives. Before/after findings became 3/0. |
| Initial Excalidraw fixture authoring | Converter expanded Tab to spaces | Retained conversion output; added direct literal scene fields and exact-field regression assertions. |
| First check invocation | Incorrect check.py path | Ran the repository's actual `scripts/check.py` successfully. |
| First patch packaging | A native SVG without a final newline joined the next diff header to its data line | Retained the failed patch; added standard no-newline markers. The corrected patch applied with 22/22 exact output files. |
| First reference-writing request | JavaScript template quoting failed before any file mutation | Corrected the write request; failure description retained. |

Initial false positives and old statuses remain in their original JSON files. The final results are the named final tests, draw.io after result and matched Excalidraw result.

## Tests, installation and CI

The portable test command adds no dependencies:

```sh
python3 scripts/read-diagram.test.py -v
```

It covers 11 cases, including compressed multi-page draw.io, explicit selection, original source line endings, native Excalidraw field equality, literal Tab preservation, duplicates, malformed input, missing relationships, unknown element types and honest partial/error statuses.

The actual native gate is:

```sh
python3 scripts/read-diagram.test.py --native \
  --module-root .artifacts/diagram-adapters-29/tools \
  --plantuml-jar .artifacts/diagram-adapters-29/tools/plantuml-1.2026.10.jar \
  --native-output evidence/v08/diagram-adapters-29/native-tests-final -v
```

It passed **20/20 in 14.185 seconds** in this run. [Complete log](artifacts/native-tests-final.log). The native dependencies were installed privately; their exact optional setup is in the maintained [diagram import reference](../../../../skills/productive-ui/references/diagram-import.md). Root can add the portable command to its normal CI and run the native suite in a job with these official tools installed.

The repository structural/link check, Node syntax check and scoped whitespace check completed successfully. [Check record](artifacts/skill-check.json). The source patch was checked and applied to an isolated copy; its resulting files were compared directly to the source manifest.

## Remaining capability boundary

This closes the concrete missing executable entry for the tested source formats and graph models. Mermaid sequence semantics, PlantUML non-Cuca models and traced Excalidraw SVG routes remain explicit follow-up capabilities. The entry can retain and render those supported native sources while directing semantic work to an appropriate native tool. The original phase 2 decision to retain Diagram Design remains sealed.

No product source, root index, root README, package file or other agent-owned implementation was changed by this diagram work. The owned task, browser contexts, local helper servers and commands are recorded in [lifecycle](lifecycle.json); private dependencies and profiles are excluded from the public manifest.
