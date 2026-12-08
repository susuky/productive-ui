# Actual cold 244 — archived runner source

These are unchanged copies of this reviewer's runners and private-runtime configuration.
The original working directory remains /home/nvidia/ping/productive-ui.
The original execution paths are .artifacts/actual-cold-244/00-native-fixture.mjs through 08-cold-reading-resume.mjs.
review-runtime.mjs owns the complete persistent Chromium and private server shutdown/restart cycle.
Ports: Atlas 25010; Kanso 25012 and 25013.

The coordinator executed these scripts mechanically. The reviewer read the raw output and personally inspected original screenshots before sealing the verdict.
The configuration records the exact native fixture and runtime paths provided during setup.
Browser profiles, private databases, compiled product bundles and external product implementation are kept outside this source archive.

09-archive-review.mjs only copies reviewer-owned runner source and writes a file index. It does not start products, alter raw evidence, or change the sealed verdict.

See ../03-sealed-final-review.md and ../04-sealed-scorecard.json for the sealed judgment.
