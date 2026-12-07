# Native format observations

## Stillwork documents bundle

The complete documents export has keys app, version, exportedAt, notes and conversations. For document2, its current working text including the unsaved addendum is emitted at $.notes[1].body. The old separately saved body is not a separate field in this format. The reply draft remains at $.conversations[0].draft. The full workspace format keeps saved notes and noteDrafts separately.

Native documents import/export preserves every field of that original documents artifact, including its full current text, IDs, links and times; the raw diff changes only exportedAt. The complete workspace import/export preserves the separately stored saved and draft states. See stillwork-documents-field-locations.json and both complete original exports.

This locates the exact native representation behind the report's draft-content observations. The original Phase1 score and deductions remain sealed.
