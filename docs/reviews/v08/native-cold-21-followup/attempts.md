# Native builder attempts

Original product/review stay sealed at a3fa2a8bf3a135096426839f6047ebd6ad3c5177 and 83678cd337e799ea6ce06126a7a7c7579fd1618c. These are follow-up builder attempts.

## Online 01 — candidate regression

[Run 47546348250](https://github.com/susuky/productive-ui/actions/runs/47546348250), job 145755711537, candidate 256b56d9ac84c536c09967a996a152424d88cf3f. Compile and installation succeeded. The normal test failed at the first title-field tap after the genuine empty start. Native test duration: 25.021 seconds. AX5 was skipped because its required original saved content had not been created.

The raw accessibility hierarchy reports the metadata ScrollView at x=32, y=192.3, width=338, height=0. Its title field is present at y=230.3 but is not hittable. This is a regression introduced by the builder's new metadata height preference. The correction keeps nonzero measurements and reduces child measurements using their maximum. UIKit note focus is also separated from SwiftUI metadata focus before the next native run.

The same original long input, caret-end, exact continuation, save/reopen, horizontal-bound and draft-truth assertions remain in the next attempt. A new-form screenshot is added before the first field tap.

Original archive: online-01/originals/native-cold-21-followup-47546348250.zip (64,188,132 bytes). Every raw export and complete workflow log remains under evidence/v08/native-cold-21-followup/online-01. No failed original is replaced.
