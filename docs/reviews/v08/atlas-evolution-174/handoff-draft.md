# Atlas174 narrow layout repair

Baseline: release-integration-171/current-source (491 files), with compiled baseline dist-integrated-actual. Accepted scope is history and training-preferences intrinsic layout. F02 and all other source remain frozen.

Initial concrete causes: history mobile page-heading flex-wrap:nowrap plus unshrinkable primary action; training-preferences header keeps Heart rate zones beside its heading despite insufficient inline size. Proposed overlay modifies only Training.css and Settings.css. Native before/after evidence and source acceptance are pending.
