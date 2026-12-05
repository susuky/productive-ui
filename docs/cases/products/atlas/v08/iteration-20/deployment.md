# Deployment and handoff

Implementation freeze: **2026-12-05T10:29:19.262007+00:00**.

Normal-service deployment: **2026-12-05T10:29:45.244747+00:00** to http://127.0.0.1:3001/.

The existing backend PID remained **3395932**. The database was not modified by deployment. Old assets were retained and index.html/sw.js were replaced after the new assets were copied. All six requested static assets returned HTTP 200 and matched their built bytes. The final entry is index-BoK2RbJV.js and the training chunk is Training-BMnMkv4d.js.

A clean browser context opened the normal-service URL and displayed the production Google login UI with the new entry script. The initial probe for the private fixture account/password field timed out because that form is not exposed on the normal service; the visible production UI and loaded script were then captured. No production account was used.

Cleanup completed at 2026-12-05T10:31:47.539722+00:00; all 14 contexts and three owned fixtures closed and the worker exited 0 with output drained. Shared services remained listening.

Neutral setup for the next reviewer: fixture-setup.md and fixture-data/. Release build: /tmp/atlas-v08/dist-iteration20-release.

The precise PUI file list is pui-staging-manifest.txt. The five real app/test files are in staging-paths.json. No application files were staged and no PUI commits or pushes were made.
