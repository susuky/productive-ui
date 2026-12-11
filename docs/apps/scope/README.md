# Scope

Work, pricing and a client-ready proposal in one place.

[Open Scope](https://susuky.github.io/productive-ui/apps/scope/) · [繁體中文](README.zh-TW.md)

## Original brief

> 我接案時常要把功能、交付項目、費用與排除項目整理給客戶。做一個我可以直接打開使用的工具，調整項目與數量/單價、分組、標記可選項，清楚看到總額、編輯客戶與有效期限、儲存不同提案、複製提案、列印成乾淨提案，匯出及匯入JSON以便換電腦接續。繁中與英文使用者都能用，不需登入或付費服務，手機可操作。

An independent freelancer needs to organize deliverables, grouped pricing, optional work and exclusions; edit client details and dates; keep and duplicate proposals; print a clear client document; and move the entire workspace between computers with JSON. It must work in Traditional Chinese and English, on phones, with no account or paid service.

## Use

1. Create a proposal or try the original example. Edit the title, client, expiry date and deliverables directly. **Details** holds both parties' contact information and the proposal date.
2. Add groups and items, then set quantity and unit price. An item can be **Included**, **Optional**, or a **Selected option**. The proposal total includes the first and third.
3. Use each group or item's menu to reorder, move or delete. **Undo deletion** restores the latest deletion, including after a reload.
4. **Proposals** opens your saved documents. The top menu offers new, duplicate, delete, import and export. A duplicate can be edited independently.
5. **Client preview** shows the full proposal. **Print / PDF** opens browser printing, including Save as PDF. The document includes parties, dates, item details, option labels, totals, exclusions and payment terms.
6. Export all proposals as JSON and import that file on another computer. The confirmation shows how many proposals will be added or updated.

Switch the interface between English and Traditional Chinese at any time. USD and TWD identify the proposal's display currency; switching currency keeps the entered numbers.

## Data and offline use

Edits save immediately to this browser's `localStorage`, under `scope.workspace.v1`. A JSON export contains every proposal, the selected proposal, interface language and latest deleted record.

Imports merge by proposal ID: matching IDs update, new IDs are added, and unrelated existing proposals remain. An empty workspace also restores the imported language and deleted record. The entire file is checked before changing the workspace. A failed save keeps the draft visible and offers retry and export.

After one successful load over HTTPS or localhost, the app caches its own files. You can close the browser, return offline, edit, reload and export. Each origin, browser and browser profile has its own storage; use JSON to transfer data.

No account, paid service, API or external font request is used. The example brands, contacts and prices are original fictional content.

## Data model

Workspace `version: 1`:

```text
Workspace
  app: "Scope", version: 1, locale: "en" | "zh-Hant"
  selectedId: proposal ID | null
  proposals: Proposal[]
  lastDeleted: null | { kind, index, record, proposalId?, groupId? }

Proposal
  id, title, summary
  clientName, clientContact, authorName, authorContact
  issueDate, validUntil: YYYY-MM-DD | ""
  currency: "TWD" | "USD"
  exclusions, notes
  createdAt, updatedAt
  groups: { id, name, items: Item[] }[]

Item
  id, name, description
  quantity, unitPrice: nonnegative number
  mode: "included" | "optional" | "selected"
```

Each line is quantity × unit price, rounded to two decimal places and summed as integer cents. Unselected optional work has its own subtotal.

## Run and verify

From the repository root:

```sh
npm run serve
```

Open the displayed localhost address with `/apps/scope/`.

Run the repeatable browser journey:

```sh
node scripts/verify-scope.mjs
```

The script starts a temporary local server and Playwright. It closes the server and browsers and removes temporary browser profiles when finished. It covers empty/new/edit/reload, optional pricing, grouping and ordering, independent duplicates, persistent deletion and restoration, two full JSON transfers into empty browsers, import and storage failures, a real PDF, a cold offline return, 320px/390px layouts, both sides of CSS breakpoints, and two 200% text enlargement modes. It uses the existing axe and Productive UI checks.

To refresh the public preview:

```sh
SCOPE_CAPTURE=1 node scripts/verify-scope.mjs
```

On success, this writes `docs/apps/scope/preview.jpg`. Set `SCOPE_EVIDENCE_DIR=.artifacts/scope-evidence` to retain temporary review screenshots.
