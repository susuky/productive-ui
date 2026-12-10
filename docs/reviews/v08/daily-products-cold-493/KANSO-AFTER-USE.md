# Kanso 490 — independent after-use review

## Decision

**I would use Kanso daily for the reading and writing work exercised here. I would correct the compact-list metadata collision before shipping this candidate as a fully polished release. The frozen 490 candidate does not yet earn my world-class judgment.**

The core journey worked well: I located the original and working copy, kept both open, read farther down at 320px, continued the working copy, reloaded, and returned to the original. The working copy's complete saved text and the original's complete unchanged text both matched their expected values.

| Dimension | Sealed first look | After actual use |
|---|---:|---:|
| Visual craft | 8.1 | 7.7 |
| Desire to try | 8.0 | 8.0 |
| Daily-use inclination | 7.8 | 7.9 |
| World-class judgment | 7.6 | 7.5 |

The [sealed first look](KANSO-FIRST-LOOK.md) remains unchanged. These scores express my own product judgment; no target score was supplied.

## Exact candidate and input

- Frozen source: `.artifacts/kanso-reading-490/source`
- Existing build: `.artifacts/kanso-reading-490/dist`
- Native input: `evidence/v08/kanso-overview-472/input-complete-workspace.zip`
- Launcher: `.artifacts/ordinary-refinement-443/handoff/launch-kanso.mjs`
- New recipient: `.artifacts/daily-products-cold-493/kanso-state`
- Origin: `http://127.0.0.1:30560`; companion API/preview port: `30561`
- Viewports used: 1440 × 900, 390 × 844, 320 × 568
- Candidate source, build, and formal product repository remained read-only.

## Useful work completed

The empty recipient initially showed the first-note entry. Through Settings → Import files I selected the supplied complete workspace. The interface reported 38 notes, 148 versions, 25 attachments, and one draft.

I used the December workshop notebook to locate **河岸修繕工作坊｜十二月計畫**. From the current-document menu, **開啟另一篇筆記** opened the search picker. Searching **河岸修繕** exposed the original and **河岸修繕工作坊｜十二月計畫 · 工作版** together with useful notebook and snippet context. Selecting the working copy left two documents open.

I read the complete source text, then continued farther down the document at 390px and 320px. The two-document popup remained readable at 320px. I appended this practical next-step paragraph through the editor:

> 十二月十日接續：開場前由佩如推空推車走一次西側入口，記錄最窄轉角；Leo 在 09:10 回報等待人數，達六人時請 Mei 啟動十分鐘保養示範，並在收尾時比較重複提問次數。

After reloading, I used the document popup to return to the original.

| Full-text observation | Result |
|---|---|
| Working copy before edit | 1,594 characters, including line breaks |
| Expected continuation | Original full text + two line breaks + the exact paragraph above |
| Working copy after reload | 1,682 characters; exact equality with the complete expected text |
| Original after returning through the popup | 1,594 characters; exact equality with its complete baseline |
| Original editor DOM difference | Only an empty `style=""` attribute on a trailing editor widget; the document text and content structure were unchanged |

The private record retains complete baseline, edited, and reloaded text. The public receipt states the bounded comparisons and their outcomes.

## What improved my daily-use judgment

**The two-document flow is practical.** The ordinary-language “Open another note” action leads directly to a useful picker. I did not need to discover a special tab gesture or a hidden keyboard shortcut. Both titles remained present after reload.

**Reading at 320px is strong.** The large section headings give clear landmarks while paragraph width and line spacing remain comfortable. The header continues to identify the working copy while scrolling. The text remains the main content of the screen.

**The editing surface protects the writing space.** Focusing the document replaces the bottom navigation with the compact formatting toolbar. I could continue a long document without losing the text area to repeated labels or large surrounding panels.

**The saved work returned accurately.** The entire new working-copy text was present after reload. Returning to the original produced its complete unchanged baseline. That result made the similar-title workflow feel dependable.

## Concrete weakness: compact list metadata collides with its separators

The first live desktop screenshot exposed a state absent from the fixed full-width overview images: **All notes beside an open document**. Several two-line titles leave notebook/time metadata on top of the separator.

- First observation: [original live screenshot](../../../../evidence/v08/daily-products-cold-493/screens/kanso-overview-desktop.png)
- Repeated through the same ordinary list/document flow: [compact-list confirmation](../../../../evidence/v08/daily-products-cold-493/screens/kanso-compact-list-confirmed-desktop.png)
- Viewport: 1440 × 900
- Initial route: `/?view=list&scope=all&note=248070a7-c870-4b91-ae22-f84eb4868485`
- First confirmed row: bottom at 143px; metadata extends from 129px to 145.796875px.
- Second confirmed row: bottom at 230px; metadata extends from 216px to 232.796875px.
- Third confirmed row: bottom at 317px; metadata extends from 303px to 319.796875px.

This is a visible finishing defect in a routine navigation state. It weakens scan quality precisely when several similar documents need differentiation. The useful repair is to make the compact row reserve the actual space needed by a two-line title plus metadata, then check that same list state again.

## Smaller interaction deduction

The mobile writing state hides the small “Synced” button that is visible while reading. I initially waited for that reading-state button after editing and the driver timed out. The text subsequently reloaded exactly.

A compact save-status cue that remains intelligible during writing would make the state easier to assess. Keep it within the existing header or editing toolbar so it costs no extra row.

## Driver failures retained

1. The first original-note locator used the exact title and matched both a note-list button and an already-open tab. The tool raised a strict-mode error before a click. I scoped the next action to the visible note-list row.
2. A wait for the reading-state “Synced” button timed out while the mobile writing state was active. I retained the first observed screen, then reloaded and compared the entire text.

Both raw failures remain in the private controller log. Neither failure was erased or replaced by a later pass.

## Selected visual evidence

- [Reading farther down at 320px](../../../../evidence/v08/daily-products-cold-493/screens/kanso-reading-320-lower.png)
- [Two open documents at 320px](../../../../evidence/v08/daily-products-cold-493/screens/kanso-two-open-320.png)
- [Continued working-copy text](../../../../evidence/v08/daily-products-cold-493/screens/kanso-first-post-edit-save-state-320.png)
- [Working copy after reload](../../../../evidence/v08/daily-products-cold-493/screens/kanso-working-reloaded-320.png)
- [Original returned through ordinary navigation](../../../../evidence/v08/daily-products-cold-493/screens/kanso-original-returned-320.png)

## Actionable product deductions

1. Preserve the quiet reading typography and the small two-document popup. They directly support the work.
2. Correct compact-list row sizing before adding more overview decoration or controls. This is a real ordinary-use defect.
3. Give writing a compact, persistent save-state cue.
4. Continue judging similar-document navigation using real long names, a preserved original, a working copy, and a return after reload. The identity task is more revealing than an empty or single-note screenshot.
