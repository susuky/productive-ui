# Real photographic subjects and retained attribution

The existing `design-catalog.py` now searches Wikimedia Commons for a specific photographic subject, preserves the provider's source and licensing metadata, and acquires a selected result into the local brand directory. Changing the materialized style retains the complete records of previously acquired images.

This work addresses the material-production gap recorded in the [independent Atlas115 package review](../atlas-cold-115/phase2.md). The review's original **No / Yes / Conditional** answers remain unchanged.

## Actual before and after

| Operation | Recorded original or initial attempt | Final candidate |
| --- | --- | --- |
| Search for “coffee beans” through the CLI | No `photos` command; exit 2 | Six actual provider records |
| Read the explicit public-domain declaration | The initial new command found a missing provider license URL and stopped | Retains the original source page as its declaration location; original metadata stays intact |
| Download from Commons | Original generic Python requester received HTTP 403 | The descriptive Productive UI client follows the provider's published User-Agent policy; both selected files download |
| Change `field-notes` to `clay-shelf` after acquisition | Asset records **1 → 0** | Asset records **1 → 1**, complete record unchanged |
| Change the style with two acquired photos | — | Both complete records retained, **2/2** |
| Open the produced local material study | — | Actual 1440, 390 and 320 px layouts load both images and show their credits |
| Close the entire browser; start offline before the first navigation | — | Both local images and all styles load, with no HTTP runtime requests |

The attribution comparison supplies both original and candidate commands with the **same actual image bytes and metadata through a local file URL**. This isolates the observed style-change defect from the separately retained provider download failure. The two final production acquisitions use the real provider URLs.

[Full CLI commands, elapsed time and results](../../../../evidence/v08/skill-evolution-125/media-replay.json) · [Original and subsequent run records](../../../../evidence/v08/skill-evolution-125/cli-runs.json) · [Actual browser observations](../../../../evidence/v08/skill-evolution-125/material-browser.json) · [Exact shipping patch](shipping.patch)

## See and replay the actual output

[Open the material study](material-proof/index.html). It is a portable source-and-crop specimen with locally downloaded image files, tokens, CSS and complete attribution.

The original images were visually inspected before use. The coffee-bean macro supplies the main texture. The espresso scene includes visible branded packets and is retained as a contextual photograph. The desktop and phone crops preserve the chosen subjects; the complete original files remain unchanged.

- [Desktop capture](../../../../evidence/v08/skill-evolution-125/material-1440x960.jpg)
- [Phone capture](../../../../evidence/v08/skill-evolution-125/material-390x844.jpg)
- [Narrow-phone capture](../../../../evidence/v08/skill-evolution-125/material-320x568.jpg)
- [Selection and crop decisions](../../../../evidence/v08/skill-evolution-125/selection-and-crops.json)
- [Complete source and license records](material-proof/ATTRIBUTION.json)

Open `material-proof/index.html` directly for the same local-file delivery. The recorded offline run closes the normal browser, launches another browser with an offline context, verifies `about:blank` and `navigator.onLine=false` before the first navigation, then opens that local file. The observation names this delivery mode explicitly.

From an installed Skill directory:

~~~sh
python3 scripts/design-catalog.py photos coffee beans --limit 6 --width 1600 \
  --out project/assets/coffee-sources.json
python3 scripts/design-catalog.py acquire --record project/assets/coffee-sources.json \
  --id commons-41936 --out project/public/brand
python3 scripts/design-catalog.py materialize --style saffron-table \
  --out project/public/brand
~~~

Inspect the current provider result and actual image before selecting an ID. The source image dimensions and requested provider preview width are recorded separately; the actual acquired files in this run measure **1600 × 1200** and **1920 × 1280**.

## Provenance and retained failures

**Roasted coffee beans** is by MarkSweep, released into the public domain on its [original source page](https://commons.wikimedia.org/wiki/File:Roasted_coffee_beans.jpg). The downloaded file is **599,153 bytes**.

**Cup of espresso 02** is by Kritzolina, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), from its [original source page](https://commons.wikimedia.org/wiki/File:Cup_of_espresso_02.jpg). The downloaded file is **390,763 bytes**. Its responsive displayed crops retain the same license; visible source, author and license links accompany the image.

The first public-domain acquisition failure and the original HTTP 403 remain in the evidence, alongside both intermediate candidate sources and the final source. The network follow-up uses the provider's documented descriptive client identification, with no changed network identity.

Primary implementation sources: [MediaWiki Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo), [Commons reuse guidance](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia), and [Wikimedia User-Agent policy](https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy).

[Shipping integration and existing repository check](../../../../evidence/v08/skill-evolution-125/integration.json) records exact preimage comparisons and the two integrated files. The package's original source and material use MIT; downloaded photographs retain their own recorded licenses.
