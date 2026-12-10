# Reproduce Kanso 472

Run from the Productive UI repository. Use a new destination; preserve the original public archive and source layers.

~~~sh
python3 docs/reviews/v08/kanso-overview-472/prepare-kanso472.py \
  evidence/v08/actual-refinement-427/candidate-source.zip \
  /path/to/new-kanso472-source
~~~

The helper reconstructs the public 427 → 433 → 443 → 461 → 466 chain and applies the four-owner 472 overlay. The executed final reconstruction reproduced all 573 source files, with no additional or differing file, then passed the ordinary build.

Use the project's package manager to install its declared dependencies in the reconstructed source. Run the existing build:

~~~sh
npm run build -- --outDir /path/to/kanso472-dist
~~~

Start the native application with a new data directory and an available local port:

~~~sh
node docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs \
  /path/to/new-kanso472-source /path/to/kanso472-dist \
  /path/to/new-kanso472-data 30520
~~~

Open the shown local URL in a new browser profile/context. Through Settings, import evidence/v08/kanso-overview-472/input-complete-workspace.zip. Use the complete native input.

The independent first-view and task entry is REVIEWER-START.md. Paired collection frames are in evidence/v08/kanso-overview-472/matched-release/. Writing pairs are in writing-release/. The before side is frozen Kanso466 with the identical native input.

BENCHMARK.json lists the exact source, same-input geometry, operation receipts, public source replay and full native preservation result. Raw exports, browser state, authentication, native picker images and runtime files are private.
