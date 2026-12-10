# Kanso 472 — first attempts and corrections

| Observed first attempt | Classification and resolution |
| --- | --- |
| The initial 1024px comparison kept the current reading note, and the phone entry opened KnowledgeDesk. | Harness route assumption. The final paired collection uses the native ?view=list&scope=all route without an active note. The earlier frames remain preserved. |
| The original 320px collection header squeezed its title into four lines; note titles had 127px. | Product layout. Existing secondary actions moved into the existing menu, the mobile search entry became contextual, and row controls share a narrower column. Final title width is 232px and header height is 60px. |
| End jumped the list but focus ended on BODY after long rows changed the shared height from 82 to 104px. | Product behavior. The existing owner now retains the requested note until its committed virtual row can be scrolled and focused. End, Home and neighboring arrows passed on the final build. |
| The final-navigation script selected a hidden legacy mobile-back button. | Harness control assumption. The complete search/open journey returned through native browser history. The original failed script and trace remain preserved. |
| A native 200% screenshot showed the last menu item ending below the bottom navigation. The first geometry check only tested horizontal overflow. | Product clipping and incomplete test condition. The menu now has a viewport-based maximum height and internal scroll; the final action was operated above the dock, at bottom y=352 versus dock y=392. |
| The first main-landmark patch declared its dynamic element before collectionBrowse. | Implementation failure. Normal TypeScript compilation rejected it; moving the declaration after the existing condition produced the passing build. |
| The English test requested a button role for the native summary. A subsequent replay still held the English locale while expecting a Chinese editor name. | Harness role and retained-state assumptions. The final check observed the actual summary label and document language, opened it, checked both new disclosure labels, restored zh-TW, and compared the original native data. |
| List API records were initially described as complete notes. | Evidence-scope correction. Those records omit content. The final native UI export was compared in full: 38 complete notes, 148 version payloads, 26 media payloads and the unfinished draft retained. |

All first attempts remain in the local diagnostic scope. The final report uses the corrected measurements and the complete native comparison; it does not attach earlier scores to the new source.
