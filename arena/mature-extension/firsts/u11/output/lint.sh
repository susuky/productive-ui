#!/bin/bash
export TMPDIR="/proc/$$/cwd/output"
export CHROME_PATH="$PWD/output/chromium.sh"
node guide/scripts/shoot.mjs site/index.html --root site --size 1280x800,320x480 --steps 'write: wait 250' --steps 'list: click #versionsbutton; fill #versionName Approved; click #saveVersionButton' --out "$1"
