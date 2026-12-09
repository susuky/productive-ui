#!/bin/bash
"/usr/bin/google-chrome" "$@" >"/home/nvidia/ping/productive-ui/evidence/v08/film-refinement-383/chrome152-warm-chrome.log" 2>&1
code=$?
printf '{"code":%s}\n' "$code" >"/home/nvidia/ping/productive-ui/evidence/v08/film-refinement-383/chrome152-warm-chrome-exit.json"
exit "$code"
