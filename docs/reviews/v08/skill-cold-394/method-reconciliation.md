# Text enlargement method reconciliation

Recorded after reading candidate390 references/measure.md; Cue388 remains immutable.

Cue388 root-text200 changed the HTML root to 32px. Its fixed-text200 helper doubled computed sizes for every element including HTML, so its recorded root was also 32px. That second probe did not establish a fixed-root16 result. Original native Chrome200 and root200 observations retain their recorded meaning.

Candidate390 defines two different text enlargement modes: enlarge all text including the root, and enlarge descendants while preserving the original root. Its scripts/text-enlargement.mjs exposes enlargeText(page argument), observeEnlargedText and restoreText. The fixed-root call is {factor:2,includeRoot:false}.

Next executable work: use that exact frozen helper on the unchanged frozen380 baseline with the complete Cue388 12-recipient2-work-output.json input, then on the owned394 result with matched content/viewport/selection. Record actual rootFontSize and personally inspect required controls, labels, read and correction states. Save baseline and after in394; preserve all failed or invalid captures separately. At the time of this note, these fixed-root16 runs have not yet occurred because the managed process slot is reserved for Atlas393.

The separate Cue388 score remains 85.4 and its full raw records remain available. This note corrects the method coverage statement and creates the concrete pending comparison for394.
