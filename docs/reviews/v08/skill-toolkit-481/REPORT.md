# Skill 481 — acquired launcher permissions

**481 preserves upstream executable bits when acquiring a production package.** The frozen candidate contains **68 files, 797,296 bytes**. Only scripts/design-catalog.py changes from frozen 476; the other **67 complete files are byte-equal**. The change adds three lines to production_kit(): read the ZIP member's executable bits and add them to the created file's current mode. [Exact source map](SOURCE-MAP.json).

## Observed operation

The real 476 and 481 production_kit functions consumed the **same current official Impeccable ZIP**. All **64 upstream package files** retained identical complete bytes. Generated SOURCE.json acquisition timestamps were excluded from that package-byte comparison.

| Original shell launcher | Before: 476 | After: 481 |
| --- | --- | --- |
| Extracted mode | 0600 | 0711 |
| Launcher bytes | 15,173 | 15,173 |
| Direct --help invocation | PermissionError, errno 13 | Exit 0; Usage printed |
| After output | — | 1,920 stdout characters; 0 stderr characters |

The after invocation used the intact official shell launcher and the existing official engine through IMPECCABLE_BIN. Its recorded --version output was **4.13.1**. Python parsing passed. The enclosing validation completed at exit 0, and its own generated import cache was removed. [Operation receipt](../../../../evidence/v08/skill-toolkit-481/DIRECT-LAUNCH.json).

The first checker incorrectly required live to appear in top-level help even though that after invocation had already exited 0. Its failed assertion and original output remain retained; the corrected observation checks the actual Usage output. [First failures](FIRST-FAILURES.md).

## Publication and attribution

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) selects the complete 68-file candidate, five safe documents including the manifest, and the direct-launch receipt: **74 exact public files**. The downloaded ZIP, original launcher copies, extracted packages, engine installation, acquisition/verification harnesses and raw logs remain private.

Reviewer 479's source-adoption decision stays attached to **frozen 476**. Its Kanso 472 result stays **image-only, 7.6/10, world-class No**. This record adds the narrowly operated 481 permission fix and assigns no new source-adoption score or product grade. [Original source review](../kanso-cold-479/SOURCE-REVIEW.md) · [Original product scope](../kanso-cold-479/PRODUCT-FIRST-SCOPE.md).
