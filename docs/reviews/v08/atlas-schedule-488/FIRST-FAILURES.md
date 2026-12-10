# Training Atlas 488 — first failures retained

## Original product finding

After the native reschedule from 5 to 19 December, frozen 484 retained the moved session in Week 1 and left Week 3 empty. The same state was reproduced at 1440, 390 and 320 px. The underlying scheduled date was already 19 December.

488 changes the presentation grouping to use that current date. The [six strict comparisons](../../../../evidence/v08/atlas-schedule-488/03-native-reschedule-comparison.json) preserve both original and corrected states. The [complete data record](../../../../evidence/v08/atlas-schedule-488/04-complete-data-preservation.json) keeps the unchanged program and versions, plus the sole intentional schedule-date edit.

## Native driver corrections

The first driver addressed the plan using an unsaved draft name. The persisted native plan was **Saturday — Mixed C**. The author read the actual UI, retained the same plan ID, and continued with the correct existing object.

The first exact Week 1 button locator missed the visible draft suffix. The author corrected the locator to the actual control and continued observing the already-rescheduled state. That driver mismatch did not trigger a second reschedule.

## Runtime interruption

The parent's prior 480 controller reached its hard timeout and was drained with exit -9. Its partial observations remain retained. A single owned resumer restored the original input into two new empty states, recorded in [02-native-inputs-r2.json](../../../../evidence/v08/atlas-schedule-488/02-native-inputs-r2.json), and completed the six pairs, complete-data comparison, source replay and final frames.

The original pre-timeout observation and raw driver records remain in their private scope. Public results use the completed, named native states. Earlier 480, 484 and Skill launcher/contract findings retain their own source records.
