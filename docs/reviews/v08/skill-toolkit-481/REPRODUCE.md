# Reproduce the 481 permission fix

## Sources and one shared input

Read the [exact source map](SOURCE-MAP.json). The before module is ../skill-specialties-476/candidate/scripts/design-catalog.py; the after module is [candidate/scripts/design-catalog.py](candidate/scripts/design-catalog.py).

Acquire one current official archive from https://codeload.github.com/pbakaus/impeccable/zip/refs/heads/main and use those same complete bytes for both runs. In separate fresh output directories, load each real module, bind fetch_material_source to those archive bytes, and call:

~~~python
production_kit(SimpleNamespace(source="impeccable", out=output_directory))
~~~

The normal public acquisition command for the after candidate is:

~~~sh
python3 docs/reviews/v08/skill-toolkit-481/candidate/scripts/design-catalog.py production-kit --source impeccable --out OWNED_NEW_PACKAGE_DIRECTORY
~~~

The recorded comparison used the single retained archive for both source versions. Fresh acquisitions can select a newer upstream archive.

## Direct original entry

Use the original extracted scripts/impeccable file as the executable, with --help as its argument. Set IMPECCABLE_BIN to the already installed official platform engine. Invoking the file itself exercises its executable mode.

Record the two file modes, direct process outcome and original output. In the recorded environment, the before file was **0600** and raised **PermissionError 13**; after was **0711**, printed Usage and exited **0**. The after command returned **1,920 stdout characters and no stderr**.

Compare the complete upstream file lists and bytes: the recorded pair has **64 equal package files**. SOURCE.json contains generated acquisition times and is recorded separately. Python parsing of the changed source passed.

The [actual receipt](../../../../evidence/v08/skill-toolkit-481/DIRECT-LAUNCH.json) records the original command paths, engine, modes and outcomes. [FIRST-FAILURES.md](FIRST-FAILURES.md) retains the initial help-text assertion error. The upstream archive, launcher copies, extracted packages and raw operation logs remain private; the [public manifest](PUBLIC-MANIFEST.json) contains the complete candidate and safe evidence.
