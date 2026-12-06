# Complete native payload differences

These tables enumerate every actual recursive difference. The JSON evidence retains both complete record arrays. Existing native envelope digest fields are compared as opaque exported values; no digest computation was added.

## native-original-to-main

Source: [native-original.atlas](../../../../evidence/v08/atlas-evolution-120/native-original.atlas); destination: [native-main-export.atlas](../../../../evidence/v08/atlas-evolution-120/native-main-export.atlas).
Records: 20 → 20. IDs in stream order equal: True. Timestamp fields compared: 60.

### record_differences

| Field | Before | After |
|---|---|---|
| `records[0].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[1].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[2].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[3].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[4].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[5].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[6].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[7].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[8].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[9].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[10].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[11].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[12].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[13].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[14].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[15].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[16].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[17].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[18].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `records[19].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |

### stream_header_differences

| Field | Before | After |
|---|---|---|
| `stream_metadata[0].value.ownerId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |

### envelope_differences

| Field | Before | After |
|---|---|---|
| `envelope.checksum` | `"f3a0db88b376debae0b347fd617ec037f055da25002ab5f49c82176b10512ed6"` | `"cef55dddcaa13ac90eccf32cc2c19c8441b14223d6219a75086fb1b6fe02666e"` |
| `envelope.createdAt` | `"2026-12-06T21:21:50.408Z"` | `"2026-12-06T22:04:47.778Z"` |
| `envelope.entries[0].chunks[0].sha256` | `"14b156e1f47e73b9570757fb9c52c493ca0ccdba0539d101646093cd43f2d7ad"` | `"1177fb92b0d8560479e468e4c87a6cc9dff4237b896b616e962c3b1be34d7110"` |
| `envelope.entries[0].sha256` | `"14b156e1f47e73b9570757fb9c52c493ca0ccdba0539d101646093cd43f2d7ad"` | `"1177fb92b0d8560479e468e4c87a6cc9dff4237b896b616e962c3b1be34d7110"` |
| `envelope.id` | `"8e8ee95e-2d41-4d9b-a82c-7aafe72fe448"` | `"96eb405f-2881-4734-97f5-7d9e9626667a"` |
| `envelope.ownerId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"44898805-ff97-43cd-90a5-748947e1739e"` |
| `envelope.snapshotRevision` | `29` | `20` |

## native-main-to-fresh

Source: [native-main-export.atlas](../../../../evidence/v08/atlas-evolution-120/native-main-export.atlas); destination: [native-fresh-reexport.atlas](../../../../evidence/v08/atlas-evolution-120/native-fresh-reexport.atlas).
Records: 20 → 20. IDs in stream order equal: True. Timestamp fields compared: 60.

### record_differences

| Field | Before | After |
|---|---|---|
| `records[0].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[1].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[2].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[3].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[4].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[5].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[6].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[7].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[8].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[9].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[10].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[11].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[12].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[13].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[14].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[15].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[16].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[17].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[18].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[19].userId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |

### stream_header_differences

| Field | Before | After |
|---|---|---|
| `stream_metadata[0].value.ownerId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |

### envelope_differences

| Field | Before | After |
|---|---|---|
| `envelope.checksum` | `"cef55dddcaa13ac90eccf32cc2c19c8441b14223d6219a75086fb1b6fe02666e"` | `"4c574956a5d2f1dd9fc3dfeed640f80279ff89683c16d2f2b491ca0f68ced282"` |
| `envelope.createdAt` | `"2026-12-06T22:04:47.778Z"` | `"2026-12-06T22:05:28.150Z"` |
| `envelope.entries[0].chunks[0].sha256` | `"1177fb92b0d8560479e468e4c87a6cc9dff4237b896b616e962c3b1be34d7110"` | `"2b9ac58d015fb0a80eff3aceba2ea9af9d08e9ab8ee4bac5e2f5c197c9b93492"` |
| `envelope.entries[0].sha256` | `"1177fb92b0d8560479e468e4c87a6cc9dff4237b896b616e962c3b1be34d7110"` | `"2b9ac58d015fb0a80eff3aceba2ea9af9d08e9ab8ee4bac5e2f5c197c9b93492"` |
| `envelope.id` | `"96eb405f-2881-4734-97f5-7d9e9626667a"` | `"1e9bac9e-e476-4b68-8af5-1488fe6d8177"` |
| `envelope.ownerId` | `"44898805-ff97-43cd-90a5-748947e1739e"` | `"e777b050-f492-496b-8614-84f173710520"` |

## native-original-to-fresh

Source: [native-original.atlas](../../../../evidence/v08/atlas-evolution-120/native-original.atlas); destination: [native-fresh-reexport.atlas](../../../../evidence/v08/atlas-evolution-120/native-fresh-reexport.atlas).
Records: 20 → 20. IDs in stream order equal: True. Timestamp fields compared: 60.

### record_differences

| Field | Before | After |
|---|---|---|
| `records[0].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[1].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[2].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[3].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[4].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[5].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[6].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[7].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[8].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[9].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[10].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[11].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[12].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[13].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[14].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[15].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[16].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[17].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[18].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `records[19].userId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |

### stream_header_differences

| Field | Before | After |
|---|---|---|
| `stream_metadata[0].value.ownerId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |

