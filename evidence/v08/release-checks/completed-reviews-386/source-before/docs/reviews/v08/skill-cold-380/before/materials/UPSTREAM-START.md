# Cue Desk — reviewer start

Cue Desk is a local stage-management workspace. A show contains its schedule, lead, full handover notes, task assignments, completion state and working history. The review goal is to judge whether a stage manager can understand the current show and carry real work through editing, interruption, correction and handover.

## Run

From the Productive UI repository root:

```sh
python3 -m http.server 26780 --bind 127.0.0.1 --directory docs/reviews/v08/cue-shoe-refinement-346/cue/source
```

Open `http://127.0.0.1:26780/` in a fresh browser profile. The product consists of the complete files in [source](source/). It uses browser-native local storage and a service worker; no build or dependency installation is required.

## Inputs

- [inputs/native-work.json](inputs/native-work.json) is the complete supplied native workspace: four shows, sixteen tasks and one unfinished draft.
- [original-inputs/original-input.json](original-inputs/original-input.json) and [original-inputs/new-work-inputs.json](original-inputs/new-work-inputs.json) retain the earlier supplied material.
- [../new-work-inputs.json](../new-work-inputs.json) contains complete new show and task material for a realistic work session.
- [outputs/native-work.json](outputs/native-work.json) is the complete resulting native workspace from the recorded implementation session.

Import a native workspace through **資料**. Preserve the input file and use the product's own import/export controls.

## Work session

Begin with the empty workspace. Create a show with its full date, doors, start time, lead and handover notes. Add tasks with times, owners, teams, critical flags and full instructions. Continue with the supplied populated workspace; read a show's instructions and task history, resume an unfinished edit, and perform a completion correction. Close and reopen the product during the session. Export the complete native workspace, import it into another empty profile and continue working.

Use desktop, 390 px and 320 px widths. Read long content and operate the controls with enlarged text and browser zoom. Assess the actual rendered empty, populated and editing states and the coherence of the whole work session.

The optional `?layout=board` URL renders the same native content in the alternative composition. Both routes share the same product features and storage.
