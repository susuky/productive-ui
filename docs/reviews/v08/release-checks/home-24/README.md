# Home 24 — recover writing and give the document room

Home 23 lost an unsaved new document on reload. Its phone editor also placed workspace navigation, document actions and formatting in three stacked rows. [The independent review](../../ordinary-cold-22/first-verdict.md) remains frozen.

## Changed behavior

An explicit Save keeps its meaning. The existing local store now retains unsaved working copies alongside saved notes; creating, editing, switching records and writing an inbox reply preserve those copies. Reload restores the selected draft with its unsaved state. Saving document B leaves document A's draft intact. Undo after reload returns an existing record to its saved content, or a new draft to its blank starting point. A pending note says Draft in the existing list metadata; Save returns that metadata to its edited time.

On a phone, an opened document has one contextual row: Back, Undo, Save and Document actions. Back returns to the notes and workspace navigation. Formatting, outline, preview, New and import/export use the existing actions menu. Choosing formatting or an outline item returns to the document. The normal Save confirmation clears when that menu opens; failure feedback and actionable Undo remain available.

The desktop composition and original document content are retained.

## Matched short-phone comparison

The same original reviewer-authored title and four-paragraph document were imported through the visible UI. Viewport: 390 × 420, device scale factor 1.

| Text size | Document height before | Document height after | Gain |
| --- | ---: | ---: | ---: |
| Normal | 270 px | 361 px | 33.70% |
| Exact 2× | 246.5 px | 355 px | 44.02% |

Before:

![Home 23 at the same document tail, exact 2x text](measurement/before-short-2x.png)

After:

![Home 24 at the same document tail, exact 2x text](measurement/after-short-2x.png)

[Machine-readable measurements](measurement/results.json). The document begins at y=172.5 before and y=64 after at exact 2×. All 20 matched desktop/phone states had zero document horizontal overflow. Individual font and numeric line-height observations are retained with the raw evidence.

## Actual operation evidence

- The original reviewer download imported exactly into both versions.
- The same unsaved new document disappeared after reload in Home 23 and recovered exactly in Home 24.
- New-draft Undo, saving a different document, an inbox reply draft, offline edit/reload/Save, restored existing-note Undo, and a new context importing the actual downloaded file all completed.
- Formatting and outline were operated through the mobile menu, returned to the editor and preserved the original document through Undo.
- A draft stayed marked in the list after reload; explicit Save cleared that pending label.
- The maintained workspace verification completed 21 checks with zero failures. A final, localized draft-label replay followed the label addition.

[Source before](source-before/docs/demo/demo.js), [source after](source-after/docs/demo/demo.js), and [owned patch](owned.patch). [Raw operations and browser artifacts](https://github.com/susuky/productive-ui/tree/main/evidence/v08/home-24-followup) retain the original failed probe: it attempted to read innerText from a closed native details menu. The follow-up opened Document actions and read the visible status. Application source was unchanged for that probe correction.

Independent review of Home 24 is pending. No score is assigned by this implementation report.
