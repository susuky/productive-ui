#!/bin/sh
/usr/bin/google-chrome "$@" 2>>"/home/nvidia/ping/productive-ui/evidence/v08/film-cold-375/chrome-offline-second-stderr.log"
code=$?
printf "%s\n" "$code" >>"/home/nvidia/ping/productive-ui/evidence/v08/film-cold-375/chrome-offline-second-exit.log"
exit "$code"
