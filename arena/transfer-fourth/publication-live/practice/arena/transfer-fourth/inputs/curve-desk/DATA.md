# Measurement files

Standards are UTF-8 CSV with columns id,label,concentration,response,included. Concentration is mg/L; response is AU. included is true or false. IDs identify rows even when labels repeat. Excluding a standard changes the fit while retaining that standard's measured values.

Fit ordinary least squares with a free intercept: response = slope × concentration + intercept, using included standards. Show the fit and response residuals (measured minus fitted response) for the included standards. Retain decimal precision in calculations. Let the user correct a measured response and reverse the correction.

Unknown samples use id,label,response. Compute concentration from the current fitted line. Export the current unknown results as UTF-8 CSV: id,label,response,concentration, using mg/L and at least six decimal places for non-integer calculated values. Export standards in their original five-column format. Preserve IDs, order and labels, including quotes and line breaks.

Keep the current analysis locally so reloading the page resumes it, including edits and exclusions. A complete work file retains all standards, inclusion choices, unknowns and the current analysis so someone can continue in a fresh browser. A result export is a separate artifact. The demonstration data may be available to try; make it possible to start an empty analysis with the user's own files.
