# Accessible writing controls

The iteration-4 audit recorded a 23 px desktop tag input and an unnamed BlockNote textbox. The final follow-up sets the existing tag input minimum height to 24 px and supplies the editor's accessible name through its installed BlockNote domAttributes API.

The exact source is two files. The original audit remains in the parent directory. audit.json in this directory records the same home, note, toolbar and note-menu observations at 1440 × 960, 390 × 640, 320 × 568 and 390 × 360. All reported findings are empty; painted-background manual cases remain recorded for the home. The replay also locates the actual editable textbox by its accessible name at each size.

TypeScript and Vite pass. The final build is /tmp/kanso-v08/dist-iteration4a. The scoped diff, baseline and source are included. Existing iteration-4 toolbar and active-workspace behavior checks were completed before these two presentation/accessibility changes.
