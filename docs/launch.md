# Launch kit

**Design the whole experience.**

Productive UI turns a plain-language request into visual direction, a complete journey, frontend implementation, and browser verification. It works from a first idea, an existing application, or the next refinement of a product people already like.

- [Repository](https://github.com/susuky/productive-ui)
- [Working examples](https://susuky.github.io/productive-ui/)
- [Margin bookshop](https://susuky.github.io/productive-ui/studies/margin/)
- [Six existing-product studies](https://susuky.github.io/productive-ui/cases/)
- [Usage guide](guide.md)

## Release post — draft

I built Productive UI so you can describe what you want to make and let the agent take the design decisions.

For the new bookshop example, a fresh agent received the shop's purpose and six fictional books. It chose the visual direction, made original covers, and built browsing, search, details, and a reading list that survives the next visit. Then a different fresh agent took over the finished site to improve the repeated visit.

For an existing release queue, the v0.5 run completed 11/11 independent task checks. The same eight records now fit on the desktop, with larger titles; the short phone shows five complete records instead of two. Saved edits, archive/undo, failed-write recovery, and returning to the same queue all work.

The site includes the working outputs, initial versions, prompts, generation notes, screenshots, and checks:

https://susuky.github.io/productive-ui/

Install:

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

Then describe your product or the experience you want to improve. The skill chooses the visual direction, implements the change, and checks the result in the browser.

## Show HN

**Title:** Show HN: Productive UI — an agent skill to design, build, and keep refining an app

**Link:** https://github.com/susuky/productive-ui

**First comment — draft:**

The everyday request I wanted to support was: “Build this; choose the design.” Or, for something already good: “I like this product. Make this repeated task easier.”

Productive UI makes the agent responsible for both the visual finish and the completed task. New directions begin with two small rendered compositions. Existing products keep the conventions that work. Refinement starts by following real use through comparison, editing, return, and repeated visits.

The package has a short core, 16 references, and two portable browser functions. The references include worked art direction, typography, semantic colors, motion, state ownership, async work, charts, diagrams, and refinement of mature interfaces.

The public examples include a new independent bookshop, a release queue, and six existing-product studies. The Arena preserves earlier failures, candidate files, generation conditions, and evaluator corrections. The new v0.5 run is development validation; the original matched pilot remains visible.

Try a complete task in the examples:
https://susuky.github.io/productive-ui/

## Short post — draft

Describe the product. Let the agent choose the design.

Productive UI handles the visual direction, frontend, and details that make it work—from the first build to the next worthwhile improvement.

Try the bookshop and existing-app comparisons:
https://susuky.github.io/productive-ui/

Install:
`npx skills add susuky/productive-ui --skill productive-ui`

## Show the result

| Asset | Use |
|---|---|
| [Margin desktop](assets/margin-desktop.jpg) | Show a new product with an original visual direction |
| [Margin phone](assets/margin-phone.jpg) | Show the same identity on a narrow screen |
| [Queue desktop before](arena/images/queue-v05-before-desktop.png) / [after](arena/images/queue-v05-after-desktop.png) | Show matched density and reading improvements |
| [Queue phone before](arena/images/queue-v05-before-mobile.png) / [after](arena/images/queue-v05-after-mobile.png) | Show the actual short-screen journey |
| [Interactive comparison](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) | Let readers try search, reply, archive, and undo |

Record the complete outcome. For the bookshop, discover a book, save it, reopen the site, and continue choosing. For the queue, find a blocked release, change its owner, save, return, and undo a mistake. Keep source and result links beside the demonstration.

## Useful contributions

A small contribution needs a task, a runnable starting point or shareable screen, the request given to the agent, and the result. Include the viewport and the steps someone can repeat. Use original fixtures or material the contributor can publish.

The most useful adoption evidence is a successful task in another person's project. Follow that with its next refinement: what improved again, and which good parts survived. Use those cases to choose the next skill change.

## Two-week publishing plan

| Day | Work | Output |
| --- | --- | --- |
| 1 | Verify the public installation path and demo. Put the clearest comparison above the README fold. | A reader can see the result and install from one page. |
| 2 | Record the thirty-second demo and make a still image from the same viewport. | One short clip and one shareable comparison. |
| 3 | Publish the X post with the clip. Answer replies with a relevant example or implementation detail. | The first route from a concrete UI problem to the demo. |
| 4 | Submit Show HN and add the first comment. Stay available for technical questions. | A discussion focused on behavior, installation, and reproducibility. |
| 5 | Reproduce the most common installation or usage friction reported so far. Fix the instructions and example prompt. | A simpler first successful run. |
| 6 | Publish a focused developer-community post in an appropriate project thread or permitted category. | Feedback from people who maintain working interfaces. |
| 7 | Review referrals, demo engagement, install reports, and contributed cases. Pick the clearest friction point. | The next improvement chosen from actual use. |
| 8 | Apply the skill to an independently contributed screen with permission to publish the result. | A second case with its task, viewport, and reproducible steps. |
| 9 | Publish that case as a short walkthrough: problem, change, behavior, reproduction. | Evidence that readers can carry into their own projects. |
| 10 | Improve one task prompt from a real failure or misunderstanding. Keep the instructions short. | Better first-run behavior for new users. |
| 11 | Invite case contributions through an issue or discussion in this repository. Make the smallest useful submission clear. | A repeatable contribution format. |
| 12 | Make a second short demo covering a different interaction or screen type. | A new reason for previous viewers to try the skill. |
| 13 | Package verified fixes into a release with a concise example of the changed behavior. | A useful update for existing users. |
| 14 | Publish a two-week results note using observed numbers and linked cases. Choose the next case from contribution demand. | A visible feedback loop between users and the skill. |

## Measure the path to adoption

Track the sequence that produces useful adoption:

**Referral → demo visit → meaningful demo interaction → install attempt → successful use → contributed case**

| Stage | Evidence to inspect | Decision it informs |
| --- | --- | --- |
| Referral | GitHub referral traffic and distinct campaign links | Which explanation attracts relevant developers. |
| Demo visit | Aggregate visits, where a consented analytics setup is available | Whether people reach the demonstration. |
| Meaningful demo interaction | Aggregate comparison switches or completion of a demo task, if instrumented | Whether the demo makes its value understandable. |
| Install attempt | Aggregate package/installer data where available, or a user report | Whether readers can reach the installation step. |
| Successful use | A reported task, output, and reproduction steps from the user's project | Whether the skill helps outside its own demo. |
| Contributed case | An accepted issue or pull request with a reproducible comparison | Whether users can improve the project with their experience. |
| GitHub stars | The repository's observed star count and growth over time | Whether useful exposure is turning into interest. |

Use aggregate counts. Collect additional events only for a concrete adoption question. Keep the demo usable without tracking.

A visit, installation attempt, and successful use are separate funnel events. Calculate each conversion from its matching numerator and denominator. When a stage has no event source, use the available user reports and improve the next visible step.
