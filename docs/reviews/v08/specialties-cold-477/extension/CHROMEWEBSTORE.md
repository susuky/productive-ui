# Chrome Web Store Listing — Margin — Research Notes

Last updated: 2026-12-10

## Store listing

**Extension name:** Margin — Research Notes

**Short description:** Save a research tab with a note. Find, edit and revisit your sources in a side panel, with everything kept on your device.

**Detailed description**

Keep the thought with its source.

Margin saves the page you are researching together with your own note. Open its toolbar popup, write what matters, and save. Your note stays with the source title and link.

Find a saved item by its title, source or any word in the note. Open it in the side panel to read beside your current page, follow its source, edit its title or note, or delete it. Unfinished notes are kept when you close the popup or panel, and saved work remains after you restart Chrome.

GET STARTED
1. Pin Margin in Chrome's Extensions menu.
2. Open a research page and click Margin.
3. Add your note and choose Save to notes.
4. Choose Notes to open your collection in the side panel.

You can also open the capture popup with Ctrl+Shift+Y on Windows/Linux or Command+Shift+Y on macOS. Chrome lets you change the shortcut at chrome://extensions/shortcuts.

Your saved pages, notes and drafts stay in this Chrome profile on your device. Margin has no account, analytics, advertising, remote code or third-party data service. It reads the current page's title and address when you invoke capture; it does not record your browsing history.

Version 1.0.0: local tab capture, draft recovery, full-text search, side-panel reading and editing, and confirmed deletion.

**Category:** Productivity  
**Single purpose:** Save a research tab together with a personal note and manage that local source-note collection.  
**Primary language:** English; notes accept Unicode text, including Traditional Chinese.

## Graphics and assets

| Asset | Dimensions | File | State |
|---|---:|---|---|
| Store icon | 128 × 128 PNG | icons/icon-128.png | Created |
| Toolbar icons | 16 × 16, 32 × 32 PNG | icons/icon-16.png, icons/icon-32.png | Created |
| Extension icon | 48 × 48 PNG | icons/icon-48.png | Created |
| Capture in Chrome | 1280 × 800 PNG | store-assets/capture.png | Captured from working Chrome extension |
| Collection and editor in Chrome | 1280 × 800 PNG | store-assets/panel.png | Captured from working Chrome extension |

Screenshots use the working extension with an original demonstration research article and original notes. No private user input is included.

## Permissions justification

| Permission | Reason |
|---|---|
| activeTab | When the user invokes Margin's toolbar action or shortcut, read that tab's title and URL to attach the note to the current source. |
| storage | Keep saved titles, source URLs, note text, pending drafts, selection and collection search state on the device across popup/panel closure and browser restart. |
| sidePanel | Let the user find, read, edit and delete saved source notes alongside a webpage. The popup's Notes button opens it. |

No host permissions, content scripts, browsing-history permission, tabs permission, analytics permission or network service is requested. Minimum Chrome version: 116, for the user-invoked side-panel opening API.

## Privacy and data use

Margin stores selected source URLs, source titles, user-entered notes, creation/edit times and draft/UI state locally in this Chrome profile. The publisher receives none of this information. The extension makes no network requests and uses no third-party service.

| Data | Stored locally | Sent off-device | Purpose |
|---|---|---|---|
| Selected page URL and title | Yes | No | Identify and reopen the source chosen by the user |
| User-entered note and edited title | Yes | No | Save, search, read and edit the person's research note |
| Pending note drafts and caret position | Yes | No | Continue an unfinished capture or edit |
| Selected note and search text | Yes | No | Restore the collection's working state |
| Account, authentication, analytics, advertising identifiers | No | No | Not used |
| Page body, screenshots, browsing history beyond selected saved URLs | No | No | Not used |

User-entered notes can contain information the person chooses to write; Margin does not classify, transmit or sell that content. Deleting an item removes its saved record and matching drafts. Uninstalling Margin removes its Chrome extension storage. Local browser/profile backups are controlled by the device owner.

Data-use certifications supported by this implementation:
- Data is not sold to third parties.
- Data is used only for the source-note collection.
- Data is not used for creditworthiness or lending.

## Privacy policy and support

Prepared policy: PRIVACY.md and privacy.html.

Submission fields for the owner:
- Publish privacy.html at a stable public HTTPS location and enter that exact policy URL.
- Enter the publisher name shown on the developer account.
- Enter a monitored contact email.
- Enter the support URL or support email.

These owner details are intentionally actionable submission fields; no identity or contact address has been invented.

## Distribution

Planned first release: Unlisted, all regions. Local unpacked build supplied for review. No external submission has been made.

## Developer information

| Field | Owner action |
|---|---|
| Publisher name | Enter the publishing account's name |
| Contact email | Enter a monitored email address |
| Support location | Enter the chosen support URL/email |
| Homepage | Optional; enter the product's public page if desired |

## Version history

| Version | Date | Change | Release state |
|---|---|---|---|
| 1.0.0 | 2026-12-10 | Popup capture, durable drafts and notes, searchable side panel, editing and confirmed deletion | Prepared locally; native browser verification complete |

## Review notes

Manifest V3. All runtime scripts and icons are bundled. Source code is readable. Chrome 159.0.8154.6 has operated the actual toolbar popup and side-panel opening. First capture retained a complete 1,803-character mixed-language note across popup closure. Continued work reached 2,661 characters and remained exact after worker stop/restart, a full browser restart, further editing and reload. Real full storage retained the entire draft and recovered through the same Save action after space was available. Search, confirmed deletion, deletion cancellation, restricted-page recovery, native Undo/Redo, Tab/Shift+Tab/Enter/Space and 320–390 px layouts were operated. Root and fixed-root 200% text modes kept full values and reachable Save controls. Final automated accessibility checks returned no WCAG A/AA violations on the tested popup and panel states.

No rejection history or prior store submission exists for this build.
