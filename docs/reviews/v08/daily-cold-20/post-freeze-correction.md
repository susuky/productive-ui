# Post-freeze correction — Atlas input attribution

Written after the original freeze of 2026-12-05T11:07:32.857312Z. The frozen rubric, verdict, ledger and scores remain unchanged.

## Corrected finding

The original statement that fast field entry reverted in Atlas was caused by my test input method. I filled background controls immediately after clicking Save in an asynchronously closing native settings dialog. At that instant the dialog was still open. The recorded DOM trace contains no weight or reps input/change events; the programmatic select-option action did dispatch RPE events. The intended numeric values never entered the app.

The follow-up repeated the same condition on unmodified iteration20: intended23kg/7/RPE8 returned18kg/10/RPE8. The modal remained open immediately after Save. The weight fill took5.62ms, reps fill3.78ms and select6.87ms. Only the select events appear in the event trace.

Using actual pointer click to focus the field after it becomes interactive, followed by immediate Ctrl+A, inserted24, Tab, Ctrl+A, inserted6 and RPE9 succeeded. There were no fixed sleeps or per-field waiting periods. Record → Save → reopen retained24kg/6/RPE9. A separately created context with empty cookies and origins then logged into the same fictional account through the visible form and read24kg/6/RPE9 from the real backend.

## Effect on the frozen judgement

The data-reversion evidence used in Atlas operations15/20, retention15/20 and the adoption No decision is withdrawn. The original75/100 remains a historical frozen output and must be presented with this correction. No replacement score or adoption decision is assigned by the now source-informed evaluator. The space findings remain supported by screenshots and measurements.

No Atlas data logic is changed for this finding. The application correctly protected background interaction while the modal was active; the test now uses the same click/focus interaction as an ordinary user.

## Evidence

- ../daily-cold-20-followup and evidence/v08/daily-cold-20-followup/events.jsonl: atlas_rapid_before, atlas_rapid_before_readback, atlas_natural_fast_before, atlas_natural_fast_before_readback, atlas_natural_fast_fresh_login_readback.
- evidence/v08/daily-cold-20-followup/rapid-before.py and natural-fast-before.py preserve both methods.
- atlas21-before-fast-input.png, atlas21-before-natural-fast.png and atlas20-natural-fast-fresh-login.png preserve rendered outcomes.
- Source read after freeze: apps/web/src/components/WorkoutForm.tsx saves asynchronously and closes through owner.close() after persistence; apps/web/src/components/ui.tsx uses native dialog.showModal()/close().

This correction does not change the separate Kanso finding, which is being traced against native scene text and actual rendered pixels.
