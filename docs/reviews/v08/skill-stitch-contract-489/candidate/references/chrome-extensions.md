# Build and prepare a Chrome extension

Routes: [Choose the surfaces](#choose-the-surfaces-and-state-owner) · [Current materials](#read-the-selected-current-materials) · [Build and operate](#build-and-operate-the-real-extension) · [Store preparation](#prepare-and-maintain-chromewebstoremd)

## Choose the surfaces and state owner

Read the existing manifest, extension entry files, supported Chrome version and the person's browser task. Use Manifest V3. Choose the smallest useful combination:

| Surface | Use it for | State to preserve |
|---|---|---|
| Action popup | A quick capture, choice or status | Save the person's input through the extension's data owner before the popup closes; restore it when reopened. |
| Side panel | Reading or editing alongside a page | Preserve the selected object and draft across intended tab changes, panel closure and reopening. |
| Content script | The requested interaction with an allowed page | Keep page-derived data separate from extension UI state; send the specific result through the existing message boundary. |
| Extension service worker | Extension events and background coordination | Register listeners at top level; reconstruct needed state from storage when each event arrives. |

Implement the actual entry gesture. An action with `default_popup` opens that popup; `action.onClicked` serves an action without a popup. A side panel needs a working open action. With both surfaces, resolve the relevant window or tab while opening the popup, then call `sidePanel.open()` from its visible button's user gesture. For a panel-led extension, use the current `setPanelBehavior({ openPanelOnActionClick: true })` contract.

Choose permissions from the task. A user-invoked capture can use `activeTab` for its temporary host grant; that grant also exposes the tab URL and title. An always-available panel that operates on other sites needs the actual relevant host permissions or an in-context optional grant. Trace each permission to the feature that uses it. Read the current [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) and [Side Panel API](https://developer.chrome.com/docs/extensions/reference/api/sidePanel) rules before choosing the trigger and minimum supported version.

## Read the selected current materials

Keep extension references beside the existing Modern Web Guidance tools. The maintained [Chrome Extensions entry](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/chrome-extensions/SKILL.md) identifies the specialist pack. Fetch only the files needed for this task, retaining relative paths and its Apache-2.0 license:

~~~sh
extension_sources=".tools/modern-web-guidance/chrome-extensions"
extension_origin="https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/skills/chrome-extensions"
for source_file in references/extensions/permissions.md references/extensions/service-worker.md references/extensions/message-passing.md references/extensions/storage.md
do
  mkdir -p "$extension_sources/$(dirname "$source_file")"
  curl --fail --location "$extension_origin/$source_file" --output "$extension_sources/$source_file"
done
curl --fail --location "https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/LICENSE" --output "$extension_sources/LICENSE"
~~~

Add the selected paths below to the same acquisition loop, then read them. Keep their URLs and read date in the existing task note.

| Work in this extension | Selected path under the pack |
|---|---|
| Popup / panel | `references/extensions/popup-ui.md`, `references/extensions/side-panel.md` |
| Page interaction | `references/extensions/content-scripts.md` |
| Icons / options that render images | `references/extensions/icons.md` |
| Capture, identity, user scripts, DevTools, rules or context menus | The matching current entry's reference; read the API's current version and permission contract. |
| Store preparation | `references/webstore/chromewebstore-template.md`, `privacy-policy.md`, `review-checklist.md`, `store-listing.md`, all in `references/webstore/` |

Use current Chrome API documentation to resolve version-sensitive details in a recipe. In particular, [worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle) determines actual restart behavior, and [messaging](https://developer.chrome.com/docs/extensions/develop/concepts/messaging) determines asynchronous response support for the project's Chrome range.

## Build and operate the real extension

Create every referenced HTML, script and image. Keep extension scripts in bundled files and bind events from JavaScript. Create correctly sized icon files when icons are included. Keep any retained dependencies and assets within the extension's build output.

Use `chrome.storage.local` for local durable work, `sync` when the product calls for account synchronization, and `session` for state that should survive a worker restart within the browser session. Keep durable writes with the owning action. Use alarms for scheduled work; register their handlers before asynchronous setup. An open message port is not the persistence mechanism. When supporting asynchronous callback responses across Chrome versions, return literal `true` from the message listener and complete its `sendResponse`.

Load the unpacked build in the task's owned Chrome profile. Measure the computed body and editable-control font sizes in the actual popup and native side panel before tuning spacing; inherited host defaults can shrink the text. Set the intended readable size through the extension’s typography owner, then inspect the same surfaces again. Operate it through its actual toolbar action, popup button and panel entry; capture the extension UI in context. Use a page within the intended permission scope. Complete the principal action, close and reopen the popup, switch the relevant tabs, reopen the panel, and continue the saved object. Inspect the extension and worker errors after that journey.

For work owned by the worker, let it become inactive or stop that worker through the available extension tooling, then trigger the next real event. Confirm the saved work and the next action survive. Repeat a whole-browser restart when browser persistence changed. Exercise a denied/revoked permission or a restricted page when the feature reaches those states, keeping the recovery beside the attempted action. Use the existing accessibility and viewport passes on the extension surface at its actual available size.

## Prepare and maintain CHROMEWEBSTORE.md

For store preparation, read the acquired official template and create `CHROMEWEBSTORE.md` at the extension project root. Populate it from the implemented manifest, source, observed network/storage behavior and rendered UI:

- Store name, short and detailed descriptions, single purpose, category and language.
- A specific user-facing reason for every permission and host scope.
- Data collected, local retention, synchronization or transmission, third parties and deletion behavior.
- Actual privacy-policy and support locations, publisher/contact details from owner configuration, and the chosen distribution.
- Real asset filenames and dimensions, current screenshots of the working extension, version history and release state.

Describe what the person can do in listing copy. Keep technical permission reasoning in its own template section. Treat local storage and off-device synchronization according to their actual data flow. Record any owner-supplied submission item still needed as an actionable field in the document.

After a user-facing, permission, data-use or asset change, update the affected sections and version history together. Run the selected review checklist against the build and document. When a release package is requested, package the extension's runtime output and required notices; leave development tools, credentials, review evidence and `CHROMEWEBSTORE.md` in the project. Open the packaged build in the same target browser before reporting it ready.

Deliver the working extension path, ordinary entry, exercised journey and the prepared store document. Record submission or publication only after that action actually completes.
