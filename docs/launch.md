# Launch kit

**More room for the work. Fewer steps to finish it.**

Productive UI is an agent skill for editors, dashboards, queues, and tools people use throughout the day. Its work centers on usable screen space, repeated actions, familiar behavior, and testing a complete task.

- Repository: https://github.com/susuky/productive-ui
- Interactive demo: https://susuky.github.io/productive-ui/
- Installation and usage: [README](../README.md)
- Design influences: [Sources](sources.md)

## First launch copy — draft

I built Productive UI for apps people work in all day: editors, dashboards, queues, and internal tools.

The skill asks a coding agent to open the app, complete a real task, reclaim wasted screen space, and check the result through the interface.

In our purpose-built examples at 1440 × 900, with the same sample data and font size, the inbox shows 7 complete tickets instead of 4. Its workspace gains 28% in height. The editor gains 40.3% more room for the document.

You can switch between the two layouts and use the examples yourself:
https://susuky.github.io/productive-ui/

Install it in your project:

```bash
npx skills add susuky/productive-ui --skill productive-ui
```

Source, usage examples, and the design references:
https://github.com/susuky/productive-ui

### Media ready for the first post

| Asset | Use |
| --- | --- |
| [Demo GIF](https://raw.githubusercontent.com/susuky/productive-ui/main/docs/assets/demo.gif) | Attach to the launch post so the layout change is visible in the feed. |
| [Before/after comparison](https://raw.githubusercontent.com/susuky/productive-ui/main/docs/assets/comparison.png) | Use as the still image for posts, articles, and community discussions. |
| [Social image](https://raw.githubusercontent.com/susuky/productive-ui/main/docs/assets/social.png) | Use for a project preview or announcement card. |

### Measured example results

Desktop measurements use the same sample data and font size at **1440 × 900**.

| Measure | Before | After | Change |
| --- | --- | --- | --- |
| Complete inbox tickets visible | 4 | 7 | 3 more complete tickets |
| Inbox workspace height | 616.61 px | 789 px | +28% |
| Editor document height | 474.61 px | 665.81 px | +40.3% |

Chrome completed **12 of 12 workflow checks** with **zero console errors**. At **390 × 844**, the mobile layout has **no horizontal overflow**. These measurements describe the purpose-built examples in this repository.

## Launch objective

Build toward 100,000 GitHub stars through useful demonstrations, successful installs, and contributed improvements. Give people a small change they can reproduce in their own application and a result worth sharing.

The first two weeks should establish a repeatable route from seeing the comparison to trying the skill and contributing a case.

## Show HN

### Title

Show HN: Productive UI — an agent skill for software you use all day

### Link

https://github.com/susuky/productive-ui

### First comment

I built Productive UI after repeatedly running into the same problem with agent-generated interfaces: the screen filled up with headings, descriptions, oversized panels, and secondary toolbars, while the actual workspace kept getting smaller.

The skill focuses on daily software: editors, dashboards, queues, and similar tools. It asks the agent to understand the main task, reclaim space consumed by redundant controls, shorten repeated actions, and test the resulting workflow in the running interface.

A few decisions are deliberate. Frequent actions should respond immediately. Secondary controls should sit in an existing toolbar or next to the content they affect. A redesign should keep focus, selection, undo, and recovery usable. Useful text stays readable.

The repository includes before-and-after examples and an interactive demo:
https://susuky.github.io/productive-ui/

The source notes credit the design skills that informed the project, including Jakub Krehel's skills, Impeccable, Modern Web Guidance, and the other projects linked in the README.

I'm interested in concrete cases from real software: a screen where the controls crowd out the work, or a repeated action that takes more steps than it should. A screenshot with the task and viewport is enough to start a useful discussion.

Code and installation:
https://github.com/susuky/productive-ui

## X

### Short launch post

I built Productive UI for software you use all day.

An agent skill to reclaim the workspace, shorten repeated actions, and test the complete task.

Try the before/after demo:
https://susuky.github.io/productive-ui/

Code:
https://github.com/susuky/productive-ui

### Follow-up with a real case

Use a single case per post: show the same screen at the same viewport, describe the task in one sentence, and name the specific interaction that improved.

Add measured values after reproducing them with the committed demo or case. Link directly to that case so readers can inspect the work.

## Reddit developer post

Choose one relevant developer community whose current rules allow project feedback or show-and-tell. Use its required flair and post format.

### Title

I made an agent skill for crowded app interfaces: more workspace and fewer repeated steps

### Body

I've been using coding agents to build tools, and kept running into a very practical UI problem: the generated interface was full of headings, explanatory text, large cards, and separate toolbars. The actual editor, table, or queue ended up with less room.

I put the workflow I wanted into an open-source skill called Productive UI.

It starts with the user's task. Then it looks at where the interface spends screen space and how often someone has to repeat an action. The agent is asked to simplify the layout, keep familiar input behavior, and exercise the full task in the running application.

Some examples of the decisions it encourages:

- Put secondary actions in an existing toolbar instead of adding another row.
- Keep typing, selection, and frequently used navigation immediately responsive.
- Preserve readable text while increasing useful space.
- Check empty, loading, and error states, then test how someone gets back to work.
- Compare the same workflow and viewport before and after the change.

There's an interactive demo:
https://susuky.github.io/productive-ui/

The repo has installation instructions, example prompts, and links to the design skills that influenced it:
https://github.com/susuky/productive-ui

If you have a crowded screen from a project you can share, a screenshot plus the task you were trying to complete would be useful. I'm especially interested in editors, data-heavy applications, and internal tools.

## Thirty-second demo

Record the working demo at one desktop viewport, with the pointer visible and enough resolution to read the content.

| Time | Shot | What the viewer should understand |
| --- | --- | --- |
| 0–4 s | Show the initial interface with the task already selected. | The user came here to do a specific piece of work. |
| 4–9 s | Carry out the task in the initial version. | Which controls consume space or interrupt the sequence. |
| 9–14 s | Switch to the improved version at the same viewport. | The work area and related controls are easier to scan. |
| 14–22 s | Repeat the same task, including its final action. | The interaction improvement is visible in use. |
| 22–26 s | Exercise one meaningful recovery: undo, retry, or return to the prior selection. | The interface supports the rest of the task. |
| 26–30 s | Show the install command and repository URL. | How to try it in an existing project. |

Use the measured results shown by the demo when adding captions. Keep the cursor movement and action sequence readable at normal playback speed.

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

## Community before-and-after cases

Ask contributors for a small, reproducible case:

1. **Task:** What someone is trying to finish, and how often.
2. **Starting point:** A shareable screenshot or minimal runnable example.
3. **Conditions:** Viewport, input method, and enough sample data to repeat the task.
4. **Change:** The interface edit and the behavior it is meant to improve.
5. **Result:** Matching screenshots plus the action sequence, including undo or error recovery when relevant.
6. **Reproduction:** The prompt, relevant environment details, and commands needed to run the example.

Use sample data the contributor has permission to publish. Link the case to its author and invite them to review the final comparison.

A useful first contribution can be a single awkward toolbar, editor header, table action, or mobile keyboard interaction. Review that one task carefully and publish what changed.
