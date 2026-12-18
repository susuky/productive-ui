#!/usr/bin/env node
/**
 * Unified regression runner for the 5 High-Craft Visual Language flagship apps:
 *   1. Biometric Cockpit (Dark Telemetry Cockpit)
 *   2. Spec Atlas (Warm Light-Mode Spec & Live Validator)
 *   3. Plan Foundry (Interactive Pricing & TCO Workbench)
 *   4. Pulse Queue (Mobile-First Thumb-Zone Triage Workbench)
 *   5. Audit Lens (Diagnostic Diff & AI Discoverability Triage Workbench)
 *
 * Verifies every app's Playwright + Axe script passes with exit code 0,
 * guarantees preview.jpg SHA-256 invariance on default runs, and checks
 * docs/work/index.html byte-exactness against scripts/render-work.py.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const APPS = [
  { id: "biometric-cockpit", script: "scripts/verify-biometric-cockpit.mjs", preview: "docs/apps/biometric-cockpit/preview.jpg" },
  { id: "spec-atlas", script: "scripts/verify-spec-atlas.mjs", preview: "docs/apps/spec-atlas/preview.jpg" },
  { id: "plan-foundry", script: "scripts/verify-plan-foundry.mjs", preview: "docs/apps/plan-foundry/preview.jpg" },
  { id: "pulse-queue", script: "scripts/verify-pulse-queue.mjs", preview: "docs/apps/pulse-queue/preview.jpg" },
  { id: "audit-lens", script: "scripts/verify-audit-lens.mjs", preview: "docs/apps/audit-lens/preview.jpg" },
];

function sha256(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

const results = [];
let failed = false;

for (const app of APPS) {
  const beforeHash = sha256(app.preview);
  const start = Date.now();
  try {
    const out = execFileSync(process.execPath, [app.script], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    const afterHash = sha256(app.preview);
    const previewImmutable = beforeHash === afterHash;
    if (!previewImmutable) {
      throw new Error(`preview.jpg was mutated during default run (${beforeHash} -> ${afterHash})`);
    }
    const lastLine = out.split("\n").filter(Boolean).at(-1) || "{}";
    let parsed = {};
    try { parsed = JSON.parse(lastLine); } catch { parsed = { raw: lastLine }; }
    results.push({ id: app.id, status: "PASS", ms: Date.now() - start, previewImmutable, metrics: parsed });
  } catch (err) {
    failed = true;
    results.push({ id: app.id, status: "FAIL", ms: Date.now() - start, error: err.stderr || err.message });
  }
}

// Check docs/work/index.html invariance after render-work.py
const workHtml = path.resolve("docs/work/index.html");
const workBefore = sha256(workHtml);
execFileSync("python3", ["scripts/render-work.py"], { encoding: "utf8" });
const workAfter = sha256(workHtml);
const workByteExact = workBefore === workAfter;
if (!workByteExact) failed = true;

const summary = {
  status: failed ? "FAIL" : "PASS",
  appsPassed: results.filter((r) => r.status === "PASS").length,
  appsTotal: APPS.length,
  workByteExact,
  results,
};
console.log(JSON.stringify(summary, null, 2));
if (failed) process.exit(1);
