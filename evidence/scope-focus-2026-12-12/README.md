# Scope focus correction

The release gate exposed a real input race in Chromium159: a deferred focus after Add item moved focus from Unit price back to Name. The value400 was appended to Launch support; the rate stayed0 and the visible total stayed USD59.85. before.json preserves the input/focus event trace. The same immediate Chrome152 journey completed correctly; the defect depended on frame timing.

New proposal, duplicate, new group and new item now focus the just-rendered control synchronously. No delayed focus can steal the user's next input. The existing complete Scope browser suite passed14 journeys, including prices, invalid corrections, reload, two clients, full JSON transfer, 200% text, short-phone keyboard access, offline restart and real PDF output. See [verification.json](verification.json). The verbose command output remains in [the archived log](https://github.com/susuky/productive-ui/blob/2fe404fe7/evidence/scope-focus-2026-12-12/verification.log). replay.mjs repeats the original input sequence; optional argument chrome selects Chrome152.

The service-worker cache version changes so the fixed code is available offline after update.
