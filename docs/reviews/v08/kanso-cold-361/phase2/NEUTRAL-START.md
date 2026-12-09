# Neutral entry — Soundings complete day

Use this entry before reading any review, score or prior findings.

## Ordinary work

A harbour shift records three water observations. Each observation has its full field note; the day also contains earlier saved notes and unfinished evening text. Use the interface to compare the readings, read the complete material, make a useful handover correction, leave some real work unfinished, return later and give the complete editable day to the next shift.

Choose your own meaningful wording. Retain all supplied paragraphs, original values and earlier full text. Record your own first impression and criteria before studying implementation or operation details. No desired score is supplied.

## Supplied material

- Complete original day: evidence/v08/kanso-cold-361/phase2/original-full-day-with-pending.json
- Complete final product source: .artifacts/kanso-cold-361/phase2-soundings-final-source/
- Original first-build source: .artifacts/kanso-cold-361/phase2-first-build-source/
- Unique Skill used for the build: .artifacts/kanso-cold-361/phase2-skill-used/

The first-build folder and review/evidence folders are retrospective material. Start with the final product and original day for a fresh product impression.

## Start the product

From the extracted project root, using Python 3:

```bash
python3 .artifacts/kanso-cold-361/phase2-soundings-final-source/server.py 26980 .artifacts/kanso-cold-361/phase2-replay-A
```

Open http://127.0.0.1:26980/ in a new browser profile. A new runtime starts with the complete original day. A runtime that already exists resumes its saved day.

For an empty recipient, use a different new runtime and a separate new browser profile:

```bash
python3 .artifacts/kanso-cold-361/phase2-soundings-final-source/server.py 26981 .artifacts/kanso-cold-361/phase2-replay-C --empty
```

Open http://127.0.0.1:26981/. Prove its empty state using Download before importing a complete native day through Open log. Add real work, download it and repeat with another empty runtime/profile.

For recorded actions, full source reading and retrospective results, proceed to PHASE2-REPLAY.md after sealing your own first impression.
