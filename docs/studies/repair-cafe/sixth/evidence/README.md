# Sixth-iteration evidence

This evidence was produced from the shipping skill and the current fifth-version source, with the six-session entered-work fixture. This is a feedback-informed continuation.

## Matched views

| State | Before | Sixth |
|---|---|---|
| Desktop, 1440 × 900 | [Default](before-desktop.png), [assignment](before-desktop-assignment.png) | [Default](after-desktop.png), [assignment](after-desktop-assignment.png), [overlap](after-desktop-overlap.png) |
| Phone, 390 × 640 | [Default](before-phone.png), [assignment](before-phone-assignment.png) | [Default](after-phone.png), [assignment](after-phone-assignment.png), [overlap](after-phone-overlap.png) |
| Narrow phone, 320 × 568 | [Assignment](before-narrow-assignment.png) | [Assignment](after-narrow-assignment.png), [overlap](after-narrow-overlap.png) |
| Short editor, 390 × 480 | [Assignment](before-short-assignment.png) | [Assignment](after-short-assignment.png), [overlap](after-short-overlap.png) |

[Missing end](after-missing-end.png) · [Reversed time](after-reversed.png) · [Requested alternative time](after-other-times.png) · [Saved assignment](after-assignment-saved.png) · [Saved overlap](after-overlap-saved.png) · [Overlap queue complete](after-overlaps-complete.png) · [Long title](after-short-long-title.png)

## Failures and usable controls

- [Assignment write failure at 390 × 480](after-assignment-failure.png)
- [Overlap write failure at 320 × 568](after-overlap-failure.png)
- [Note write failure at 390 × 480](after-note-failure.png)

The probe temporarily makes the app's actual localStorage setItem throw for its existing key. It operates Save, checks retained input and original stored data, then enables the write and uses Save again. Undo failure is also retried. The note path closes while the failure is present, reopens its retained draft, and saves it.

## Raw observations and replay

- [Baseline](baseline.json) and [baseline probe](baseline-probe.py)
- [Rendered composition alternatives](composition-probe.json) and [probe](composition-probe.py)
- [Combined final verification](verification.json) and [replay script](verify.py)
- [First probe attempt](verification-attempt-1.json)
- [Complete second probe attempt](verification-attempt-2.json)
- [Focused long-title follow-up](verification-followup-long-title.json)
- [Focused Undo follow-up](verification-followup.json)

The first probe attempt exposed helper functions only in an init-script scope, used a live checked-elements locator while changing it, and assumed whitespace from innerText. The second attempt resolved those probe errors. Its long-title fixture contained 101 characters against the existing input's 100-character limit. The focused follow-up used a 97-character title. The original attempts remain available, and final verification identifies the runs supplying each accepted check.

## Outputs

[CSV](mend-saturday-rota.csv) · [Standalone HTML](mend-saturday-rota.html) · [HTML opened offline](after-export.png) · [Print rendering](after-print.png)

The downloaded files contain all six original sessions, volunteer names, times, and the entered handover notes. The probe opens the real HTML download using a file URL. The live static app's file-URL assignment save, reload, and Undo were also exercised.

Geometry uses the portable workspace meter with explicit selectors. Pointer reachability is sampled; screenshots supply the paint inspection. The composition and verification JSON retain exact viewports, target bounds, field states, action sequences, focus destinations, and timestamps.