### envelope_differences

| Field | Before | After |
|---|---|---|
| `envelope.checksum` | `"f3a0db88b376debae0b347fd617ec037f055da25002ab5f49c82176b10512ed6"` | `"4c574956a5d2f1dd9fc3dfeed640f80279ff89683c16d2f2b491ca0f68ced282"` |
| `envelope.createdAt` | `"2026-12-06T21:21:50.408Z"` | `"2026-12-06T22:05:28.150Z"` |
| `envelope.entries[0].chunks[0].sha256` | `"14b156e1f47e73b9570757fb9c52c493ca0ccdba0539d101646093cd43f2d7ad"` | `"2b9ac58d015fb0a80eff3aceba2ea9af9d08e9ab8ee4bac5e2f5c197c9b93492"` |
| `envelope.entries[0].sha256` | `"14b156e1f47e73b9570757fb9c52c493ca0ccdba0539d101646093cd43f2d7ad"` | `"2b9ac58d015fb0a80eff3aceba2ea9af9d08e9ab8ee4bac5e2f5c197c9b93492"` |
| `envelope.id` | `"8e8ee95e-2d41-4d9b-a82c-7aafe72fe448"` | `"1e9bac9e-e476-4b68-8af5-1488fe6d8177"` |
| `envelope.ownerId` | `"770be7a1-58e8-448f-8765-b44c52020c7a"` | `"e777b050-f492-496b-8614-84f173710520"` |
| `envelope.snapshotRevision` | `29` | `20` |

## native-post-edit-differences

Source: [native-main-export.atlas](../../../../evidence/v08/atlas-evolution-120/native-main-export.atlas); destination: [native-after-edit-restored.atlas](../../../../evidence/v08/atlas-evolution-120/native-after-edit-restored.atlas).
Records: 20 → 20. IDs in stream order equal: True. Timestamp fields compared: 60.

### record_differences

| Field | Before | After |
|---|---|---|
| `records[2].revision` | `3` | `5` |
| `records[2].updatedAt` | `"2026-12-06T21:16:06.715Z"` | `"2026-12-06T22:07:48.711Z"` |
| `records[8].revision` | `2` | `3` |
| `records[8].updatedAt` | `"2026-12-06T21:18:47.686Z"` | `"2026-12-06T22:13:59.564Z"` |

### stream_header_differences

| Field | Before | After |
|---|---|---|
| — | Equal | Equal |

### envelope_differences

| Field | Before | After |
|---|---|---|
| `envelope.checksum` | `"cef55dddcaa13ac90eccf32cc2c19c8441b14223d6219a75086fb1b6fe02666e"` | `"3da518bab22aae6174025c41e0d360fb39c72fe6ecf2a028910bfcc35837c388"` |
| `envelope.createdAt` | `"2026-12-06T22:04:47.778Z"` | `"2026-12-06T22:14:50.995Z"` |
| `envelope.entries[0].chunks[0].sha256` | `"1177fb92b0d8560479e468e4c87a6cc9dff4237b896b616e962c3b1be34d7110"` | `"11a5f1f526207e7d0e93e6c7fe94da38011cee878911ad756dc33fa609647728"` |
| `envelope.entries[0].sha256` | `"1177fb92b0d8560479e468e4c87a6cc9dff4237b896b616e962c3b1be34d7110"` | `"11a5f1f526207e7d0e93e6c7fe94da38011cee878911ad756dc33fa609647728"` |
| `envelope.id` | `"96eb405f-2881-4734-97f5-7d9e9626667a"` | `"a89ceb76-6860-412a-9fc1-8e64fd8127af"` |
| `envelope.mode` | `"full"` | `"incremental"` |
| `envelope.parent` | `"<absent>"` | `{"id": "96eb405f-2881-4734-97f5-7d9e9626667a", "checksum": "cef55dddcaa13ac90eccf32cc2c19c8441b14223d6219a75086fb1b6fe02666e"}` |
| `envelope.snapshotRevision` | `20` | `23` |
