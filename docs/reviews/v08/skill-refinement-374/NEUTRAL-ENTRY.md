# Skill374 — neutral review entry

## Candidate

The unique candidate is the complete 60-file directory:

/home/nvidia/ping/productive-ui/docs/reviews/v08/skill-refinement-374/after

Begin with [after/SKILL.md](after/SKILL.md). Use this directory as the sole design Skill for the ordinary task supplied by the reviewer. The task and criteria are supplied separately.

## Companion product

A complete local Soundings workspace is available at:

/home/nvidia/ping/productive-ui/.artifacts/skill-refinement-374/after

Copy that directory to the reviewer's own working directory before making changes, then run:

~~~sh
python3 run.py --port 27141
~~~

Open http://127.0.0.1:27141/.

The app supports reading the complete observation notes, correcting them, retaining unfinished work, saved Undo/Redo, and full native day-file transfer. The runtime and final native day file are included. The original input is original-full-day-with-pending.json.

For a new empty recipient, use a new state path:

~~~sh
python3 run.py --port 27143 --state ../new-recipient/day.json --empty
~~~

Open http://127.0.0.1:27143/ and use Open day file. The existing ⋯ menu contains Download day.

Python 3 is the application runtime. The optional browser replay tools use an existing Playwright installation; they are separate from the application.
