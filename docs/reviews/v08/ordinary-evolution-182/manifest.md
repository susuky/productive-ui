# MANRI 182 source manifest

## New frozen source

`docs/studies/plain-brief-photography/refinement-18/` contains the complete seven-file source from 17:

| File | Difference |
| --- | --- |
| `index.html` | Remove exactly three maxlength attributes: purpose 200, notes 5000, contact 200 |
| `sw.js` | `manri-refinement-17-v1` to `manri-refinement-18-v1` |
| `app.js` | Complete bytes unchanged |
| `offline.js` | Complete bytes unchanged |
| `evolution.css` | Complete bytes unchanged |
| `owner-config.js` | Complete bytes unchanged |
| `credits.html` | Complete bytes unchanged |

Shared style, photo, font and licence assets remain referenced at the existing relative depth. Source preimages and postimages are in `evidence/v08/ordinary-evolution-182/source-before/` and `source-after/`.

## Canonical and public files

- `docs/studies/plain-brief-photography/index.html`: three input attributes removed, canonical app/style query advances to182; metadata preserved.
- `docs/studies/plain-brief-photography/sw.js`: canonical cache18, matching query references; all existing asset paths preserved.
- `docs/work/index.html`: MANRI screenshot reference and its intrinsic dimensions updated, descriptive alt retained in equivalent natural wording.
- `docs/work/assets/manri18.jpg`: exact 1440×900 actual final18 screenshot. No editing or generated substitute.

Current canonical preimages were compared with integration181's complete postimages before modification. Canonical/public snapshots and the exact minimal patch are retained.

## Ownership

No edits to frozen17 or earlier versions, cold180, sealed review scores, Skill, catalog product-data.js, cases index, root README, actual applications, backend/configuration, database or Git. No hashes, checksums, fingerprints, or added validation framework were introduced. The replay uses the existing Playwright environment and native controls.
