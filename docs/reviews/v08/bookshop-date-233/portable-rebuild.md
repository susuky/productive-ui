# Bookshop 233 portable rebuild addendum

The current public source is `docs/studies/plain-brief-bookshop/refinement-18/`. The existing offline ZIP has 13 entries. This addendum provides a new candidate package without changing the published ZIP or prior browser evidence.

## Existing packaging rule

`docs/reviews/v08/ordinary-evolution-214/final-portable-proof.py` builds the portable archive by retaining existing entries, replacing the current product files and adapting asset references from `../refinement-3/` to `./`. It also gives the portable service worker a distinct cache name.

`scripts/build-pages.py` skips ZIP files and rewrites their download links to repository URLs. Running that script does not rebuild this package.

## Rebuild this one candidate

Run from the repository root:

~~~sh
python3 docs/reviews/v08/bookshop-date-233/rebuild-portable.py --output .artifacts/bookshop-date-233/portable-v233/bookshop-refinement-18-offline.zip --report evidence/v08/bookshop-date-233/portable-v233-build.json
~~~

The script requires new output/report paths, preserves the original ZIP and compares every candidate entry directly to its expected bytes.

| Entry | Expected content |
| --- | --- |
| app.js | Exact current refinement-18 bytes. |
| evolution.css | Exact current refinement-18 bytes. |
| owner-config.js | Exact current refinement-18 bytes. |
| index.html | Current refinement-18 bytes with `../refinement-3/` replaced by `./`. Query versions remain unchanged. |
| sw.js | Current refinement-18 bytes with the same path adaptation and `bookshop-refinement-18-v233` changed to `bookshop-refinement-18-portable-v233`. |
| Other eight entries | Exact content from the current public ZIP, with entry order and metadata copied. |

The retained entries are ASSETS.md, FONT-LICENSE.txt, LICENSE.txt, README.txt, catalog.js, display.woff2, refinement.css and styles.css. No older archive is opened by this script.

After the candidate is reviewed, root can copy it to:

~~~text
docs/studies/plain-brief-bookshop/packages/bookshop-refinement-18-offline.zip
~~~

The refinement-18 README currently describes the ZIP as an unchanged final214 copy. When integrating the rebuilt package, update that sentence to describe the 233 date and layout fixes with the existing assets and licenses retained.

## Native validation of the extracted candidate

Run the small adapter from the repository root:

~~~sh
node docs/reviews/v08/bookshop-date-233/replay-portable.mjs portable-native-1
~~~

The 73-line adapter extracts the new ZIP into its own artifact directory, retains the existing nine-case native replay and points its after route at the extracted files. The unused after/refinement-3 fallback is removed. The full ordinary224 native input and all original date, cutoff, Taiwan-midnight, owner-edit, historical reservation and import/export cases are reused.

Every output goes under a fresh `evidence/v08/bookshop-date-233/portable-native-1/` directory. The original source, native runs and layout runs remain unchanged. The offline case records a same-Chrome offline reload. The original replay closes its browser and server in finally, and the adapter checks both cleanup results.

## Execution status

Root ran the package build successfully. `evidence/v08/bookshop-date-233/portable-v233-build.json` records 13 entries, five source updates and eight retained entries; all 13 direct-byte comparisons are true.

The candidate is:

~~~text
.artifacts/bookshop-date-233/portable-v233/bookshop-refinement-18-offline.zip
~~~

Root will execute the portable native adapter and owns public ZIP integration.
