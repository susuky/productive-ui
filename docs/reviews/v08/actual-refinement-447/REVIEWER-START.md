# Training Atlas candidate447

## Open the existing candidate

From /home/nvidia/ping/productive-ui, start an isolated preview with an available port:

NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.22.1/bin/node python3 .artifacts/actual-refinement-447/handoff/launch-atlas.py --dist .artifacts/actual-refinement-447/next/atlas-dist --backend-root .artifacts/actual-refinement-447/next/atlas-source --state .artifacts/actual-refinement-447/reviewer-new-state --port 30085

Use the launcher-provided local access details. Open Today at /#/, Plans at /#/plans, or Grip at /#/body/grip?date=2026-12-10.

In Data and settings, import a complete .atlas file into an empty account. natives/40-author-complete.atlas supplies the409-record working branch with11drafts and7originals; natives/52-recipient-continued.atlas supplies the410-record continuation with10drafts and7originals. The native files in the portable package are listed in BRANCHES.json. Each is an independent complete workspace.

## Source

The existing source is .artifacts/actual-refinement-447/next/atlas-source. The built client is .artifacts/actual-refinement-447/next/atlas-dist.

For another checkout, begin with the frozen437 atlas-source candidate and copy source-overlay into its root, preserving the relative apps/web/src paths. MANIFEST.json lists15 changed/added files. The frozen base supplies its established dependencies and exercise media. Use its established Vite build after overlaying these source files. The included launcher accepts explicit --dist, --backend-root, --state and --port arguments.

Reference screenshots are evidence/v08/actual-refinement-447/frames/freeze-{today,plans}-{1440,390,320}.png. The independent in-progress3/5 branch is shown in frames/state-aware-active-{1440,390,320}.png.
