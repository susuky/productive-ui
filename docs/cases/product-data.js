export const cases = [
  {
    "id": "atlas",
    "title": "Training Atlas",
    "report": "products/atlas/v07/README.md",
    "task": "Choose a night. See its place in the trend.",
    "beforeCommit": "ae3f0a7a24a96f4c64aae1634811806fd1c63a8a",
    "afterCommit": "v0.7.0 source refinement; apply the published change.patch to the recorded baseline",
    "views": [
      {
        "id": "phone",
        "label": "Phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "November 16 selected in the same HRV trend",
        "before": "products/atlas/v07/before-phone.png",
        "after": "products/atlas/v07/after-phone.png"
      },
      {
        "id": "desktop",
        "label": "Desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "the same task and fixture on desktop",
        "before": "products/atlas/v07/before-desktop.png",
        "after": "products/atlas/v07/after-desktop.png"
      },
      {
        "id": "narrow",
        "label": "Small phone · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "the same task on a short narrow phone",
        "before": "products/atlas/v07/before-narrow.png",
        "after": "products/atlas/v07/after-narrow.png"
      }
    ],
    "capture": "Matched actual builds, original synthetic fixture, selected item, initial scroll, locale zh-TW, Asia/Taipei, and fixed browser time 2026-12-04T12:00:00Z. The Before state is the recorded source snapshot at this refinement’s start.",
    "changes": [
      "The selected reading, time range and chart form one coherent navy panel.",
      "The phone health header owns Back and health actions; the 390 px curve starts at y325 instead of y443.",
      "The 320 px range selector keeps its 44 px target while the complete curve fits in the first screen.",
      "Selected-night sleep and measurement records begin with the reading; optional period controls open in place, with one phone return header."
    ],
    "checks": [
      "Nine metric/viewport combinations and three additional ranges.",
      "Pointer, drag and keyboard selection; matching selected-day detail links.",
      "Reload, browser Back/Forward, both app return controls, missing readings and retained history.",
      "The nightly HRV destination displays the actual selected observation; context return preserves metric, date and range."
    ],
    "kept": "The existing navy and lime palette, navigation, metric typography, and source detail.",
    "iteration": "The first candidate still retained two phone headers. Consolidating the navigation moved the curve 118 px earlier at 390 px. At 320 px, a redundant segmented period control initially remained beside the native selector; the final layout uses the selector alone.",
    "method": "The same synthetic Alex account, 359 records, 28-day range and November 16 selection are served by separately compiled isolated apps. The 390 px plot grows from 220 to 240 px; the short 320 px plot uses 180 px so its complete axes fit above the bottom navigation.",
    "review": "The independent agent review records first-look findings, completed browser tasks and the final per-criterion judgment. Original observations remain beside the repair retests.",
    "evidence": [
      {
        "label": "Independent review and repair retests",
        "href": "../reviews/v07/products-review.md"
      },
      {
        "label": "Matched measurements and audit",
        "href": "products/atlas/v07/comparison.json"
      },
      {
        "label": "Applied source changes",
        "href": "products/atlas/v07/change.patch"
      },
      {
        "label": "Source and verification record",
        "href": "products/atlas/v07/source.json"
      },
      {
        "label": "Replay setup",
        "href": "products/atlas/v07/README.md"
      },
      {
        "label": "Earlier study",
        "href": "training-atlas.md"
      }
    ]
  },
  {
    "id": "kanso",
    "title": "Kanso",
    "report": "products/kanso/v07/README.md",
    "task": "Read the database. Edit without losing your place.",
    "beforeCommit": "071185e0f42a4595464879f2927d1bc23129d1c1 + recorded working-tree snapshot",
    "afterCommit": "v0.7.0 source refinement; apply the published change.patch to the recorded baseline",
    "views": [
      {
        "id": "phone",
        "label": "Phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "the same reading database",
        "before": "products/kanso/v07/before-phone.png",
        "after": "products/kanso/v07/after-phone.png"
      },
      {
        "id": "desktop",
        "label": "Desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "the same task and fixture on desktop",
        "before": "products/kanso/v07/before-desktop.png",
        "after": "products/kanso/v07/after-desktop.png"
      },
      {
        "id": "narrow",
        "label": "Small phone · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "the same task on a short narrow phone",
        "before": "products/kanso/v07/before-narrow.png",
        "after": "products/kanso/v07/after-narrow.png"
      },
      {
        "id": "record-phone",
        "label": "Phone record · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "editing the same database record",
        "before": "products/kanso/v07/before-record-phone.png",
        "after": "products/kanso/v07/after-record-phone.png"
      },
      {
        "id": "record-narrow",
        "label": "Small-phone record · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "the same record editor",
        "before": "products/kanso/v07/before-record-narrow.png",
        "after": "products/kanso/v07/after-record-narrow.png"
      }
    ],
    "capture": "Matched actual builds, original synthetic fixture, selected item, initial scroll, locale zh-TW, Asia/Taipei, and fixed browser time 2026-12-04T12:00:00Z. The Before state is the recorded source snapshot at this refinement’s start.",
    "changes": [
      "A single navigation pane is the first-use default; the secondary list and existing saved preferences remain available.",
      "The active desktop editor gains 279 px of width with a clearer title and 15 px record text.",
      "View, record/table mode, Tools and New share the phone toolbar; the editor begins 36 px earlier."
    ],
    "checks": [
      "Long-title record, status and date changes, backend saving, and reopening at three phone sizes.",
      "Return from sheet and full-page editing with the same record, scroll position and focus.",
      "Records/table switching, other fields, reload and failed preference storage; bounded Tools and view choices."
    ],
    "kept": "The calm green navigation, document composition, desktop table, and existing editing model.",
    "iteration": "Actual short-window use exposed a long view name covering the presentation switch and a Tools panel extending below the dock. The final layout contains the label and scrolls both the panel and its nested view choices within the available space.",
    "method": "The baseline records the user’s existing working tree, preserved with its patch and additional source files. The isolated builds use the original two-record catalogue; separate workflow tests use twenty synthetic records to exercise deep-list return. The final nested-view-menu branch is included in the independent review.",
    "review": "The independent agent review records first-look findings, completed browser tasks and the final per-criterion judgment. Original observations remain beside the repair retests.",
    "evidence": [
      {
        "label": "Independent review and repair retests",
        "href": "../reviews/v07/products-review.md"
      },
      {
        "label": "Matched measurements and audit",
        "href": "products/kanso/v07/comparison.json"
      },
      {
        "label": "Applied source changes",
        "href": "products/kanso/v07/change.patch"
      },
      {
        "label": "Source and verification record",
        "href": "products/kanso/v07/source.json"
      },
      {
        "label": "Replay setup",
        "href": "products/kanso/v07/README.md"
      },
      {
        "label": "Earlier study",
        "href": "kanso.md"
      }
    ]
  },
  {
    "id": "markword",
    "title": "Markword",
    "report": "products/markword/v07/README.md",
    "task": "Open the document. Stay with the thought.",
    "beforeCommit": "d4524bd41c2449e56aaa86a8f4d76d90a04752ce",
    "afterCommit": "v0.7.0 source refinement; apply the published change.patch to the recorded baseline",
    "views": [
      {
        "id": "phone",
        "label": "Phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "writing the same 330-word document",
        "before": "products/markword/v07/before-phone.png",
        "after": "products/markword/v07/after-phone.png"
      },
      {
        "id": "desktop",
        "label": "Desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "the same task and fixture on desktop",
        "before": "products/markword/v07/before-desktop.png",
        "after": "products/markword/v07/after-desktop.png"
      },
      {
        "id": "narrow",
        "label": "Small phone · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "the same task on a short narrow phone",
        "before": "products/markword/v07/before-narrow.png",
        "after": "products/markword/v07/after-narrow.png"
      },
      {
        "id": "library-phone",
        "label": "Phone library · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "the original eight-document library",
        "before": "products/markword/v07/before-library-phone.png",
        "after": "products/markword/v07/after-library-phone.png"
      },
      {
        "id": "library-desktop",
        "label": "Desktop library · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "the original document library and writing workspace",
        "before": "products/markword/v07/before-library-desktop.png",
        "after": "products/markword/v07/after-library-desktop.png"
      },
      {
        "id": "library-narrow",
        "label": "Small-phone library · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "the same library on a narrow phone",
        "before": "products/markword/v07/before-library-narrow.png",
        "after": "products/markword/v07/after-library-narrow.png"
      }
    ],
    "capture": "Matched actual builds, original synthetic fixture, selected item, initial scroll, locale zh-TW, Asia/Taipei, and fixed browser time 2026-12-04T12:00:00Z. The Before state is the recorded source snapshot at this refinement’s start.",
    "changes": [
      "The writing page begins below a single 56 px document bar; Save, Export and the labeled Tools action remain visible.",
      "The initial toolbar preference is collapsed on desktop and phone, and existing preferences are preserved.",
      "Phone writing space gains 52 px of height. Task checkboxes and table resize handles have 24 px targets."
    ],
    "checks": [
      "Edit, explicitly save, verify stored text, open Tools, switch Source/Write, collapse and reload.",
      "Search the library, open another document, return, and download the actual Markdown file.",
      "Desktop, phone, short windows, and existing table drag, undo, cancel and keyboard-resize behavior."
    ],
    "kept": "The warm paper palette, serif writing surface, rich editor, import/export features, outline width, and local saving model.",
    "iteration": "The initial toolbar preference alone left the phone toolbar visible because its CSS forced a second row. The final phone layout honors the same preference and retains a labeled Tools entry. Larger table handles were checked against the existing drag/undo regression.",
    "method": "The same eight original sample documents and 330-word current note run in separately compiled frontends with an isolated fixture API. Four browser tests cover the three writing-tool sizes and the existing table-resize workflow. Reading type and article content are unchanged.",
    "review": "The independent agent review records first-look findings, completed browser tasks and the final per-criterion judgment. Original observations remain beside the repair retests.",
    "evidence": [
      {
        "label": "Independent review and repair retests",
        "href": "../reviews/v07/products-review.md"
      },
      {
        "label": "Matched measurements and audit",
        "href": "products/markword/v07/comparison.json"
      },
      {
        "label": "Applied source changes",
        "href": "products/markword/v07/change.patch"
      },
      {
        "label": "Source and verification record",
        "href": "products/markword/v07/source.json"
      },
      {
        "label": "Replay setup",
        "href": "products/markword/v07/README.md"
      },
      {
        "label": "Earlier study",
        "href": "markword.md"
      }
    ]
  },
  {
    "id": "coursehub",
    "title": "Course Hub",
    "report": "products/coursehub/v07/notes.md",
    "task": "Pick up the exact page you were reading.",
    "beforeCommit": "Actual Windows working-tree snapshot,2026-12-04; original source state is recorded in source.json",
    "afterCommit": "v0.7.0 isolated implementation; exact incremental change.patch",
    "views": [
      {
        "id": "phone",
        "label": "Phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "Same original fixture, selection and viewport",
        "before": "products/coursehub/v07/before-phone.jpg",
        "after": "products/coursehub/v07/current-phone.jpg"
      },
      {
        "id": "desktop",
        "label": "Desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "Same original fixture, selection and viewport",
        "before": "products/coursehub/v07/before-desktop.jpg",
        "after": "products/coursehub/v07/current-desktop.jpg"
      },
      {
        "id": "narrow",
        "label": "Small phone · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "Same original fixture, selection and viewport",
        "before": "products/coursehub/v07/before-narrow.jpg",
        "after": "products/coursehub/v07/current-narrow.jpg"
      }
    ],
    "capture": "Actual running Windows application and original public fixture, at matched1440×1000,390×844 and320×568 viewports. Existing owner source was preserved in isolated baseline/current copies.",
    "changes": [
      "The complete saved lesson title leads the workspace, with its real reading position and direct resume action.",
      "Visited courses show the saved page and resume it. Directory access remains in the same entry.",
      "Search and sort share the catalogue heading. The first 320 px course appears64 px earlier, and the category continuation exposes the last category."
    ],
    "checks": [
      "7 focused browser journeys passed across desktop, phone and narrow viewports; zero browser errors.",
      "Resume, navigation and persistent state were exercised through real application controls.",
      "Original working-tree status remained unchanged; exact source changes and reproduction commands are public."
    ],
    "kept": "The blue identity, course icons, catalogue, full-text search, learning goal and Course Agent entry.",
    "iteration": "Independent review found a hidden last category and a redundant search row. Visible continuation and inline search now keep the entire first course in the 320 px frame. Capture labels use stable course IDs at every width.",
    "method": "Read source.json for the exact existing working-tree baseline; change.patch is incremental to that snapshot. verification.json records actual browser operations. Screenshots contain the original demonstration prose rendered by the application.",
    "review": "The independent agent review records first-look findings, completed browser tasks and the final per-criterion judgment. Original observations remain beside the repair retests.",
    "evidence": [
      {
        "label": "Independent review and repair retests",
        "href": "../reviews/v07/learning-review.md"
      },
      {
        "label": "Workflow verification",
        "href": "products/coursehub/v07/verification.json"
      },
      {
        "label": "Original fixture",
        "href": "products/coursehub/v07/fixtures.json"
      },
      {
        "label": "Applied source changes",
        "href": "products/coursehub/v07/change.patch"
      },
      {
        "label": "Source and original working-tree state",
        "href": "products/coursehub/v07/source.json"
      },
      {
        "label": "Earlier published case",
        "href": "coursehub.md"
      }
    ]
  },
  {
    "id": "system-design",
    "title": "System Design",
    "report": "products/system-design/v07/notes.md",
    "task": "See the system. Step through its behavior.",
    "beforeCommit": "Actual Windows working-tree snapshot,2026-12-04; original source state is recorded in source.json",
    "afterCommit": "v0.7.0 isolated implementation; exact incremental change.patch",
    "views": [
      {
        "id": "phone",
        "label": "Phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "Same original fixture, selection and viewport with the diagram aligned",
        "before": "products/system-design/v07/before-phone-diagram.jpg",
        "after": "products/system-design/v07/current-phone-diagram.jpg"
      },
      {
        "id": "desktop",
        "label": "Desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "Same original fixture, selection and viewport with the diagram aligned",
        "before": "products/system-design/v07/before-desktop-diagram.jpg",
        "after": "products/system-design/v07/current-desktop-diagram.jpg"
      },
      {
        "id": "narrow",
        "label": "Small phone · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "Same original fixture, selection and viewport with the diagram aligned",
        "before": "products/system-design/v07/before-narrow-diagram.jpg",
        "after": "products/system-design/v07/current-narrow-diagram.jpg"
      },
      {
        "id": "reading-phone",
        "label": "Reading · phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "The same initial reading position",
        "before": "products/system-design/v07/before-phone.jpg",
        "after": "products/system-design/v07/current-phone.jpg"
      },
      {
        "id": "reading-desktop",
        "label": "Reading · desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "The same initial reading position",
        "before": "products/system-design/v07/before-desktop.jpg",
        "after": "products/system-design/v07/current-desktop.jpg"
      },
      {
        "id": "reading-narrow",
        "label": "Reading · small phone · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "The same initial reading position",
        "before": "products/system-design/v07/before-narrow.jpg",
        "after": "products/system-design/v07/current-narrow.jpg"
      }
    ],
    "capture": "Actual running Windows application and original public fixture, at matched1440×1000,390×844 and320×568 viewports. Existing owner source was preserved in isolated baseline/current copies.",
    "changes": [
      "Playback sits immediately above the diagram in both reading order and layout.",
      "Linear four-role diagrams run left to right on desktop; branching topology remains intact.",
      "Stronger active-node borders, clearer labels and larger compact text preserve the reader’s visual identity.",
      "The phone toolbar occupies one60 px row; in-flow pagination keeps the complete active diagram explanation visible."
    ],
    "checks": [
      "6 focused browser journeys passed across desktop, phone and narrow viewports; zero browser errors.",
      "Six additional normal/offline continuity cases passed, including notes, bookmarks, export/import and removal merging.",
      "Resume, navigation and persistent state were exercised through real application controls.",
      "Original working-tree status remained unchanged; exact source changes and reproduction commands are public."
    ],
    "kept": "The pale reader, green controls, original diagrams and narrative, chapter navigation, progress and offline edition.",
    "iteration": "Independent review found that stacked reading controls and fixed pagination obscured the320 px diagram. A single60 px toolbar and in-flow next-unit navigation expose the actual system; theme remains in the existing menu.",
    "method": "Read source.json for the exact existing working-tree baseline; change.patch is incremental to that snapshot. verification.json records actual browser operations. Screenshots contain the original demonstration prose rendered by the application.",
    "review": "The independent agent review records first-look findings, completed browser tasks and the final per-criterion judgment. Original observations remain beside the repair retests.",
    "evidence": [
      {
        "label": "Independent review and repair retests",
        "href": "../reviews/v07/learning-review.md"
      },
      {
        "label": "Workflow verification",
        "href": "products/system-design/v07/verification.json"
      },
      {
        "label": "Original fixture",
        "href": "products/system-design/v07/fixtures.json"
      },
      {
        "label": "Applied source changes",
        "href": "products/system-design/v07/change.patch"
      },
      {
        "label": "Source and original working-tree state",
        "href": "products/system-design/v07/source.json"
      },
      {
        "label": "Earlier published case",
        "href": "system-design.md"
      }
    ]
  },
  {
    "id": "dsa",
    "title": "DSA",
    "report": "products/dsa/v07/notes.md",
    "task": "Reason through it. Put the idea into practice.",
    "beforeCommit": "Actual Windows working-tree snapshot,2026-12-04; original source state is recorded in source.json",
    "afterCommit": "v0.7.0 isolated implementation; exact incremental change.patch",
    "views": [
      {
        "id": "phone",
        "label": "Phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "Same original fixture, selection and viewport with reasoning open",
        "before": "products/dsa/v07/before-phone-reasoning.jpg",
        "after": "products/dsa/v07/current-phone-reasoning.jpg"
      },
      {
        "id": "desktop",
        "label": "Desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "Same original fixture, selection and viewport with reasoning open",
        "before": "products/dsa/v07/before-desktop-reasoning.jpg",
        "after": "products/dsa/v07/current-desktop-reasoning.jpg"
      },
      {
        "id": "narrow",
        "label": "Small phone · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "Same original fixture, selection and viewport with reasoning open",
        "before": "products/dsa/v07/before-narrow-reasoning.jpg",
        "after": "products/dsa/v07/current-narrow-reasoning.jpg"
      },
      {
        "id": "reading-phone",
        "label": "Reading · phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "The same initial reading position",
        "before": "products/dsa/v07/before-phone.jpg",
        "after": "products/dsa/v07/current-phone.jpg"
      },
      {
        "id": "reading-desktop",
        "label": "Reading · desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "The same initial reading position",
        "before": "products/dsa/v07/before-desktop.jpg",
        "after": "products/dsa/v07/current-desktop.jpg"
      },
      {
        "id": "reading-narrow",
        "label": "Reading · small phone · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "The same initial reading position",
        "before": "products/dsa/v07/before-narrow.jpg",
        "after": "products/dsa/v07/current-narrow.jpg"
      }
    ],
    "capture": "Actual running Windows application and original public fixture, at matched1440×1000,390×844 and320×568 viewports. Existing owner source was preserved in isolated baseline/current copies.",
    "changes": [
      "Reasoning, practice, recall, notes and next-unit navigation form one continuous lesson section.",
      "Practice owns the primary action. Recall and notes stay alongside it in one row, including at320px.",
      "Next-unit navigation sits in the reading flow with its complete destination title."
    ],
    "checks": [
      "6 focused browser journeys passed across desktop, phone and narrow viewports; zero browser errors.",
      "Six additional normal/offline continuity cases passed, including notes, bookmarks, export/import and removal merging.",
      "Resume, navigation and persistent state were exercised through real application controls.",
      "Original working-tree status remained unchanged; exact source changes and reproduction commands are public."
    ],
    "kept": "Cream paper, forest green navigation, Chinese reading measure, exercises, saved notes, bookmarks and offline reading.",
    "iteration": "Two real desktop compositions were evaluated. The inline sequence preserves code width and reading order; its320px actions were then corrected into one row.",
    "method": "Read source.json for the exact existing working-tree baseline; change.patch is incremental to that snapshot. verification.json records actual browser operations. Screenshots contain the original demonstration prose rendered by the application.",
    "review": "The independent agent review records first-look findings, completed browser tasks and the final per-criterion judgment. Original observations remain beside the repair retests.",
    "evidence": [
      {
        "label": "Independent review and repair retests",
        "href": "../reviews/v07/learning-review.md"
      },
      {
        "label": "Workflow verification",
        "href": "products/dsa/v07/verification.json"
      },
      {
        "label": "Original fixture",
        "href": "products/dsa/v07/fixtures.json"
      },
      {
        "label": "Applied source changes",
        "href": "products/dsa/v07/change.patch"
      },
      {
        "label": "Source and original working-tree state",
        "href": "products/dsa/v07/source.json"
      },
      {
        "label": "Earlier published case",
        "href": "dsa.md"
      }
    ]
  }
];
