# Rebuild the complete original ASCIIFlow client

The frozen benchmark input includes the complete upstream source, its original license, local fonts, an emitted web app and the client/build package versions in third-party.txt.

For a source-only checkout, copy this package.json into the input's asciiflow-deps/ directory, then run these commands from that input directory:

    npm install --prefix asciiflow-deps --ignore-scripts --package-lock=false --no-audit --no-fund
    node asciiflow-build.mjs
    python3 -m http.server 8080 --bind 127.0.0.1 --directory asciiflow-original-site

The package manifest pins the client and build versions recorded with the original input. Esbuild supplies its matching native package for the local platform. The existing complete upstream package and pnpm files remain with the source for its broader development environment.

The clean Linux reconstruction used Node 24.15, restored the declared package versions, completed the original build and opened the resulting client in Chromium 159.0.8154.6. Runtime startup had a canvas, the original tool controls, and zero page errors or failed requests. The operation and screenshot are in result.json and runtime-boot.json. This preparation did not modify frozen study inputs, assigned guides or builder workspaces.
