# Reconstruct and run Kanso 461

The complete public source begins at evidence/v08/actual-refinement-427/candidate-source.zip. The release helper applies the complete 433 and 443 layers, including the five original 433 removals, then the five 461 replacements.

~~~sh
python3 docs/reviews/v08/release-checks/current-refinements-456/prepare-kanso461.py evidence/v08/actual-refinement-427/candidate-source.zip /tmp/kanso461-source
~~~

Use a new destination. Follow docs/reviews/v08/release-checks/current-refinements-456/PUBLIC-RUN.md for dependency setup and the original isolated launcher. The ordinary application command is npm run build. The public source reconstruction and normal build receipt is evidence/v08/kanso-refinement-461/40-public-source-reconstruction.json.

Import evidence/v08/kanso-refinement-461/input-complete-workspace.zip through Settings in an empty workspace. Complete native exports are in the sibling natives directory: 01-author-complete.zip, 02-recipient-restored.zip and 03-recipient-continued.zip. They include original history, media and the pending capture.

The candidate frames and exact-content before/after pairs are listed in PUBLIC-MANIFEST.json. Keep reviewer 464 first and actual-work judgments associated with their own observed source and frames.
