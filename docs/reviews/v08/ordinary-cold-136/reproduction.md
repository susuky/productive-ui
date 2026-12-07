# Reproduction notes
Use the exact frozen URLs in report.phase1.md. Run from the productive-ui repository.
The review uses /home/nvidia/ping/markword/.venv/bin/python and installed Chromium at /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome.
Create only .artifacts/ordinary-cold-136/ before launching a retained driver. Warm driver: docs/reviews/v08/ordinary-cold-136/driver.py. Cold driver: driver-cold.py.
Each stdin line is a JSON object with id and code. Exit is {"id":"exit","code":"EXIT"}. Keep every packet below 3950 UTF-8 bytes.
The original operation order and exact authored strings are in evidence/v08/ordinary-cold-136/operations.jsonl. Both complete process transcripts preserve received packets, output, errors, corrections, and exit codes.
The initial scaler in driver.py is superseded by scale_fixed defined in the operation transcript. Use that clean-baseline implementation; it restores prior overrides, measures native computed font sizes, and sets exactly double with important priority. Do not reuse the invalid first title-enlargement attempt.
Native whole-object comparison: run compare-native.py with two native JSON paths. The algorithm has no excluded keys, truncation, or string normalization; list order and all complete values are compared. The original complete diff files remain under evidence.
For photo, import photo-eml-attachment-2.json, decoded from photo-original-inquiry.eml. The attachment is actual downloaded email content.
For cold reproduction, close all owned browser processes, record that their process IDs are gone, start a fresh persistent browser at about:blank with offline=true before first navigation, then read/edit/save/reload/export. Do not stop the shared 19544 server.
The review browser is now closed and disposable profile removed. The full original native exports can recreate the fictional data through native import.
