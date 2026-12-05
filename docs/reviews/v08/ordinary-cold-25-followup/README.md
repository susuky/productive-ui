# Ordinary cold 25 — builder follow-up

**P10, G10, H28 and the font exporter repair are ready for independent review.**

- [Repair report](repair-report.md): behavior, matched comparisons, actual validation and retained failures.
- [Exact public manifest](public-manifest.json) and [readable file list](public-manifest.md).
- [Source freeze](source-freeze.json) and [lifecycle cleanup](cleanup.json).
- [Source and consumer provenance](sources.md).

## Candidates

| Candidate | Open |
|---|---|
| P10 | [Pottery roster](../../../studies/plain-brief-pottery/refinement-10/app/) |
| G10 | [Equipment lending](../../../studies/plain-brief-gear/refinement-10/app/) |
| H28 | [Homepage](../../../studies/stillwork/refinement-28/) · [Workspace](../../../studies/stillwork/refinement-28/demo/?scene=inbox&mode=after) |

## Integration

- [Canonical H28 patch](../../../../evidence/v08/ordinary-cold-25-followup/H28-canonical-integration.patch)
- [H28 verifier and native fixture patch](../../../../evidence/v08/ordinary-cold-25-followup/H28-verification.patch)
- [P9 → P10 source diff](../../../../evidence/v08/ordinary-cold-25-followup/P9-P10-source.patch)
- [G9 → G10 source diff](../../../../evidence/v08/ordinary-cold-25-followup/G9-G10-source.patch)
- [Font exporter diff](../../../../evidence/v08/ordinary-cold-25-followup/font-exporter.patch)
- [Focused permanent font tests](../../../../scripts/export-design-system.test.py)

## Evidence entry points

- [Original authored inputs](../../../../evidence/v08/ordinary-cold-25-followup/original-input.json)
- [P/G matrix results](../../../../evidence/v08/ordinary-cold-25-followup/matrix-results.jsonl) · [H matrix results](../../../../evidence/v08/ordinary-cold-25-followup/H28-matrix-results.jsonl)
- [P whitespace comparison](../../../../evidence/v08/ordinary-cold-25-followup/P9-P10-matched-whitespace.json)
- [G navigation comparison](../../../../evidence/v08/ordinary-cold-25-followup/G9-G10-matched-navigation.json)
- [H entry comparison](../../../../evidence/v08/ordinary-cold-25-followup/H27-H28-matched-discovery.json)
- [P native restore](../../../../evidence/v08/ordinary-cold-25-followup/P10-native-fresh-roundtrip.json) · [G native restore](../../../../evidence/v08/ordinary-cold-25-followup/G10-native-fresh-roundtrip.json) · [H native restore](../../../../evidence/v08/ordinary-cold-25-followup/H28-native-fresh-roundtrip.json)
- [Original H27 native backup in H28](../../../../evidence/v08/ordinary-cold-25-followup/H27-H28-original-native-upgrade.json)
- [Actual Chrome font consumer](../../../../evidence/v08/ordinary-cold-25-followup/font-export/actual-Chrome-consumer.json)
- [Final gate execution records](../../../../evidence/v08/ordinary-cold-25-followup/verification-output/gates.json)
- [Quantitative evidence](../../../../evidence/v08/ordinary-cold-25-followup/quantitative-summary.json)
- [Passive browser events](../../../../evidence/v08/ordinary-cold-25-followup/native-events.jsonl) · [Operations and timing](../../../../evidence/v08/ordinary-cold-25-followup/operations.jsonl) · [Font measurements](../../../../evidence/v08/ordinary-cold-25-followup/font-measurements.jsonl)
- [Screenshots](../../../../evidence/v08/ordinary-cold-25-followup/screenshots/) · [Native downloads and stable copies](../../../../evidence/v08/ordinary-cold-25-followup/downloads/)

The sealed [original phase 1](../ordinary-cold-25/README.md) and [phase 2](../ordinary-cold-25-phase2/README.md) remain unchanged. This follow-up performs repairs and records builder evidence.
