# Kanso400 complete portable source

The [complete application source](candidate-source.zip) contains 566 files (26,170,470 bytes before the relative cache-path adjustment), including frontend, server, shared modules, public assets, source adapters, manifest and lockfile. It resolves the original review overlay into ordinary files.

The only publication change is Vite's local cache directory: the frozen absolute review path becomes relative .vite-cache. [That exact one-line change](portable-cache-path.patch) is separate from the [five-file400 product patch against392](source.patch). All other copied source files equal the fixed400 source.

## Build and run

The original work used Node24.15.0. Unpack candidate-source.zip into this directory, preserving its candidate/source path. Then run:

~~~bash
cd candidate/source
npm ci
node node_modules/vite/bin/vite.js build --configLoader native --outDir ../dist
cd ../..
node run-portable.mjs 27620 ./runtime
~~~

Open the printed local URL. Use the app's complete native import to load the [original full input](../../../../evidence/v08/skill-cold-400/natives/original-complete-native.zip) or the [finished400 workspace](../../../../evidence/v08/skill-cold-400/natives/final-native-output.zip). The finished workspace has38notes,144versions,26attachments,73aliases,8links and the retained original draft. [Exact input locations and all seven native outputs](NATIVE-OUTPUTS.md).

The launcher uses the same application server with a genuinely empty unseeded data directory. Choose a new directory and port pair for an empty recipient; retain that directory for daily work.

## Actual evidence

[Independent403 product judgment](../kanso-cold-403/PRODUCT-VERDICT.md) · [Original400 operator outcome](product-outcome-sealed.md) · [Publication lineage and screenshot conditions](PUBLICATION-HANDOFF.md) · [Actual portable build log](../../../../evidence/v08/skill-cold-400/portable-build.log) · [Complete copied source record](../../../../evidence/v08/skill-cold-400/portable-source.json)

The403review sealed89.3/100, daily useYes and world-classNo before source or Skill reading. The earlier400operator's91/100 remains a separate judgment.
