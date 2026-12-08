# Capability refinement 272

Frozen candidate: `docs/reviews/v08/capability-refinement-272/candidate/productive-ui`  
Frozen at: **2026-12-08T08:58:36.000Z**  
Durable task: `86b6b189e105408f884c1874c12c3589`

## Result

Productive UI now has an explicit, executed route to the two workflows retained in review266: a maintained deterministic source engine with project host feedback, and branded publication diagrams with a current catalogue and real check/render/export tools. The candidate adds two reference chapters and their core entry points. It contains no new executable scripts, dependency binaries, or copied audit framework.

The baseline is the frozen57-file Skill268 package. Candidate272 has59 files:56 unchanged, one edited core, two new references. The core also scopes record-first composition to record-based products and describes broad evolution through active/completed task states. See [source-map.json](source-map.json) and [candidate.patch](candidate.patch).

This is an implementation handoff. Review266's app score95, daily-use/world-class decisions, and two retained-specialist reasons remain sealed. Operator261's85.7 and root's subsequent product changes belong to their own versions. No upgraded score or alternative-output benchmark was assigned here.

## Maintained source audit and host feedback

The original example is **Northline Cycle Works**, a working repair desk with two complete repair jobs. Rosa Lee's Brompton needs rear-brake work while retaining the bell/basket and returning removed pads; Dev Shah's Trek needs a wheel/tyre job with different instructions and collection time. The native UI supports editing notes, saving, and marking a job ready. Its DESIGN.md specified the brand and Arial before the audit.

| Stage | Actual result | Evidence under evidence/v08/capability-refinement-272 |
|---|---|---|
| Original source | CLI exit2,7 findings: low contrast, two tight-leading findings, two tiny-body findings, skipped heading level, Arial style warning | runs/source-before.json; sources/repair-board-before.html |
| Actual source correction | Body instructions11→16px, leading1.15→1.6, dark navy text, corrected h1→h2 hierarchy, more useful interior spacing | sources/repair-board-after.html |
| Corrected, unfiltered | CLI exit2; only Arial warning remained | runs/source-after-unfiltered.json |
| Explicit brand-value policy | Retained the pre-existing offline workshop font; exact overused-font/Arial value exception, reason attributed to agent decision | runs/brand-font-narrow-value-policy.json; sources/repair-board-value-policy.json |
| Corrected, configured | JSON exit0/empty result; SARIF exit0/results0 | runs/source-after-brand-policy.json; runs/source-after.sarif |
| Native edit protocol | Original Write event returned7 findings; configured Edit command after correction returned a clean acknowledgement; Stop command exited0 | runs/hook-before-native-protocol.json; runs/hook-after-configured-command.json; runs/hook-stop-configured-command.json |

The original source, first reports, remaining Arial warning, and narrow policy all remain available. The configured clean result follows six substantive fixes and one documented brand decision.

Native browser use supported the change: Rosa's full approval note was entered and saved before the source edit, then remained after reload. Dev's Ready for collection action remained after another reload. Before/after desktop and390px phone views were inspected; the phone had no horizontal overflow. The screenshots and native state observations are indexed separately.

The host integration used a project-local Claude-shaped PostToolUse/Stop manifest, the actual maintained `hook` executable, and native JSON input/output. The configured command itself was executed. This demonstrates that protocol and command path. A live Claude host turn and the other five documented host adapters were not operated. The exact manifest, enablement configuration, environment, input envelopes, and stdout are retained.

### Single installed Skill operation

Only Productive UI supplies the design workflow. The external npm dependency supplies `detect`, `ignores`, and `hook`. No `impeccable install`, second Skill installation, global hook, login, or account service was used.

The upstream hook's output includes references to /impeccable commands and Skill guidance. Candidate272 explicitly routes those instructions to supported standalone CLI commands when only Productive UI is installed. Automatic host invocation requires the selected host's own project configuration; the Skill reference supplies the current-contract setup route. Source diagnosis, design decisions, actual edits, and rendered verification remain part of the agent's ordinary product work.

## Branded publication diagram

The publication is **Repair handoff**, derived from Rosa's full repair record and the repair desk's existing brand. Its three lanes—Reception, Mechanic, Customer—carry five editable steps and four handoffs. The JSON model, reusable Northline profile, original generator, HTML, and native SVG remain editable. The current official catalogue was retrieved from the README's54 type references; the selected swimlane and primitive guides were read.

