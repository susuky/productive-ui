# Patchsheet author checks

[Desktop](preview.jpg) · [390 × 640](phone.jpg) · [320 × 480](short.jpg) · [Browser replay](https://github.com/susuky/productive-ui/blob/main/research/design-intelligence/patchsheet-product/replay.mjs)

These are author checks on the static app, run on 15 December 2026 UTC with Chromium 159.0.8154.6 and Playwright. The phone runs use touch emulation. The [starting list](example.csv) contains 12 Night Relay inputs and eight Low Tide inputs. The screenshots show a saved change to channel 03's source and an active V7 selection with V7 S typed as the replacement.

## File handoff

The replay compares complete native downloads using Python's CSV reader, independent of the editor's reader and writer. The three viewport runs check 16 downloads each. A cold restart and storage exercise checks four more.

- **Two sets.** Exempt 12 from V7, type VX 9 and apply it to 03, 07 and 10. Undo that batch. Change Low Tide's 06 source, microphone and stand. Reload offline and redo the first batch after an unchanged save. Both sets keep their own corrections.
- **Four interleaved sets.** The [crew file](https://github.com/susuky/productive-ui/blob/main/research/design-intelligence/patchsheet-product/crew.csv) changes the header order and adds three columns. The replay prepares it with CRLF line endings and a UTF-8 byte order mark. It checks the four separate stage, artist and time combinations, repeated channel 0003, punctuation, multiline cells, Unicode and leading and trailing spaces.
- **Continue in a clean browser.** Open the actual edited file in a fresh context. Export and compare every cell. Change a source on the Deck stage, reload, compare again, undo and compare against the received file. A stand correction on another stage kept its source's original embedded CRLF.
- **Failure and recovery.** Missing and repeated headers, an incomplete row and an open quote left the working document intact. Declining a valid replacement preserved edits. A separate browser process with an empty profile imported the 320 px download, replaced three custom microphones and closed. Another process reopened that profile offline and undid the replacement. The editor could still export after a simulated browser storage write failure, and the next successful save kept both corrections after reload.

## Working space and controls

The portable meter used `.desk`, `.row` and `.source` at the top of the sheet. Complete rows fit the viewport and passed the meter's 5 × 5 pointer sample. The enlargement helper doubled the measured text sizes with and without enlarging the root. The page had no horizontal overflow in these runs. The microphone rack itself scrolls horizontally when required.

| Viewport | Normal | 200% including root | 200% fixed root |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 12 | 6 | 6 |
| 390 × 640 | 8 | 3 | 3 |
| 320 × 480 | 4 | 1 | 1 |

The replay checked selection by touch, Space, Enter, native field Undo and Redo, saved-action shortcuts, and backward navigation from 08 to 01. It tested each focus target against its actual hit point and row bounds. Changing the selection and typing a replacement left the first row in place. A desktop selection of 05 and 12 remained visible by number after resizing to 320 × 480.

The rendered audit and axe reported zero findings in the tested initial, set picker, single-input editor, batch and selection-detail states. [First failures and fixes](https://github.com/susuky/productive-ui/tree/main/research/design-intelligence/patchsheet-product/) are recorded separately from the [original prototype](https://github.com/susuky/productive-ui/tree/main/research/design-intelligence/patchsheet/).

Run `node research/design-intelligence/patchsheet-product/replay.mjs` from the repository root with the project's Playwright dependencies, Chromium and Python 3 installed. The replay starts its local server, closes the browser and writes downloads and observations under `.artifacts/design-intelligence/patchsheet-product/`.
