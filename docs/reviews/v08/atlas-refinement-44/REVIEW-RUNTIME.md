# Atlas review runtime

## Start an isolated workspace

Run this from the productive-ui project using a new reviewer-owned workspace and an unused localhost port:

```sh
python3 /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-refinement-44/start-review-runtime.py \
  --workspace /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-45-runtime \
  --port 21744
```

Open http://127.0.0.1:21744/.

The workspace path must not exist yet. The launcher copies the application source, frontend, and fixture into that workspace, writes a private local access file, and runs the local server in the foreground. The server log is `<workspace>/runtime.log`.

Sign in with account `cold41@example.test`. Read the password from the `accessCode` field in `<workspace>/local-development-access.json`.

The default fixture contains 19 records for 2026-12-06: one training session, three exercises, three exercise blocks, nine sets, two foods, and one meal. The session is active with three recorded sets out of nine. Complete expected inputs are in `review-fixture-inputs.json`, including original text, decimals, record IDs, and relations.

For a separate empty workspace, add `--empty` and use a different workspace and port. Sign in with a new account name and that workspace's access code.

To use a different SQLite fixture, pass `--fixture /absolute/path/to/fixture.sqlite`. The launcher copies it read-only into the new workspace. `--fixture` and `--empty` are mutually exclusive.

## Review tools

The installed Python Playwright environment is:

```text
/home/nvidia/ping/markword/.venv/bin/python
```

Use an independent browser context/profile. The existing all-element text enlargement helper is:

```text
/home/nvidia/ping/productive-ui/skills/productive-ui/scripts/text-enlargement.mjs
```

It records original font sizes and line heights for all HTML elements, applies the requested multiplier, and reports mismatches and DOM changes. Recapture after an interaction creates or replaces elements.

## Runtime lifecycle

Keep the launcher running during the review. Stop only the process created for this workspace when finished. The runtime binds to localhost and owns its copied SQLite file and backup directory. Its local account login is supplied by the launcher.