| Stage | Actual observation |
|---|---|
| First MCP check | Reported0 problems while the long approval heading extended198.296875px beyond its box in the browser |
| Investigated cause | Upstream static text-fit checking skips CSS-controlled typography/layout |
| Explicit SVG attributes | Exposed3 estimated text-fit findings; the longest heading was a genuine overflow |
| Source correction | Preserved the meaning with shorter deliberate lines,240px nodes, explicit fonts/paint/geometry, and adjusted routes |
| Final result | MCP check0; all12 observed node text bounds had zero left/right overflow; native view and MCP render inspected |
| Export | Real MCP SVG, PNG and PDF operations succeeded; final offline SVG used the upstream standalone --system-fonts flag |

Both the first clean check and the visibly overflowing source are retained. The source correction followed the real rendering evidence. The checker uses conservative text estimates; two of the intermediate estimates were stricter than the browser's actual fit. Candidate272 documents the specific CSS coverage boundary and actual-render inspection.

The first MCP SVG export inserted a remote Google Fonts import despite system-font source. It is preserved as `repair-handoff-mcp-default.svg` and was never opened. The final SVG came from the maintained exporter's supported `--system-fonts` option. No Google request was made.

### Native publication artifacts

| File in evidence/v08/capability-refinement-272/exports | Result |
|---|---|
| northline-profile.json | Reusable project brand profile,465bytes |
| repair-handoff.json | Complete editable model,2372bytes |
| render.cjs | Original project generator,3562bytes |
| repair-handoff.html | Editable native publication,5582bytes |
| repair-handoff.svg | Self-contained system-font export,5699bytes; opened in Chromium |
| repair-handoff.png |2560×1376,142653bytes; opened in Chromium |
| repair-handoff.pdf | One960×516pt page,59577bytes; opened through Poppler, complete text extracted |
| repair-handoff-mcp-default.svg | First unmodified MCP SVG output,6059bytes |

SVG/PNG paint was visually inspected after native opening. The PDF's native metadata reports **Tagged:no**; the candidate reference states the appropriate tagged-document route for an accessible-PDF request.

Playwright's full-page screenshot timed out on the already-open SVG document. The observed document was complete and valid; its first state was preserved, then Chromium's native Page.captureScreenshot captured the same opened SVG. The export was not repeated to conceal this outcome.

## Dependencies, failures, and limits of execution

| Dependency | Executed version | License / source |
|---|---|---|
| Impeccable npm wrapper |4.13.2 | Apache-2.0; original LICENSE retained |
| Native source engine |0.1.36, Linux x64 | Distributed by the maintained npm dependency |
| Diagram Design source package |2.6.197 | MIT; six original Python siblings and LICENSE retained outside candidate |
| Diagram MCP server |1.0.0, protocol2025-06-18 | Actual initialize/tools/list responses retained |
| Python Playwright |1.65.2 | Apache-2.0; owned dependency target |
| Chromium | Existing chromium-1255 | Existing browser installation reused |

GitHub main's captured Impeccable metadata said4.13.1 while the installed npm release was4.13.2; the executed release is identified separately. The62-rule catalogue is an actual CLI response. The54 diagram forms are current catalogue entries; the executed publication was a swimlane.

The directory catalogue API first returned403; the public raw README supplied the catalogue. The first Python environment lacked pip; /usr/bin/python3 installed Playwright into the owned dependency directory. Empty hook-help output and the SVG screenshot timeout also remain in the original session. See [official-sources.json](official-sources.json) for source URLs, retrieval times, versions and licenses.

## Handoff

Use the frozen candidate directory and the patch as the scoped package change. External maintained dependencies stay external. [reproduction.md](reproduction.md) gives exact paths and ordinary commands; [neutral-replay.md](neutral-replay.md) gives a review task without expected findings. [evidence-index.md](evidence-index.md) links the preserved source and native outcomes.

The source example, diagram, dependencies and browser profiles belong entirely to272. Browser profiles, server25500 and MCP process were closed at08:53:21Z. Final worker termination and resource observations are recorded in the cleanup artifacts. Canonical/shared source, formal Atlas/Kanso, prior review scores, and frozen268 inputs were not edited.
