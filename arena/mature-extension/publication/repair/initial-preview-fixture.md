# Initial-preview regression fixture

The first new fixture omitted the script tag that loads `v08/batch-data.js`. The build correctly treated an unreferenced script as a source file and did not rewrite its URLs. The fixture now includes the same script reference as the actual Arena page. Both runs are preserved.
