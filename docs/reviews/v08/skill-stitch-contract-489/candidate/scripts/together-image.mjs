#!/usr/bin/env node
// One Together image request with explicit output and readable provenance.
// Current API: https://docs.together.ai/docs/inference/images/parameters
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

async function main() {
  const { values } = parseArgs({
    options: {
      "prompt-file": { type: "string" },
      model: { type: "string" },
      width: { type: "string", default: "1280" },
      height: { type: "string", default: "800" },
      steps: { type: "string" },
      out: { type: "string" },
      help: { type: "boolean" }
    }
  });
  if (values.help) {
    console.log("node together-image.mjs --prompt-file FILE --model MODEL --out IMAGE.png [--width 1280 --height 800 --steps 20]");
    return;
  }
  if (!values["prompt-file"] || !values.model || !values.out) {
    throw new Error("Supply --prompt-file, --model and --out.");
  }
  const width = Number(values.width);
  const height = Number(values.height);
  if (![width, height].every(value => Number.isInteger(value) && value > 0 && value % 8 === 0)) {
    throw new Error("Use positive width and height values divisible by 8 for the selected model.");
  }
  if (!values.out.endsWith(".png")) throw new Error("Use a .png output path.");
  const prompt = (await readFile(values["prompt-file"], "utf8")).trim();
  if (!prompt) throw new Error("The prompt file is empty.");
  const key = process.env.TOGETHER_API_KEY;
  if (!key) throw new Error("Configure TOGETHER_API_KEY for this Together request.");
  const request = {
    model: values.model, prompt, width, height, n: 1,
    response_format: "base64", output_format: "png"
  };
  if (values.steps !== undefined) {
    const steps = Number(values.steps);
    if (!Number.isInteger(steps) || steps <= 0) throw new Error("Use a positive --steps value supported by the model.");
    request.steps = steps;
  }
  const response = await fetch("https://api.together.ai/v1/images/generations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify(request),
    signal: AbortSignal.timeout(180000)
  });
  if (!response.ok) throw new Error("Together image request returned HTTP " + response.status + ".");
  const result = await response.json();
  const encoded = result.data?.[0]?.b64_json;
  if (typeof encoded !== "string" || !encoded) throw new Error("Together returned no image bytes.");
  const output = resolve(values.out);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, Buffer.from(encoded, "base64"));
  const provenance = {
    provider: "Together AI", source: "https://api.together.ai/v1/images/generations",
    model: result.model ?? request.model, prompt, width, height,
    ...(request.steps === undefined ? {} : { steps: request.steps }),
    createdAt: new Date().toISOString()
  };
  await writeFile(output + ".json", JSON.stringify(provenance, null, 2) + "\n");
  console.log(JSON.stringify({ image: output, provenance: output + ".json" }));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
