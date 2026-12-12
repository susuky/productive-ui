set -eu
python3 "$SKILL_DIR/scripts/audit.py" "$URL" --max-pages 3 --output observations/after.json --markdown observations/after.md
python3 "$SKILL_DIR/scripts/audit.py" "$URL" --max-pages 8 --output observations/full.json --markdown observations/full.md
python3 "$SKILL_DIR/scripts/evidence.py" "$URL" --claim 'cue 02 starts at 3.100 s' --source sundown.vtt --evidence '00:00:03.100 --> 00:00:05.600' > observations/proof-input.json
python3 "$SKILL_DIR/scripts/evidence.py" "$URL" --claim 'The new cue runs from 3.200 to 5.700 s' --source timed.vtt --evidence '00:00:03.200 --> 00:00:05.700 聽到第二聲。 A higher note follows.' > observations/proof-output.json
python3 "$SKILL_DIR/scripts/evidence.py" "$URL" --claim 'Check playback' --source playback.html --evidence 'Cue 02, 3.200–5.700 s' > observations/proof-player.json
node --check "$APP/app.js"
node --check "$APP/sw.js"
node observations/replay.cjs after
node observations/journey.cjs
