import {writeFile} from "node:fs/promises";
import {GIFEncoder, quantize, applyPalette} from "./upstream/src/index.js";

const solidPixels = (rgb) =>
  new Uint8Array(Array.from({length: 4}, () => [...rgb, 255]).flat());

const opaque = GIFEncoder();
for (const rgb of [[255, 0, 0], [0, 255, 0]]) {
  const pixels = solidPixels(rgb);
  const palette = quantize(pixels, 256);
  const indices = applyPalette(pixels, palette);
  opaque.writeFrame(indices, 2, 2, {palette, delay: 75, repeat: 0});
}
opaque.finish();
await writeFile(new URL("./opaque.gif", import.meta.url), opaque.bytes());

const transparent = GIFEncoder();
const palette = [[0, 0, 0], [255, 0, 0], [0, 255, 0]];
transparent.writeFrame(new Uint8Array([1, 1, 1, 1]), 2, 2, {
  palette, delay: 100, transparent: true, transparentIndex: 0, dispose: 2, repeat: 0,
});
transparent.writeFrame(new Uint8Array([0, 2, 2, 0]), 2, 2, {
  palette, delay: 120, transparent: true, transparentIndex: 0, dispose: 2,
});
transparent.finish();
await writeFile(new URL("./transparent.gif", import.meta.url), transparent.bytes());

console.log(JSON.stringify({
  opaque_bytes: opaque.bytes().length,
  transparent_bytes: transparent.bytes().length,
}));
