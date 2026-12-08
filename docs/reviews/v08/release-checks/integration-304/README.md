# Public replay dependency correction

The Check workflow for aae2f33d305c1379faef2c0f36e6345f42dc7d58 failed on 179 links in copied replay material. The original failure is retained in integration-292. This change restores the directly referenced, already-published original files from that exact commit. Standalone Skill core references retain the complete 59-file package. The demo replay receives its existing runtime dependencies. Historical source and sealed verdict contents remain unchanged.

The two frozen application archives in review 287 live in the local replay workspace. Their exact paths are now displayed as code beside the public setup link, rather than presented as public download URLs. The original evidence-index bytes are retained as a text attachment.

See [dependency closure](../../../../../evidence/v08/release-checks/integration-304/dependency-closure.json) for original and restored paths. The existing CI workflow is rerun without changing its checks.
