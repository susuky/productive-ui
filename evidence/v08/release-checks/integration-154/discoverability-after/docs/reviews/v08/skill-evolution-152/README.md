# Curated photographs in the existing material workflow — Skill152

Productive UI can now search Hallmark's public photo metadata, resolve each chosen photograph against current Wikimedia Commons records, acquire it locally and preserve its full provenance while materializing a design direction.

The installed Skill entry remains unchanged. The optional collection is selected through the existing design catalogue:

```sh
python3 scripts/design-catalog.py photos pottery hands warm --collection hallmark \
  --limit 4 --width 960 --out pottery-sources.json
python3 scripts/design-catalog.py acquire --record pottery-sources.json \
  --id commons-140046036 --out public/brand
python3 scripts/design-catalog.py materialize --style field-notes --out public/brand
```

Paths above are relative to the installed productive-ui Skill. The default Commons search remains available without the collection option.

## Actual result and refinement

| Observed operation | Result |
| --- | --- |
| Read the public collection |755 original metadata records, built2026-10-13. Only metadata is fetched; no image collection is bundled. |
| Initial “pottery hands warm” query |Four results included one exact subject match and three weaker matches: violin repair, bread kneading and moped repair. The complete original response remains recorded. |
| Refined selection on the same query |One result matches all three terms. Results are limited to the strongest actual term coverage before the curator's original quality label and filename order are applied. |
| Default “coffee” search |Two current Commons records retain complete source, creator and license fields. |
| Unmatched curated query |Zero results and the exact unmatched query term are returned. |
| Acquire the selected pottery photograph |104,933-byte JPEG, actual960×640, Kritzolina, CC BY-SA4.0. The source image was directly inspected. |
| Materialize field-notes after acquisition |The entire asset array, including original curator metadata and live Commons metadata, is unchanged. |
| Open the resulting local material study offline |Desktop1440×960 and phone390×844 both decode the local image, retain visible attribution and have no page errors or horizontal overflow. |

The entire attribution object has two explicit additions: the selected style and the generated material's original MIT provenance. [Complete raw differences](../../../../evidence/v08/skill-evolution-152/attribution-raw-differences.json) retain both values; no existing asset field is removed or normalized.

[Open the actual local material study](material-proof/index.html) · [End-to-end observations](../../../../evidence/v08/skill-evolution-152/validation.json) · [Actual commands and operations](verify-curated-material.py).

## Visual decision

The downloaded photograph contains an actual hand-shaped vessel, a turning wheel, warm clay and working hands. The desktop composition keeps the wheel and work context; the narrower phone crop centers the vessel and hands. The original JPEG bytes are preserved. The visible commercial bucket and outdoor setting make this a craft-process image; use the photographed context when deciding whether it fits a specific brand. This study demonstrates the material path and crop, and carries no independent product-design score.

## Source and attribution

The optional route reads [Hallmark's public metadata](https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/scripts/photos.json) from [Nutlope/hallmark](https://github.com/Nutlope/hallmark). Its complete MIT notice is distributed with the Skill and included in each curated asset record. The curator's original subject, tags, color, size, focal point when present and quality label remain intact.

The actual photograph is [Pottery at the Chokhi Dhani Resort Panchkula32](https://commons.wikimedia.org/wiki/File:Pottery_at_the_Chokhi_Dhani_Resort_Panchkula_32.jpg), by [Kritzolina](https://commons.wikimedia.org/wiki/User:Kritzolina), under [CC BY-SA4.0](https://creativecommons.org/licenses/by-sa/4.0). The photo's current Commons record supplies the image license and source URLs. The study credits the photographer, links the source and license, and describes its responsive CSS display crop.

## Exact implementation and retained attempts

[Source patch](source.patch) changes the existing catalogue, its brand-production guidance and the Hallmark MIT notice. The full original files and successor files are retained under [source-before](../../../../evidence/v08/skill-evolution-152/source-before/) and [source-after](../../../../evidence/v08/skill-evolution-152/source-after/).

[Initial partial-match response](../../../../evidence/v08/skill-evolution-152/pottery-curated-sources.json), [focused response](../../../../evidence/v08/skill-evolution-152/pottery-curated-focused.json), [default response](../../../../evidence/v08/skill-evolution-152/coffee-default-sources.json), [empty response](../../../../evidence/v08/skill-evolution-152/no-match-sources.json), download and materialization logs remain complete. The source parser passes, and the publication check verifies the maintained package and links.

The first local crop inspection found the image element's original HTML height overruling the intended aspect ratio. The final proof sets responsive height explicitly to auto: desktop1044.8125×696.53125 and phone350×437.5. The phone source link shares the existing heading row. [Original frames and measurements](../../../../evidence/v08/skill-evolution-152/crop-first-pass/) and the [observed correction](../../../../evidence/v08/skill-evolution-152/crop-finding.json) remain available. The root reviewer directly viewed both final crops.
