#!/usr/bin/env bash
# Same repository and browser checks as the manual GitHub workflow.
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .artifacts
output="$(mktemp -d "$PWD/.artifacts/local-check.XXXXXX")"
trap 'rm -rf -- "$output"' EXIT
export VERIFY_OUTPUT_DIR="$output"
export PRODUCT_CASE_REPORT_DIR="$output/products"
export STUDY_EVIDENCE_DIR="$output/studies"
export MARGIN_EVIDENCE_DIR="$output/margin"
export FESTIVAL_EVIDENCE_DIR="$output/festival"
export QUEUE_REPORT="$output/queue-verification.json"
export QUEUE_EVIDENCE_PREFIX="$output/queue-"
export PUI_AUDIT_EVIDENCE="$output/audit"
export SCOPE_EVIDENCE_DIR="$output/scope"
export BROWSER_CHANNEL="${BROWSER_CHANNEL:-chromium}"
python3 scripts/check.py
python3 scripts/test-build-pages.py --browser
for file in docs/site.js docs/work/work.js docs/demo/demo.js docs/evidence.js docs/arena/arena.js docs/cases/case.js docs/cases/products.js docs/cases/product-data.js scripts/verify-products.mjs scripts/arena-evaluate.mjs scripts/verify-quality.mjs scripts/verify-measurements.mjs scripts/verify-studies.mjs scripts/verify-arena.mjs skills/productive-ui/scripts/measure-workspace.mjs skills/productive-ui/scripts/audit-interface.mjs docs/studies/squoosh/verify.mjs docs/studies/squoosh/study.js scripts/verify-margin-design.mjs docs/arena/notes/queue-v07-verify.mjs scripts/verify-festival.mjs docs/studies/festival/app.js scripts/capture-showcase.mjs; do
  node --check "$file"
done
npm test
npm run test:audit
npm run test:export
npm run test:diagram

node scripts/verify-arena-run.mjs
node scripts/verify-scope.mjs
node scripts/verify-fieldwork.mjs
node scripts/verify-recall.mjs
node scripts/verify-discoverability.mjs

export CONTINUITY_OUTPUT_DIR="$output/continuity"
export WORK_PRODUCTS_OUTPUT_DIR="$output/work-products"
npm run test:work
