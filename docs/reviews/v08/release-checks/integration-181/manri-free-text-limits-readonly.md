# MANRI 17 free-text limits — read-only location audit

The minimal source change belongs in a new version 18. Frozen 17 and cold 180 evidence remain unchanged.

| Location in frozen 17 | Current behavior | Minimal next-version edit |
| --- | --- | --- |
| `index.html:72`, `#purpose` textarea | `maxlength="200"` silently limits native input | Remove this attribute |
| `index.html:73`, `#notes` textarea | `maxlength="5000"` silently limits native input | Remove this attribute |
| `index.html:74`, `#contact` input | `maxlength="200"` silently limits native input | Remove this attribute |
| `sw.js`, cache name | Version 17 cache namespace | Advance to version 18 |

`#name`, `#studio-name`, and `#studio-email` have no maximum length. The readonly inquiry output has no limit. The numeric people-count maximum is outside free-text behavior.

`app.js:23–38` retains complete record strings. Studio name/email trimming removes surrounding whitespace only. Reference normalization removes unknown/duplicate photo IDs while keeping their order. The import path retains both draft and saved records and their timestamps.

`app.js:196` shortens only the generated download filename (name 24 code points, purpose 32); the JSON, TXT, and email contents use full field values. The other `.slice()` operations format the ISO date or remove the URL hash prefix. No application field normalizer truncates purpose, notes, or contact.

No new arbitrary text limit or fallback layer is needed.
