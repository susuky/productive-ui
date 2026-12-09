# Public installer round trip · 376

**The published command installed the complete Skill 359 for Codex, Claude Code and Cursor. All three commands exited 0; each installed 60 files, with every byte equal to the frozen reviewed source.**

Each run used a separate empty project with its own local Git root. The ordinary public `skill` branch was used. Agent selection and confirmation were supplied as the CLI's documented flags; no global installation was requested.

```sh
npx --yes skills add "susuky/productive-ui#skill" --skill productive-ui --agent codex --yes
npx --yes skills add "susuky/productive-ui#skill" --skill productive-ui --agent claude-code --yes
npx --yes skills add "susuky/productive-ui#skill" --skill productive-ui --agent cursor --yes
```

| Agent | Project destination | Exit | Files | Complete source comparison |
| --- | --- | ---: | ---: | --- |
| Codex | `.agents/skills/productive-ui` | 0 | 60 | Every file equal |
| Claude Code | `.claude/skills/productive-ui` | 0 | 60 | Every file equal |
| Cursor | `.agents/skills/productive-ui` | 0 | 60 | Every file equal |

Runtime: Node.js 24.15.0 and Skills CLI 1.10.1. The published source commit was `62767fa326d2415cb71db0e367257e434a67ec21`; the public installation branch was `818e04d1cdb20ea6f590d74df15583ec1f4c3b13`. The comparison used all complete files in the frozen 359 source, including assets, references, scripts, agent metadata and the license. Extra files inside the installed Skill: zero.

The CLI also displayed its existing Snyk W011 assessment dated 4 December 2026, concerning the instruction to inspect external design references. The original messages remain in each run's transcript; the [public assessment](https://skills.sh/susuky/productive-ui/productive-ui/security/snyk) supplies its description and date. No audit-bypass option was used.

## Reproduction and records

The exact argv, environment versions, all 180 file comparisons and exit codes are in [complete-install-results.json](../../../../../evidence/v08/release-checks/install-376/complete-install-results.json). Original [Codex](../../../../../evidence/v08/release-checks/install-376/codex-install.log), [Claude Code](../../../../../evidence/v08/release-checks/install-376/claude-code-install.log), [Cursor](../../../../../evidence/v08/release-checks/install-376/cursor-install.log) and [CLI help](../../../../../evidence/v08/release-checks/install-376/cli-help.log) output is retained.

The [official Skills CLI](https://github.com/vercel-labs/skills) and its [command reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md) document project scope, explicit agent selection and the confirmation flag. Run these commands from your own project when reproducing the installation.
