# Disk measurement source — operational clarification

This note accompanies the frozen [Phase 1 report](phase1.md) and [manifest](phase1-frozen.json). It does not change any score, gate, deduction or UI finding.

The report's **71.77%** cleanup figure was calculated in the owned Python driver as:

```python
shutil.disk_usage('/').used / shutil.disk_usage('/').total * 100
```

The original observed value was 71.77262646665864%; the final pre-exit observation was 71.77886666708004%. These values use Python's total-capacity denominator and are not the `df -h /` Use% figure. Original expressions and values remain in `evidence/v08/ordinary-cold-117/commands.jsonl`, `driver-results.jsonl`, and `runtime-cleanup.json`.

After the freeze, root reported a contemporary **`df -h /` Use% of 76%, with 849 GiB available**. That is root's separate observation, not a second value produced by this reviewer. Both measurements are below the task's strict 80% ceiling; they are retained with their distinct measurement sources.

The single owned PTY process `2304ac7123214dd38d7f28cc0444cb0c` exited normally with code 0 after command `089-shutdown-owned-runtime`. All owned browser contexts and the three temporary profiles had already been closed/deleted. No browser or UI test was reopened to produce this note. The original frozen report and manifest remain unchanged.
