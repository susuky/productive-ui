# Markword independent product review

Verdict: accept the Documents refinement. The interface looks like a finished writing tool. The sidebar is easier to scan at natural size; moving filters beside search and putting folder/tags on a shared metadata line creates useful room without making controls cramped. The new-document control is available inside the mobile Documents overlay.

Actual checks: Chromium desktop 1440×900; 390×844 and 320×568; separate touch context. Browse and body-content search with matching excerpt; create and rename document; edit long Chinese content in Source; undo; Save; switch away and reopen; reload; organize into a new folder and tags; add to Favorites; folder and tag filters combined; touch selection opens the result and closes Documents; narrow filter popover; actual Markdown export download. Touch editing retained the kept change after reload and removed the explicitly separated undo edit.

Evidence:
- markword-before-documents-desktop.png / markword-after-documents-desktop.png
- markword-matched-before-phone390.png / markword-matched-after-phone390.png
- markword-matched-before-short320.png / markword-matched-after-short320.png
- markword-search-content.png, markword-organized-filtered.png
- markword-long-short320.png, markword-filters-short320.png
- markword-export-short320.png, review-export.md

The final matched mobile captures use fresh contexts with the same eight documents in the same order. No horizontal overflow was observed at 320 px. Long document content stays readable; document dialogs and filtering are reachable. No material regression found.

Remaining polish: the inherited Export menu uses substantial explanatory copy, so lower formats need scrolling on a short phone. The native Open/Save file picker is outside the headless screenshot surface; the exposed Open entry and accepted types were inspected, while imported file conversion was not part of this run. Export to Markdown was downloaded and retained in this folder.

Disposable document doc-884ceb49-3aaa-42e1-b8a5-3b1ddea483b4 was moved to Trash via the UI in both reviewer contexts. Active list returned to the original eight documents. Reviewer browsers were closed; preview services, product source and task state remain unchanged.
