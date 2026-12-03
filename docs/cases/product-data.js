export const cases = [
  {
    "id": "atlas",
    "title": "Training Atlas",
    "report": "training-atlas.md",
    "task": "Select a day. Open that day’s record.",
    "beforeCommit": "0fe96212bd4aa18a52be62a695f461294683ff43",
    "afterCommit": "ae3f0a7a24a96f4c64aae1634811806fd1c63a8a",
    "views": [
      {
        "id": "phone",
        "label": "Phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "night HRV with November 16 selected"
      },
      {
        "id": "desktop",
        "label": "Desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "night HRV with November 16 selected"
      },
      {
        "id": "narrow",
        "label": "Small phone · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "night HRV with November 16 selected"
      }
    ],
    "capture": "Same synthetic account, daily records, 28-day range, and selection action. The original summary stays on the latest day; the revised summary follows November 16.",
    "changes": [
      "The selected day drives the value, source, and sleep, measurement, and training links.",
      "The value, range control, and chart form one panel. A retained point and line show the selection; the dashed baseline keeps its label.",
      "Three related detail links share one row. Date labels remain visible on the phone chart."
    ],
    "checks": [
      "Select a date by touch or keyboard; switch 7, 28, and 90 days, custom ranges, and days without data.",
      "Open the actual sleep page for November 16. Use app return, browser Back/Forward, and reload; retain the range and selection.",
      "Exercise HRV, resting heart rate, and recovery at 1440, 390, and 320 px."
    ],
    "kept": "The existing navy and lime palette, navigation, metric typography, and source detail.",
    "iteration": "Opening the real sleep page first exposed a destination that preferred the range end over the selected date. Independent review then found that native Back and reload lost a selection made by touch. The final version sends an explicit one-day destination and replaces the current route state as selection changes, keeping one history entry while scrubbing.",
    "method": "A synthetic Alex account supplies 359 records across the same 30 days in both versions. Separately compiled apps use isolated preview services. Nine metric/viewport combinations, three range scenarios, existing trend regressions, and actual destination-and-return flows passed. The history regression begins without a selected parameter, makes a real selection, and then reloads or navigates.",
    "review": "Visual and workflow inspection: accepted after independent review and repair. The reviewer replayed the failing touch context, browser Back/Forward, both app return controls, reload, range changes, and keyboard selection.",
    "evidence": [
      {
        "label": "Workflow observations",
        "href": "products/atlas/workflow-results.json"
      },
      {
        "label": "Interface audit",
        "href": "products/atlas/interface-audit.json"
      },
      {
        "label": "Applied source changes",
        "href": "products/atlas/change.patch"
      },
      {
        "label": "Independent review",
        "href": "products/atlas/independent-review.md"
      },
      {
        "label": "Independent history replay",
        "href": "products/atlas/independent-history-results.json"
      }
    ]
  },
  {
    "id": "kanso",
    "title": "Kanso",
    "report": "kanso.md",
    "task": "Edit a record. Return to the same place.",
    "beforeCommit": "f69436f92de7275d97e32547f33b1d297ac95ec8",
    "afterCommit": "071185e0f42a4595464879f2927d1bc23129d1c1",
    "views": [
      {
        "id": "phone",
        "label": "Phone record · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "editing a database record"
      },
      {
        "id": "list",
        "label": "Phone list · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "the reading database"
      },
      {
        "id": "desktop",
        "label": "Desktop table · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "the existing desktop database"
      },
      {
        "id": "writing",
        "label": "Document · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "the preserved document workspace"
      }
    ],
    "capture": "Same built-in sample database and document, viewport, selected record, and initial scroll. The completed redesign was committed before this refinement.",
    "changes": [
      "The status value has the same field boundary and chevron as other editable properties, with a 44 px target.",
      "Record/table switching joins the existing database toolbar. Full-page opening moves to the record header.",
      "Save state, undo, redo, scheduling, and Done fit together in one footer row. Status and save text are at least 12 px."
    ],
    "checks": [
      "Edit the thirteenth record with a long title; change status and date, save, and reopen.",
      "Use Done or full-page editing and Back; recover the record, exact list scroll, and keyboard focus.",
      "Replay at 390 × 844, 320 × 740, and 390 × 430, including a keyboard-sized viewport."
    ],
    "kept": "The calm green navigation, document composition, desktop table, and existing editing model.",
    "iteration": "Natural-size review exposed a missing status-field boundary and a two-row footer. Follow-up checks caught focus moving to the new header action and an optional preference write emitting an error. The final version preserves Close focus and reuses the existing preference helper.",
    "method": "Before and after compiled builds use the same original built-in content and an isolated SQLite copy. The new three-size record workflow, six existing density scenarios, and eight option-picker scenarios passed. The rendered audit has zero findings and zero manual paint cases for the default database and edit sheet at 320 and 390 px.",
    "review": "Visual inspection: accepted. The independent reviewer reproduced long-title editing, status/theme changes, full-page return, keyboard opening, and Escape focus restoration.",
    "evidence": [
      {
        "label": "Workflow observations",
        "href": "products/kanso/workflow-results.json"
      },
      {
        "label": "Interface audit",
        "href": "products/kanso/interface-audit.json"
      },
      {
        "label": "Applied source changes",
        "href": "products/kanso/change.patch"
      },
      {
        "label": "Independent review",
        "href": "products/kanso/independent-review.md"
      }
    ]
  },
  {
    "id": "markword",
    "title": "Markword",
    "report": "markword.md",
    "task": "Find the document. Keep writing.",
    "beforeCommit": "0206cdd4d002f82e7a0211cc9783b17cd576b167",
    "afterCommit": "d4524bd41c2449e56aaa86a8f4d76d90a04752ce",
    "views": [
      {
        "id": "phone",
        "label": "Phone library · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "the document library with eight sample documents"
      },
      {
        "id": "desktop",
        "label": "Desktop library · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "the document library beside the current note"
      },
      {
        "id": "narrow",
        "label": "Small phone · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "the library on a short narrow phone"
      },
      {
        "id": "writing",
        "label": "Phone writing · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "the existing writing workspace"
      },
      {
        "id": "export-phone",
        "label": "Phone export · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "the export menu with every format visible"
      },
      {
        "id": "export-short",
        "label": "Short export · 320 × 568",
        "width": 320,
        "height": 568,
        "description": "the export menu with common formats in the initial view"
      }
    ],
    "capture": "Eight original sample documents, the same current note, ordering, saved state, and 330-word content. Captures wait for the library, save indicator, and word count.",
    "changes": [
      "Document titles increase from 13 to 14 px, wrap to two lines, and have more width on desktop. Folder and tag metadata share a readable line.",
      "Folder and tag filters open beside search; selected filters remain visible. New-document creation is available inside the phone library.",
      "The 390 px phone shows seven complete document entries instead of five. The existing writing canvas keeps its warm visual style.",
      "Export preview shares the menu heading. Common formats come before ZIP archives, with concise descriptions where they distinguish output."
    ],
    "checks": [
      "Search titles and body text; combine folder, tag, and favorite filters; clear, close, and restore them after reload.",
      "Create from an empty filtered list, write and save, reopen the library, and find the new document.",
      "Replay touch, keyboard, undo, document switching, and actual Markdown download at desktop, 390, and 320 px.",
      "Download Markdown, preview and change layout, restore keyboard focus, and run the existing HTML-to-PDF/Word and asset-export regressions."
    ],
    "kept": "The warm paper palette, serif writing surface, rich editor, import/export features, outline width, and local saving model.",
    "iteration": "A new document created from filtered results initially disappeared when the library reopened: the old search preference had survived the component closing. Creation now updates both the visible filter state and the existing saved preference. A later audit corrected the selected-text contrast and 11 px feedback.",
    "method": "The before revision and revised app use separate frontend servers with one isolated fixture API. Matched views cover 1440 × 1000, 1280 × 720, 390 × 844, and 320 × 568. Twenty-five browser checks were exercised; thirteen affected library checks were rerun after the creation fix. The final six-view interface audit has zero findings and zero manual paint cases. A further fourteen export scenarios passed. On a 390 px phone the entire 647 px export menu fits; at 320 px its content height falls from 878 to 647 px while retaining 44 px actions.",
    "review": "Visual inspection: accepted. A separate reviewer completed search, create/edit/undo, saving and reopening, combined filters, touch use, and a real Markdown download. The writing UI was judged cohesive at natural size. A final root visual review accepted the compact export menu at 320 px; its new browser regression and existing export checks passed.",
    "evidence": [
      {
        "label": "Matched measurements",
        "href": "products/markword/comparison.json"
      },
      {
        "label": "Interface audit",
        "href": "products/markword/interface-audit.json"
      },
      {
        "label": "Independent review",
        "href": "products/markword/independent-review.md"
      },
      {
        "label": "Applied source changes",
        "href": "products/markword/change.patch"
      },
      {
        "label": "Export workflow and audit",
        "href": "products/markword/export-results.json"
      }
    ]
  },
  {
    "id": "coursehub",
    "title": "Course Hub",
    "report": "coursehub.md",
    "task": "Resume the goal. Find the next course.",
    "beforeCommit": "9e15f980e5a9b58b927a3cec1943a3061a8afd8f",
    "afterCommit": "f97d082d0b598ca2f9bfe80de4dd8ab200b526eb",
    "views": [
      {
        "id": "phone",
        "label": "Phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "the same learning goal, long source title and nine original catalogue labels"
      },
      {
        "id": "desktop",
        "label": "Desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "the same learning goal, long source title and nine original catalogue labels"
      }
    ],
    "capture": "Same original goal, source title, catalogue entries, viewport and initial scroll. Before loads the saved original stylesheet; after uses the final CSS.",
    "changes": [
      "The primary action and lesson source share one row. The source keeps a 44 px phone target and truncates long titles within its space.",
      "Quieter header actions and a single category row bring the first phone course 143 px earlier. Three complete entries fit instead of two.",
      "Actual course entry now serves its published assets and offline edition. Catalogue indexing warms in the background while reading remains available."
    ],
    "checks": [
      "Use categories, search, sorting with cancellation and notes in before/after desktop and phone views.",
      "Enter System Design and DSA from Course Hub; navigate, search an exact topic, reload notes and bookmarks, and switch reading views.",
      "Check long titles at 320, 390 and 1440 px; exercise asset downloads, offline HTML and reading during a slow first index."
    ],
    "kept": "The blue identity, recognizable course icons, catalogue cards, full search, notes, learning workspace and agent entry.",
    "iteration": "A long saved lesson title overlapped the primary action after the first compact layout. Independent capture review caught it; the final source link can shrink and truncate while retaining a 44 px target. Real course entry also exposed missing asset routes and startup waiting for catalogue indexing.",
    "method": "Original public fixtures are applied to the actual rendered app. Final paired geometry is measured after fonts are ready. Four catalogue flows, four real course-entry flows, three long-title widths and two focused server regressions passed. The final origin's published assets, offline downloads and MCP endpoints were checked again. The before stylesheet was saved from the existing working copy; prior uncommitted changes were retained in both captures, and the published patch isolates this task.",
    "review": "Independent visual inspection: accepted for case publication. The reviewer examined all four final captures and recorded workflow results; the implementation author executed the interactions.",
    "evidence": [
      {
        "label": "Matched measurements",
        "href": "products/coursehub/comparison.json"
      },
      {
        "label": "Workflow observations",
        "href": "products/coursehub/workflow-results.json"
      },
      {
        "label": "Long-title regression",
        "href": "products/coursehub/long-source-results.json"
      },
      {
        "label": "Server test output",
        "href": "products/coursehub/server-regressions.txt"
      },
      {
        "label": "Final service checks",
        "href": "products/coursehub/service-results.json"
      },
      {
        "label": "Applied source changes",
        "href": "products/coursehub/change.patch"
      },
      {
        "label": "Independent visual review",
        "href": "products/coursehub/independent-review.md"
      },
      {
        "label": "Live search and open",
        "href": "products/coursehub/production-search.json"
      }
    ]
  },
  {
    "id": "system-design",
    "title": "System Design",
    "report": "system-design.md",
    "task": "Read the explanation. Step through the system.",
    "beforeCommit": "38af82367b0fe50a93fd05c12343ca75f2aa8263",
    "afterCommit": "31a01cca246d538e8013ab69ecabfdc5a5283107",
    "views": [
      {
        "id": "phone",
        "label": "Phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "the first topic with an original background-job explanation and scene narrative"
      },
      {
        "id": "desktop",
        "label": "Desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "the first topic with an original background-job explanation and scene narrative"
      }
    ],
    "capture": "Same first topic, original fixture paragraphs, diagram state and viewport. Before reconstructs the bundle with saved original reader and scene CSS; after uses the tested final CSS.",
    "changes": [
      "The desktop reader uses the named sidebar outline and removes a duplicate numbered strip. The first heading starts 64 px earlier.",
      "Reader controls use 14 px text on desktop and 13 px on a phone, retaining 44 px targets. Sidebar labels become easier to read.",
      "Playback and numbered step selection share one desktop row. Scene controls have 44 px targets and wrap on a phone."
    ],
    "checks": [
      "Use next, previous, direct step selection, reset, play and pause at desktop and phone widths.",
      "Save bookmarks and notes, export and import into a fresh context, and merge an older export after removing a bookmark.",
      "Read index and offline editions at 1440, 390 and 320 px; repeat chapter and exact-topic navigation through the actual Course Hub entry."
    ],
    "kept": "The cool reading surface, green outline, body typography, responsive diagrams, phone composition and offline/progress model.",
    "iteration": "The first pass reclaimed the duplicate navigation row but still left scene playback and step selection on separate desktop rows. The next pass joined them while preserving touch targets. Real host entry then exposed missing published asset routes, repaired in Course Hub before repeating the reading flow.",
    "method": "Public captures use original lesson copy in the actual app structure. Geometry compares the same original first topic and includes visible heading rectangles. Six continuity cases, two real-host reading flows and two viewport scene-playback checks passed for this course.",
    "review": "Independent visual inspection: accepted for case publication. All four final captures and the recorded continuity, host-entry and playback results were examined; the author ran those interactions.",
    "evidence": [
      {
        "label": "Matched measurements",
        "href": "products/system-design/comparison.json"
      },
      {
        "label": "Real-entry workflows",
        "href": "products/system-design/workflow-results.json"
      },
      {
        "label": "Reading continuity",
        "href": "products/system-design/continuity-results.txt"
      },
      {
        "label": "Playback checks",
        "href": "products/system-design/playback-results.json"
      },
      {
        "label": "Applied source changes",
        "href": "products/system-design/change.patch"
      },
      {
        "label": "Independent visual review",
        "href": "products/system-design/independent-review.md"
      }
    ]
  },
  {
    "id": "dsa",
    "title": "DSA",
    "report": "dsa.md",
    "task": "Work through a topic. Keep your place.",
    "beforeCommit": "be7996be6725d15e42fecf39f885508bad447d7a",
    "afterCommit": "9b724801b551f93d56c43160092bfbd20490617a",
    "views": [
      {
        "id": "phone",
        "label": "Phone · 390 × 844",
        "width": 390,
        "height": 844,
        "description": "the first topic with original paragraphs and a duplicate-maximum exercise"
      },
      {
        "id": "desktop",
        "label": "Desktop · 1440 × 1000",
        "width": 1440,
        "height": 1000,
        "description": "the first topic with original paragraphs and a duplicate-maximum exercise"
      }
    ],
    "capture": "Same original heading, three paragraphs, exercise, selected topic and viewport. Before loads the saved original reader and topic-player CSS; after uses the tested final CSS.",
    "changes": [
      "A duplicate desktop unit strip is removed where the named sidebar outline is present. The first heading starts 64 px earlier.",
      "Toolbar text increases to 14 px on desktop and 13 px on a phone. Larger sidebar labels wrap naturally.",
      "Existing playback layout is retained; legacy and topic-player controls gain 44 px targets, with 13 px topic-player text."
    ],
    "checks": [
      "Exercise both algorithm and topic players: next, previous, jump, reset, play and pause on desktop and phone.",
      "Save and reopen notes and bookmarks, export to a fresh context, and merge an older export after bookmark removal.",
      "Check index and offline editions at 1440, 390 and 320 px, then navigate and search through the real Course Hub entry."
    ],
    "kept": "The warm paper palette, green outline, body text, exercise treatment, compact phone reader and existing desktop playback layout.",
    "iteration": "Review focused the desktop change on repeated navigation while keeping the already compact phone layout. Follow-up checks exercised both player renderers, where target sizing needed different CSS rules. The final host-entry replay also verified the shared Course Hub asset-route repair.",
    "method": "Original fixture prose is applied to the actual first-topic DOM. The separate geometry file compares the same original topic and excludes hidden headings. Six continuity cases, two real-host reading flows and two viewport checks covering both player renderers passed.",
    "review": "Independent visual inspection: accepted for case publication. The reviewer inspected all four final captures, corrected an exercise-fixture selector before recapture, and examined the author's workflow results.",
    "evidence": [
      {
        "label": "Matched measurements",
        "href": "products/dsa/comparison.json"
      },
      {
        "label": "Real-entry workflows",
        "href": "products/dsa/workflow-results.json"
      },
      {
        "label": "Reading continuity",
        "href": "products/dsa/continuity-results.txt"
      },
      {
        "label": "Playback checks",
        "href": "products/dsa/playback-results.json"
      },
      {
        "label": "Applied source changes",
        "href": "products/dsa/change.patch"
      },
      {
        "label": "Independent visual review",
        "href": "products/dsa/independent-review.md"
      }
    ]
  }
];
