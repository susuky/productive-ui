# Skill 481 — first failures

## 1. Original acquisition lost executable permission

Frozen 476 wrote the official package files with Path.write_bytes and did not restore the ZIP executable bits. The acquired original Impeccable shell launcher had mode **0600**. Direct invocation raised **PermissionError, errno 13** before the engine started.

Frozen 481 adds the upstream executable bits to the created file's mode. The same launcher bytes then had mode **0711** and ran directly with the existing official engine. Its --help invocation exited **0**.

## 2. First checker rejected successful help output

The first after invocation already exited **0**. The checker then incorrectly expected the word live in the top-level help text and failed its assertion. This was a checker expectation error.

The follow-up observation reused the existing extracted files and checked the returned **Usage: impeccable** help output. It retained the original stdout, stderr and failed assertion. The final validation exited **0**.

The [public direct-launch receipt](../../../../evidence/v08/skill-toolkit-481/DIRECT-LAUNCH.json) preserves both events. Original raw logs and extracted upstream packages stay in the private author scope. Frozen 476 and reviewer 479's original finding remain unchanged.
