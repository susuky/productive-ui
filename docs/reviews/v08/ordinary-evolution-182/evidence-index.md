# MANRI 182 evidence index

Root: `evidence/v08/ordinary-evolution-182/`.

| Path | Contents |
| --- | --- |
| `fixtures/full-long-input.json` | Original full172 record plus complete saved and pending input strings, frozen before the run |
| `fixtures/saved-*.txt`, `pending-*.txt` | Exact field input texts |
| `source-before/`, `source-after/` | All seven complete source files |
| `source-created.json`, `source-freeze.json` | Direct source mapping and freeze |
| `verification.json` | Complete matched native, media, MIME and visual result |
| `native/whole-field-edit-undo-redo.json` | All twelve previous/intended/actual/undo/redo full field values |
| `native/before17-*.json` | Original import, actual truncated first save, reload and pending exports |
| `native/after18-*.json` | Complete original import, first save, reload and pending exports |
| `native/fresh18-*.json` | Blank-profile import, complete reexport and reload |
| `native/*-complete-record-comparison.json` | Entire expected and actual native objects, including natural edit timestamps |
| `native/*.txt`, `native/*.eml` | Actual native text and complete email downloads |
| `native/*-mime.json`, `*-eml-decoded.txt`, `*-eml-attachment.json` | Full MIME parsing and exact decoded payloads |
| `native/*-complete-media.json`, `*-original-0.jpg` through `*-original-7.jpg` | Fourteen image metadata records and all eight complete original JPEG files per phase |
| `screens/`, `logs/*-text.json` | Actual matched screenshots and full true2× typography records |
| `canonical-preimages/`, `canonical-after/`, `public-entry-preimages/`, `public-entry-after/` | Exact public integration source snapshots |
| `canonical-public-integration.json` | Minimal canonical/public mapping, metadata and old-asset preservation |
| `canonical-native/` | Native gallery click, blank profile import, entire JSON/TXT/EML, reload, original media and actual canonical screens |
| `failed-cases/` | Capacity, argument and Python-environment orchestration failure records |
| `logs/` | Complete process and browser lifecycle outputs |
| `checks.json`, `evidence-freeze.json`, `cleanup.json` | Final verification, evidence freeze, runtime removal |

Replay scripts are in `docs/reviews/v08/ordinary-evolution-182/`. Native input and screenshots are captured through the real browser; the only measurement stylesheet lives in the document head.
