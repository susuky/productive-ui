# Bookshop portable delivery

The current refinement-18 ZIP now contains the same five source files validated by bookshop-date-233. Its thirteen entries include the eight original assets and documentation entries, retained byte for byte.

`rebuild-portable.py` applies the existing relative-asset path conversion to index.html and sw.js and gives the portable worker its own cache name. The source bytes, conversions and retained entries are recorded in [portable-v233-build.json](../../../../evidence/v08/bookshop-date-233/portable-v233-build.json).

The extracted ZIP passed all nine original native cases, including full ordinary input, pickup dates, closing time, Taiwan midnight, changed owner settings, historical reservations, export/import and same-browser offline reload. The [portable adapter receipt](../../../../evidence/v08/bookshop-date-233/portable-native-1/portable-adapter.json) records the exact ZIP path and all thirteen extracted entries. Seven owned browser contexts, Chrome and the private server closed successfully.

The original 233 runs and the previous ZIP remain in the repository history. The raw [portable results](../../../../evidence/v08/bookshop-date-233/portable-native-1/results.json) are retained.
