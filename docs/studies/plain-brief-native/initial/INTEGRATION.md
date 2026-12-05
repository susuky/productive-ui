# Exact integration scope

The final response supplies the frozen commit on study/native-first-20. Use integration-files.txt from that tree as the complete path list. It includes the native source/project/tests, frozen design input, authored records, real screenshots, small original evidence, source and Simulator downloads, and this study's narrow workflow.

The earlier branch history contains complete original result bundles, including a 98,189,470-byte run02 archive. Integrate the listed files from the final tree. Keep the original branch history and raw evidence at their recorded locations.

From the main repository working tree, after setting FROZEN_COMMIT to the delivered commit:

```bash
git show "$FROZEN_COMMIT:docs/studies/plain-brief-native/initial/integration-files.txt" > /tmp/native20-integration-files.txt
git restore --source="$FROZEN_COMMIT" --worktree --pathspec-from-file=/tmp/native20-integration-files.txt
```

The root integrator owns the main index, final commit and deployment. The builder modifies and pushes only study/native-first-20.

## Native source boundary

App implementation: c655691e7c93825db2e4c522d21146b5393e3cbf. Final test/project/workflow source: 7abc4c06010a85ba3bcadf8c54f7e1c8448a583f. The latter only targets the measured normal probe query and runs normal42; the app file is unchanged.

Full authored creation/draft/search evidence is run06. Reading/search-clear evidence is run07. Final AX5 keyboard and Save/reopen evidence is run12. The final normal measurement replay is run13. FREEZE.md records actual results and the common delivery boundary.

## Complete original archives

https://github.com/susuky/productive-ui/releases/tag/native-first-20-evidence

original-artifact-locations.json in the evidence directory maps each original archive, exact artifact ID, byte size, original local directory and release asset URL. Each full ZIP keeps its original xcresults and automatic recordings. The narrow manifest keeps the original exported PNGs, action/audit text, logs and JSON needed for long-term inspection.
