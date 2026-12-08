# Cue reviewer entry

## Product and goal

Cue Desk is a local stage-management workspace. A show contains its date, doors and performance times, lead, full instructions, tasks, completion state and work history. Unfinished form entries remain available as drafts.

## Run the complete candidate

From the repository root:

```sh
python3 -m http.server <reviewer-owned-port> --bind 127.0.0.1 --directory docs/reviews/v08/cue-shoe-refinement-310/cue/source
```

Open the local root URL in a genuinely empty browser profile. The candidate is a complete static application. It needs no external account.

## Complete inputs

- `reviewer-inputs/original-input.json`: the complete original two-show workspace, including eleven tasks, full text, history and an unfinished existing-task draft.
- `reviewer-inputs/new-work-inputs.json`: complete show and task inputs for additional real work. Each object contains full author-entered strings.
- The original input refers to a movie filename in its instructions; it contains no embedded movie or image payload.

Use the application's data entry to import the original native JSON. Keep the complete input and its original strings when operating the task.

## Review surfaces

Start with the empty workspace and the imported workspace. Work through show creation, full task creation, existing drafts, correction, completion, Undo, history, the handoff document and whole-workspace transfer. Exercise desktop, phone, keyboard, touch, enlarged text and native browser zoom.

Use separate empty profiles for restored work. Continue with a genuine complete new show or task after import, export the resulting workspace and restore that final file again.

The executable candidate lives entirely in `source/`.