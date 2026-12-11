# Kanso 512 — title wrapping and native search dates

Kanso 512 keeps the frozen 508 collection composition and green/ivory writing surface. It resolves two observed text-presentation findings with two existing source owners: the first English prefix at 1024px no longer leaves its delimiter on a separate line, and native search dates follow the application's selected language.

## Visible changes

At 1024×768, the existing prefix column is 144px instead of 128px. The first prefix remains 14px, the subject remains 20px, and the title's original characters and whitespace stay intact. The prefix occupies one line instead of two; the first row changes from 109.625px to 88.640625px. The excerpt remains aligned with the subject column. The rule is limited to the existing 761–1100px breakpoint.

The final fixed column also remains 144px during 200% text enlargement. The first trial used 9rem, which expanded to 288px and crowded the subject into a narrow column. The retained trial and its failure are documented in [FIRST-FAILURES.md](FIRST-FAILURES.md). In the final root-enlarged and fixed-root observations, the prefix is 28px and the subject 40px, the delimiter shares its line with text, and horizontal overflow is zero.

Native search now calls the existing `getFormatLocale()` in `CommandPalette.tsx`. With the same original query **雨天** and five results, Traditional Chinese displays **12月10日 上午09:01** where the browser-default formatter displayed **Dec 10, 09:01 AM**. The existing English language path displays **Dec 10, 09:01 AM**. Timestamps, the observed Asia/Taipei timezone, sorting, titles, excerpts, highlights, opening behavior and 16px/14px result typography remain equal.

## Actual measurements

| Measurement | Frozen 508 | Final 512 |
|---|---:|---:|
| Isolated delimiter lines, first prefix at 1024px | 1 | 0 |
| Prefix line count at 1024px | 2 | 1 |
| Prefix column width at 1024px | 128px | 144px |
| First row height at 1024px | 109.625px | 88.640625px |
| Prefix / subject font size at 1024px | 14 / 20px | 14 / 20px |
| Traditional Chinese search dates matching app locale | 0 / 5 | 5 / 5 |
| Original search results in the same order | 5 | 5 |
| Complete original title strings in order | 38 | 38 |

The first row remains 88.640625px at 1440px and 105.28125px at 390/320px. The initial matched normal-state run found all row heights and prefix line counts equal at those three widths. Fresh final-source primary frames and the final 320px overview retain the original title strings, order and zero horizontal overflow.

## Native operation and complete preservation

Pointer selection and keyboard Enter opened the original first note, whose full rendered body remained 715 characters. Returning restored the selected row's focus. The same partially scrolled sequence in **both** 508 and 512 returned from scroll position 52 at pointerdown to 0. The first strict scroll-restoration assertion failed; that observation remains false in the original receipt. It is reported separately from the passing focus, title, order and body comparisons.

The five-result native search sequence passed ArrowDown, Enter, opening the intended note, and returning in both Traditional Chinese and English. Its opened 425-character body remained equal. Both 200% collection modes passed keyboard opening and focus restoration, retained all 38 full title strings in order, and had zero horizontal overflow.

The final native Save-picker export used the same browser context as the original import and normal reload. Complete comparison preserved all 38 note records, 148 versions and their payloads, 26 media payloads and the one capture draft. The 25 attachment installation paths, sourceOrigins and exported_at changed as expected during native transport; all other compared values remained equal. The public receipt contains counts and boolean results; complete native archives and raw comparisons remain private.

Four fresh current-source frames show the original writing note at 1440/390px and the original collection at 1440/390px. Both writing frames retain the exact 1,594-character original. No continuation or reviewer-edited data is used for these primary images.

## Source and executed gates

- Frozen source: 573 regular files, 26,235,300 bytes.
- Changed owners: `src/components/CommandPalette.tsx` and `src/visual-direction-444.css`.
- Unchanged source files versus frozen 508: 571.
- Final normal TypeScript/Vite build: exit 0.
- Public helper: executed once, exit 0; all 573 reconstructed files matched the frozen source byte for byte.
- Author controller: exit 0; all eight owned process groups ended, ports 30640–30649 closed, X162 absent.

See [SOURCE-MAP.json](SOURCE-MAP.json), [REPRODUCE.md](REPRODUCE.md), [MATCHED-PAIRS.json](MATCHED-PAIRS.json), [BENCHMARK.json](BENCHMARK.json), and [CLOSURE.md](CLOSURE.md).

## Review attribution

Independent reviewer 509 assessed **frozen Kanso 508**: desktop first impression 8.0, phone first impression 8.5, willingness to try 8.5, daily-use inclination 8.5, and world-class finish 8.0 / No. Its original report remains [attached to 508](../kanso-final-cold-509/REPORT.md). This 512 author package records implementation, measured results and native operation without assigning a new product score.

## Evidence

- [Initial same-input normal-state measurements](../../../../evidence/v08/kanso-wrap-512/03-matched-wrap.json)
- [Native search operation and locale comparisons](../../../../evidence/v08/kanso-wrap-512/05-native-search-locale.json)
- [Retained first return and enlargement observations](../../../../evidence/v08/kanso-wrap-512/06-native-return-and-text200.json)
- [Final normal and 200% wrap observations](../../../../evidence/v08/kanso-wrap-512/07-final-wrap-and-text200.json)
- [Final normal build](../../../../evidence/v08/kanso-wrap-512/07-final-normal-build.json)
- [Complete native preservation](../../../../evidence/v08/kanso-wrap-512/11-complete-native-preservation.json)
- [Final search frames](../../../../evidence/v08/kanso-wrap-512/12-final-search-frames.json)
- [Fresh primary frames](../../../../evidence/v08/kanso-wrap-512/PRIMARY-FRAMES.json)
- [Executed full source reconstruction](../../../../evidence/v08/kanso-wrap-512/SOURCE-REPLAY.json)
