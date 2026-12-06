# Kanso local runtime

Run from `/home/nvidia/ping/productive-ui`:

```bash
python3 docs/reviews/v08/kanso-refinement-42/start-review-runtime.py \
  --workspace /home/nvidia/ping/productive-ui/.artifacts/YOUR_REVIEW/kanso-data \
  --port 21610 \
  --preview 21611
```

Use your own empty workspace directory and available ports. The application listens on `127.0.0.1`; open `http://127.0.0.1:21610`. The launcher starts an empty workspace. Stop the owning process with SIGTERM or Ctrl+C to close both services.

The runtime uses `.artifacts/kanso-refinement-42/source-final-v2` and `.artifacts/kanso-refinement-42/dist-final-v2`. The source directory includes the existing workspace features captured for this build.

To use another frozen frontend build, append `--dist /absolute/path/to/dist`. The default is `.artifacts/kanso-refinement-42/dist-final-v2`.
