# Kanso 485 — retain the note identity while reading

## Result

Frozen 485 keeps both the original workshop note and its working version identifiable in the compact phone header. The title can wrap to two lines inside the existing **53 px** header. All four tested original/working-note combinations at **390 and 320 px** show their full titles. Two CSS source owners change over frozen 480; the other **571 of 573 files** retain their complete bytes. [Source map](SOURCE-MAP.json).

The original and working notes use the same complete 38-note input, imported into an empty state. The original list identity fields remain exact. At 320 px, the original title previously needed 182 px within 148 px, and the working title needed 235 px. Both final title elements have client and scroll widths of 148 px with two visible lines. At 390 px the working title now fits in two lines within 218 px. The header height stays 53 px. [Final identity comparisons](../../../../evidence/v08/kanso-identity-485/04-reading-identities-final.json).

These pairs inspect the note identity after native document scrolling. Each record retains its actual scroll position; the full original and working documents remain the real native content.

## Reduced motion and native actions

The actual documented Skill 486 collector was run against the native mobile-navigation dialog. Under the reduced-motion preference, the recorded backdrop animations change from **1 to 0**. Under no preference, the normal **220 ms** backdrop animation remains **1 to 1**. The settled reduced-motion backdrop remains visible. [Native motion receipt](../../../../evidence/v08/kanso-identity-485/05-native-motion.json).

Actual headed Chrome changed **1440 × 900 / DPR 1 → 720 × 450 / DPR 2**. The final relevant native action was focused and reachable, Escape closed the menu and returned focus, and the complete 1,594-character reading text remained available. [Native 200%](../../../../evidence/v08/kanso-identity-485/NATIVE200.json).

## Source, build and selected frames

The owner build exited **0**. The public helper reconstructed all **573 files** and compared every complete file with the frozen candidate: all equal. [Owner build](../../../../evidence/v08/kanso-identity-485/03-owner-build.json) · [Public replay](../../../../evidence/v08/kanso-identity-485/SOURCE-REPLAY.json).

The actual selected-source primary images cover writing and the complete collection at 1440 and 390 px, all with zero horizontal overflow. [Primary frames](../../../../evidence/v08/kanso-identity-485/PRIMARY-FRAMES.json).

[FIRST-FAILURES.md](FIRST-FAILURES.md) retains the first overridden selector and the measured header baseline. [REPRODUCE.md](REPRODUCE.md) gives the complete public source chain. [PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) names the two CSS owners, aggregate receipts and final images. Independent reviews identify their exact candidate; the 480 first/product grades remain associated with 480.
