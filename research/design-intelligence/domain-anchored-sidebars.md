# Domain-Anchored Workbench Sidebars (Distillation)

Generic SaaS sidebars fail because they treat the left rail as a flat list of links with equal visual weight. Across ten distinct high-craft desktop workspaces (research, audio, automation, recruiting, live analytics, ML evaluation, CRM, logistics, architecture, and scheduling), strong sidebars act as a **compact command instrument** tailored to the product's real work.

## 1. Universal Four-Zone Vertical Anatomy

Keep every `240–280px` sidebar organized into four predictable vertical zones so navigation stays scannable while domain state remains live:

1. **Identity & Top Entry Zone**: Workspace mark + collapse/create controls paired with **one** primary entry grammar matched to the job:
   - **High-contrast Primary CTA** (`+ New research ⌘K`, `+ Create audio ⌘K`) when creation is the dominant loop.
   - **Inline Command Search** (`Find a workflow ⌘K`, `Search runs ⌘K`, `Order or tracking ID ⌘K`) when lookup is primary.
   - **Segmented Scope Tabs** (`Hiring | People | Reports`, `My deals | Team | Forecast`) when switching top-level lenses.
   - **Inverted Dark Header Cap** (Parcel) or **Project Hero Thumbnail** (Atrium) or **Live Telemetry/Calendar Hero** (Pulse, Tempo) when grounding the active object immediately beats a generic button.
2. **Core Navigation with Live Counters**: 4–6 primary items using a subtle tonal active-row pill, crisp `1px` hairlines, and right-aligned `tabular-nums` counts (`38`, `124`, `64`) or solid unread/action badges (`6`, `Beta`, `+`). Never pad with empty placeholders.
3. **1–2 Domain-Anchored Working Modules (The Recognizable Middle)**: Replace generic link folders with the 1–2 live objects users actually check mid-task:
   - **Contextual Tree / Recency**: Indented sub-tree with subtle guide lines (`OPEN NOTEBOOK` → leaf counts & shortcuts; `Drawings` → `A1 Plans / A2 Elevations / A3 Sections`) plus compact relative timestamps (`12m`, `3h`, `1d`).
   - **Interactive Micro-Cards**: Pinned workflows with app-chain icons + live on/off toggles; model pool toggles; voice library with inline preview play buttons; low-stock alerts with thumbnails and remaining counts (`2 left`).
   - **Micro-Telemetry & Queues**: Active role funnel with multi-segment bar; Q2 quota barcode/tick meter (`$186k of $250k · 74.4%`); 24-hour run histogram (`Healthy`); saved reports with inline sparklines; today's schedule/interviews/closing deals with attendee avatar stacks and meeting badges.
4. **Pinned Operational Footer + Account**: Anchor 1 live operational widget above the user profile row—never a marketing upsell banner:
   - Mini media player with waveform scrubber, active model/source pill, monthly spend bar (`$84.00 / $200`) + footer CTA, carrier pickup countdown (`12 of 18 packed` + radial ring), pinned drawing revision preview (`In review · 2 comments`), or timezone + local-time toggle.

## 2. Ten Domain Archetypes

| Archetype | Surface Polarity | Top Entry Grammar | Signature Middle Module | Pinned Footer Module |
|---|---|---|---|---|
| **Research / Knowledge** | Warm light neutral | Dark full-width CTA (`⌘K`) | Active notebook tree + recent history | Model/source toggle strip |
| **Audio / Media Studio** | Deep obsidian dark | Inverted white CTA (`⌘K`) | Voice library (avatar + inline play) + engines | Mini waveform player + credit ring |
| **Workflow Automation** | Cool light neutral | Inline search (`⌘K`) | Pinned workflow toggle cards (paused = muted) | 24h run histogram + health status |
| **Recruiting / ATS** | Crisp light neutral | 3-way segmented tabs | Active role funnel bar + today's interviews | Scorecards-due alert + team avatars |
| **Live Analytics** | Deep charcoal dark | Live visitor heatmap hero | Saved reports with inline sparklines | Connected data sources (live dots) |
| **ML Eval / Model Lab** | Dual-rail (dark `44px` icon rail + light panel) | Inline search (`⌘K`) | Model pool toggles + recent run radial rings | Monthly spend bar + dark Compare CTA |
| **Sales / CRM** | Warm light paper | 3-way scope tabs | Quota tick-bar card + closing-this-week queue | Connected CRM/mail sync status |
| **Logistics / Fulfillment** | Inverted dark header cap + light body | Dark embedded tracking search | Sales channels + low-stock thumbnail alerts | Carrier pickup card + packed ring |
| **Architecture / Project** | Light editorial | Project hero photo + team | Indented drawing tree + versioned linked files | Pinned floor-plan revision card |
| **Calendar / Scheduling** | Minimal light | Embedded mini-month calendar | Today's compact agenda with attendee stacks | Local-time toggle + TZ / video strip |

## 3. Craft & Accessibility Invariants

- **Dual-Rail vs. Single-Rail Discipline**: Use a narrow `44–52px` dark icon rail + `220–240px` light secondary panel (Criterion) only when the app has `>= 2` genuinely distinct top-level workspaces; otherwise stay single-rail (`240–280px`).
- **Typography & Contrast Floors**: Keep micro-section headers (`OPEN NOTEBOOK`, `MODEL POOL`, `LAST 24 HOURS`) and counters at `>= 12px` (`0.75rem`) with `>= 4.5:1` contrast (dark muted ink on light, soft slate on dark) and `font-variant-numeric: tabular-nums` on every count, ratio, price, and time.
- **Honest Operational States**: Visually differentiate active vs. paused/standby items (muted card surface for paused workflows, explicit `Default` vs. `Standby` labels, live status dots paired with text rather than color alone).
- **Zero Chrome Duplication on Narrow Viewports**: Below `900px`, collapse the sidebar into a slide-over drawer with a `>= 44×44px` trigger; promote at most one primary CTA or live status pill to the compact top bar so the main task stays above the fold.
