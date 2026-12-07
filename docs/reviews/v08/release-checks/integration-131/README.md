# Training Atlas127 — actual frontend integration

The eleven frozen frontend files from [evolution127](../../atlas-evolution-127/report.md) were integrated into the actual Training Atlas project and deployed through its existing service. The actual project TypeScript check exited 0 in 13.662 seconds; Vite exited 0 in 5.369 seconds.

[Open Training Atlas](https://app.training-atlas.workers.dev/) · [exact source patch](actual-source.patch) · [effective source manifest](../../atlas-evolution-127/effective-manifest.json)

## Observed change

| Operated condition | Before | Integrated layout |
|---|---:|---:|
| First-use hero, 1440×960 normal text | 334.89px | 188.80px |
| First-use hero, 390×844 normal text | 222.66px | 146.39px |
| Three ordinary completed sets, 320×568 true 200% text | 466.17px | 246.61px |
| Ordinary phone completed row | 108px | 61px |

The current session tools share the existing row. Pending edits show Save; completed sessions expose Reuse in the existing menu position. Full weight meaning remains in exercise metadata and accessible field names. Mixed weight/time/repetition records preserve their native layout. Newly mounted pending inputs and wide saved values have a separately recorded final follow-up.

The 16-case matched matrix and original cold test belong to the first source freeze. The four-file final follow-up has its own pending→save→reload→restore evidence. Every source stage, original failure and full native comparison remains in the implementation report.

## Deployment evidence

The deployed entry is `index-x6ViPUp1.js` with `index-Crqd3JdW.css`. The public browser observation at **2026-12-07 00:43:19 UTC** returned HTTP200, loaded the current entry and reported no page errors. Backend, database, environment and service process were preserved.

[Actual integration, checks and deployment records](https://github.com/susuky/productive-ui/tree/main/evidence/v08/release-checks/integration-131) contain exact before/after source files, the actual build logs and served-entry observations. The actual project source was neither staged nor committed. A fresh independent reviewer received this exact built distribution with an isolated workspace and no previous review context.
