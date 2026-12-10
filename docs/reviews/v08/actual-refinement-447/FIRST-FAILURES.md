# Retained first failures

Baseline immediate reload lost the Grip edit: grip-immediate-reload-baseline.json. Initial native replay had an old dialog listener and the controller exited1; recovery/saved-values.json preserves actual saved values. Qualified replay: grip-reload-qualified.json, one Stay cost.

Early workstate frames used an old live document until full reload; use settled-workstate frames for451. First state-aware Plans320 put New on a second row; state-ready and later freeze frames correct it. First state-aware Today320 hid disclosure text with1px clipping; final/freeze frames make it visible.

First menu keyboard test reached global More; qualified test found Escape failure, then keyboard-next.json records the fix. Text200 Grip root first overflowed12px and clipped a date; grip200-qualified.json is the repaired state. Native52 first parser ran before the already-started save completed;53 observed the same file, never a second Save. Typecheck56 used an absent app config;57 uses a discovered actual config.

Transport timeouts and all command-failed captures remain in evidence.
