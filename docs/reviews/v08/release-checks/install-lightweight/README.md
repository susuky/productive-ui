# Public installation timing

All commands used the ordinary Skills CLI, all three standard provider assessments, a new project directory, an existing npm cache and no global installation.

| Source | Actual seconds | Files |
| --- | ---: | ---: |
| main, first public attempt | 73.443 | 22 |
| main, second public attempt | 41.366 | 22 |
| skill branch | 3.431 | 22 |

The initial skill branch carries 161,794 bytes of installable files. Main retains the complete public screenshot and benchmark history. Network variation is present; these are the actual samples from this runner.

[Latest result](result.json) · [Installer assessments](stderr.txt) · [First attempt](../public-install.json) · [Second main attempt](../install-profile/result.json).

The branch uses the official CLI [#ref syntax](https://github.com/vercel-labs/skills/blob/main/src/sources/parser.ts). The Publish install branch workflow copies shipping changes from main through normal commits and pushes.
