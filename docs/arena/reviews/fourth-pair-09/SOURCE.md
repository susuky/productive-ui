# Project Nayuki QR generator

The starting interface is Project Nayuki’s [interactive QR generator](https://www.nayuki.io/page/qr-code-generator-library) from [revision 9a217d443937f60cc56c1458c39a211d7f2d3af5](https://github.com/nayuki/QR-Code-generator/tree/9a217d443937f60cc56c1458c39a211d7f2d3af5/typescript-javascript). This is the upstream input demo with the original form and live drawing and download logic. It starts with a single code. The source files carry the original MIT notice. The [repository readme](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/trail-signs-frontend-design-3/upstream/Readme.markdown) includes the license.

The [original entry](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/trail-signs-frontend-design-3/original-index.html.txt) is upstream `typescript-javascript/qrcodegen-input-demo.html`. The starting [index.html](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/trail-signs-frontend-design-3/upstream/index.html) is the same document under its static entry name. The two unchanged TypeScript sources are [qrcodegen.ts](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/trail-signs-frontend-design-3/upstream/qrcodegen.ts) and [qrcodegen-input-demo.ts](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/trail-signs-frontend-design-3/upstream/qrcodegen-input-demo.ts). The served JavaScript files were prepared once with Node.js 24.15.0. The browser runs them directly.

To reproduce the starting JavaScript, run this from a fresh copy of `upstream/`.

```sh
node --input-type=module - <<'JS'
import { readFileSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
for (const name of ['qrcodegen','qrcodegen-input-demo']) {
  const source = readFileSync(name + '.ts', 'utf8')
  writeFileSync(name + '.js', stripTypeScriptTypes(source, {mode:'transform'}))
}
JS
```

[Heron Marsh](https://github.com/susuky/productive-ui/blob/main/docs/arena/candidates/trail-signs-frontend-design-3/upstream/signs.json) is an original fictional trail under the study repository’s MIT license. The `.example` addresses are sample text for encoding. The exercise takes place offline.
