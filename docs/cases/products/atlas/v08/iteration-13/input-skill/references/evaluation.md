# Evaluation: compare outcomes under the same conditions

## Define the case before running it

Choose a real task with a visible result: find a failed run, inspect its output, change a filter, and return to the same list. Use a shareable fixture with original or appropriately licensed content.

Freeze the starting code, task prompt, data, viewport, and evaluation checks for a comparison. Keep the evaluator's expected outcomes out of the builder's task prompt. Give every candidate the same functional requirements and tools.

Record the declared model, available reasoning setting, execution budget, skill version, and tools. Use the actual provenance supplied by the host. Include token usage or cost only when the runtime exposes it.

## Use acceptance gates before preferences

Reject a candidate when the required task fails, data is lost, results are incorrect, necessary features disappear, or an applicable critical accessibility path breaks.

Record the following dimensions for every completed artifact, including a candidate with a failed gate. Collect visual preference before revealing functional results, so a gate failure cannot select the visual comparison pool. Release acceptance requires both completed task gates and an accepted design judgment:

| Dimension | Evidence |
|---|---|
| Task completion | Correct saved result from the defined starting state |
| Action cost | Deliberate actions and the exact sequence |
| Time | Repeated observed task trials or traces with the environment stated |
| Visual quality | Matched images and a blind rubric for hierarchy, readability, coherence, and character |
| Responsive behavior | Same task at target sizes and relevant input conditions |
| Change cost | Actual files, dependency changes, and exposed runtime resource use |

Show dimension results and gate failures beside any aggregate. Fix weights before evaluation and keep raw observations available. Use the bundled [interface audit](../scripts/audit-interface.mjs) and [workspace meter](../scripts/measure-workspace.mjs) with matching selectors and conditions. Inspect the rendered states and complete the task after those checks.

## Compare skills fairly

Include a no-skill baseline and relevant competitors. Select a competitor's intended workflow and recommended invocation from its current documentation. If a skill requires a service or capability, make that condition explicit in the run setup.

Use fresh workspaces and independent contexts. Prevent one candidate from seeing another candidate's output or the evaluator's diagnosis. Repeat independent runs and publish every attempt in the chosen batch, including failures.

If the runtime cannot hold the model or resource budget equal, group those results by their actual condition. Add the matched comparison when the condition is available.

## Blind visual judging

Use identical content, viewport, zoom, and starting state. Randomize candidate order and hide names during judgment. Ask reviewers to find the first action and explain hierarchy, reading comfort, consistency, and product character.

Provide the task with the screenshots so a dense operations screen is judged for operations. Review interactive behavior separately through its actual workflow.

Retain votes and short reasons, reveal candidate identities after judgment, and state how many people or agents judged each comparison. Keep an agent review labeled with the supplied reviewer provenance. If the user requests a score, fix the rubric before judging, give the first impression and visual craft explicit weight, and require an observed reason for each mark. Preserve the original review and record repairs in a later review. The repository's [design quality rubric](https://github.com/susuky/productive-ui/blob/main/docs/design-quality-rubric.md) provides one case-review format.

## Evidence for a world-class quality target

For a claim about raising a novice's delivery level, evaluate a plain-language brief without extra design instructions, an existing real product, and an external established polished interface. Use the same-model control, relevant competing skills, and independently chosen mature references. Ask reviewers to compare useful task results, visual craft and frontend behavior in realistic states; don't turn minor defects or passing checks into an aesthetic ranking. A candidate must preserve the original strengths as well as create a concrete gain.

Publish the actual scope: designed examples, direct applied-product experiments, fresh-agent skill evaluations and independent human preference trials are different kinds of evidence. A direct applied-product experiment is valuable for discovering a transferable method and validating a patch. Keep it distinct from a controlled causal comparison of skills.

## Keep evidence useful

Save the initial fixture, prompt, result, exact check output, and screenshots needed to replay the case. Use normal repository version history to identify source versions.

Publish demonstrated improvements with their scope:

- A designed example shows a particular design decision under controlled content.
- A product case shows changes to an existing application.
- A skill evaluation compares independent generations under declared conditions.

A geometry measurement supports the screen-space claim it measures. For a speed claim, run the timed task. For a quality claim, show the rubric and observations.

## Accept outside contributions

Provide one small case format, a task prompt, and a runnable evaluator. Let contributors add another skill or case without modifying the scoring logic. Review fixture rights, reproducibility, and the expected outcome before including a submission.

Use the same acceptance gates for Productive UI and every other candidate. Publish a losing result when it is what the run produced, and use the failure to improve the next version.
