# Reproduce Skill 486

## Complete package

The candidate/ directory contains the complete 68-file Skill. [PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) lists every source file and the selected public evidence. Copy the candidate directory into a new Skill destination while retaining its internal paths, agents metadata, assets, data and licenses.

For the repository's eventual shipping copy, the exact source-to-root mapping is [FINAL-SKILL486-INPUT.json](../release-checks/current-refinements-456/FINAL-SKILL486-INPUT.json). It records all 68 source paths, destination paths and byte lengths. It selects candidate 486 and keeps the 476, 481 and original product reviews attached to their own sources.

The three changed references are:

- references/interface-mechanisms.md
- references/component-labs.md
- references/chrome-extensions.md

The other 65 files retain their complete bytes from candidate 481. [SOURCE-MAP.json](SOURCE-MAP.json) includes the exact before/after edits. The executable-permission repair in scripts/design-catalog.py carries forward unchanged.

## Replay the documented mechanism observation

Use the frozen Kanso 480 source and complete input described in [native-finishing-480/REPRODUCE.md](../native-finishing-480/REPRODUCE.md). Start a separate native runtime and open its ordinary mobile navigation at the recorded 390 × 844 viewport.

Read the JavaScript block in candidate/references/interface-mechanisms.md directly. The recorded run extracted that exact block, supplied the actual dialog selector, and executed it on the opened native dialog. The selector was dialog.modal.mobile-navigation.

Run the same documented block from candidate 481 against that same native state for the before comparison. For each motion preference, open the real dialog, collect the actual samples during its reveal, and retain sampledAt, elapsed time, document visibility, focus, computed layers and native animation timing. The recorded preferences were no-preference and reduce.

The existing [MECHANISM-REPLAY.json](../../../../evidence/v08/skill-observations-486/MECHANISM-REPLAY.json) contains the executed result: computed backdrop layers 0 → 1, three samples for each preference, and a 220 ms backdrop animation in the first reduced-motion sample. Its later samples contain the settled backdrop. Preserve these actual intervals when describing the mechanism.

## Other reference revisions

The component and Chrome guidance comes from reviewer 477's completed real tasks. Its [results](../specialties-cold-477/RESULTS.json) and [authoring report](../specialties-cold-477/AUTHORING-REPORT.md) identify the native extension, complete text preservation, actual component states, ambient-request recovery and per-state scroll repair. Their original candidate is 476.

The already operated launcher result stays under [Skill 481](../skill-toolkit-481/REPRODUCE.md). Its original official package, extracted launcher and installed engine remain private tool material. The public 486 package includes the self-authored source and selected aggregate receipt.
