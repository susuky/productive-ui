# Repair Bench — self-assessed Phase 2 sample

The initial working implementation is preserved in `.artifacts/atlas-cold-115/phase2/first-delivery`. The improved implementation is in `.artifacts/atlas-cold-115/phase2/candidate`.

Start the static server from the repository:

```sh
/home/nvidia/ping/markword/.venv/bin/python -m http.server 24229 --bind 127.0.0.1 --directory .artifacts/atlas-cold-115/phase2
```

Open `http://127.0.0.1:24229/candidate/`. Use Restore to choose `evidence/v08/atlas-cold-115/phase2/final-native-export.json`, confirm the visible replacement dialog, and wait for Backup restored. This restores the exact two authored repairs, five tasks, four parts, notes, dates, IDs, relationships and record timestamps. The notebook uses the current browser profile. Once the service worker has activated, the same origin and profile can reopen offline.

Use New repair, native form fields, task/part controls and Save. Notes opens a focused editor; Work returns to the worksheet without replacing its text control. Export backup saves the native JSON envelope. The original, restored and offline exports are retained in the evidence folder.

The operated browser profiles and HTTP runtimes were removed after verification. The complete editable source, first delivery and evidence remain. No dependencies or media were copied.
