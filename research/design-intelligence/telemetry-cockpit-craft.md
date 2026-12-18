# Dark-Mode Telemetry & Biometric Cockpit Craft (Distillation)

Distilled from commercial-grade dark telemetry interfaces (WHOOP, Oura, Linear, Raycast, Apple Health, and live critique of `Training Atlas` Health Dashboard) to bridge the gap between "functionally clean" and "world-class visual & decision craft".

## 1. Surface & Elevation Discipline (No Neon Slop)
- Use 3 tightly stepped neutral-cool dark surfaces (`#0b0f13` canvas → `#11161c` card → `#171e26` active/inset control) separated by crisp `1px` low-alpha hairlines (`rgba(255,255,255,0.06–0.10)`) rather than heavy drop shadows or glowing borders.
- Reserve saturated color strictly for semantic data states (e.g., Sleep cyan-ice, Recovery amber/green, Strain electric blue, HR zones, stress tiers). Keep navigation chrome and passive labels desaturated (`#8b96a3`–`#a3aebc`).

## 2. Hero Rings + Vitals Matrix Pairing
- Pair 2–3 primary composite readiness scores (radial rings with thick rounded caps, tabular numerals, and clear track contrast) beside a structured 2×3 vitals matrix (`HRV`, `RHR`, `SpO2`, `Skin Temp`, `Resp Rate`, `Stress`).
- Every vital cell needs **three scannable layers**: label (muted), value + unit (`tabular-nums`, tight unit kerning), and **decision context** (delta vs. 7-day/30-day baseline, not just a timestamp). Without baseline delta, raw numbers force the user to memorize their own norm.

## 3. Unified Telemetry Strip & Empty-Slot Hygiene
- Keep secondary daily metrics (steps, burn, intake, grip, HR zones) on a single horizontal strip with subtle vertical dividers.
- Never let unlogged/null metrics (`— kg`, `— kcal`) occupy equal visual weight alongside populated telemetry. Collapse empty optional inputs into a compact inline log trigger or clearly separate logged readouts from quick-entry affordances.

## 4. Time-Series & Hypnogram Data-Ink Craft
- **Hypnograms (sleep stages)**: Maximize luminance/hue separation between adjacent stages (`Awake`, `REM`, `Light`, `Deep`) so 2-second morning scanning works without reading axis labels. Pair the chart with right-aligned duration + percentage columns (`tabular-nums`) and a bottom composite summary (`Deep + REM`).
- **Continuous distribution curves (stress / HR)**: Eliminate unlabeled orphan ratios (e.g., `0 / 3` must name its unit/threshold). Pair the curve with a proportional stacked summary bar below showing exact time spent in each semantic tier (`Low / Med / High`).

## 5. Language & Typographic Cohesion
- Do not mix uppercase English hero labels (`SLEEP / RECOVERY / STRAIN`) inside an otherwise Traditional Chinese interface unless paired intentionally as secondary micro-tags under unified primary language labels.
