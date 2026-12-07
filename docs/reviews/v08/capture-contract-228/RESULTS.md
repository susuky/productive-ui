# Preserve complete text in captured HTML

The shipped capture helper at commit 8465a175e681837f22f9c0ebaff04f035299803d lost an initial line feed when its HTML was reopened. The real browser roundtrip reproduced seven affected cases; the corrected helper preserves all eleven complete input values.

| Actual operation | Before | Candidate |
|---|---:|---:|
| Live textarea/pre/listing values match the declared full input | 11/11 | Same operated page |
| Capture → write screen.html → reopen in Chrome | 4/11 exact | **11/11 exact** |
| Nested code inside pre | Exact | Exact |
| Whole owned browser closed after verification | Yes | Yes |

The affected inputs cover one/two leading line feeds, an otherwise empty textarea, Chinese and punctuation, and direct text in pre/listing. The nested-code case verifies that a leading line feed inside a child element is kept without adding another one.

The patch compensates only for the HTML parser's initial-LF rule. It leaves the live page unchanged, preserves the original full values, and writes the compensated clone. The initial capture PNG and the reopened HTML were inspected separately.

## Reproduce

Run from the repository with Playwright installed:

```sh
node docs/reviews/v08/capture-contract-228/roundtrip.mjs
```

The runner loads the frozen before and candidate modules, fills native fields, captures both from the same page, reopens their actual HTML files, and records every full expected/observed value. It closes its own Chrome instance.

- [Full roundtrip report](../../../../evidence/v08/capture-contract-228/roundtrip-report.json)
- [Declared inputs](../../../../evidence/v08/capture-contract-228/expected-values.json)
- [Before reopened image](../../../../evidence/v08/capture-contract-228/before/roundtrip/reopened.png)
- [Candidate reopened image](../../../../evidence/v08/capture-contract-228/candidate/roundtrip/reopened.png)
- [Before module](../../../../evidence/v08/capture-contract-228/before/capture-design.mjs)
- [Candidate module](../../../../evidence/v08/capture-contract-228/candidate/capture-design.mjs)

The Phase 2 review remains a sealed source-level finding. These runtime results are a separate implementation record.

Source: [WHATWG HTML, serializing HTML fragments](https://html.spec.whatwg.org/multipage/parsing.html#serialising-html-fragments).
