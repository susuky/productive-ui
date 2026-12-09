# Training Atlas 325 — reviewer start

## Candidate and input

This entry provides the runnable candidate and complete native input. Begin with a fresh reviewer-owned browser profile and empty runtime directory.

| Item | Absolute path |
| --- | --- |
| Source | /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/atlas-source |
| Built application | /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/atlas-dist |
| Static exercise media | /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/atlas-media |
| Public assets | /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/atlas-public-small |
| Launcher | /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/review-tools/launch-atlas.py |
| Complete native input | /home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-325/inputs/atlas-original.atlas |
| Original media files | /home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-325/inputs/originals |

The original media directory contains hotel-carry-route-avery.png, bench-setup-avery.png and squat-setup-205.png. The native input is the complete supplied archive.

## Launch

Use a port and runtime directory assigned to your own task. The launcher writes its runtime and local access file only inside the supplied state directory.

```bash
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.15.0/bin/node \
python3 /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/review-tools/launch-atlas.py \
  --backend-root /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/atlas-source \
  --dist /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/atlas-dist \
  --state YOUR_OWN_ABSOLUTE_RUNTIME_DIRECTORY \
  --port YOUR_OWN_PORT
```

Open http://127.0.0.1:YOUR_OWN_PORT/ in your fresh profile. The local login accepts a display name and the accessCode from YOUR_OWN_ABSOLUTE_RUNTIME_DIRECTORY/access-private.json. Use the application's Data and settings / Import and backup screen to restore the complete native input.

The source's existing node_modules symlink supplies installed dependencies and is read-only. Use your own cache and output directory if rebuilding, with Vite --configLoader native.

Keep this candidate, the supplied input, frozen314 and the formal Training Atlas and Kanso directories read-only. Place review evidence and runtime state in your own task directories. Close your own Chrome and launcher when finished.

For an independent review, use this entry, the candidate and the supplied input before opening implementation reports or other reviews.
