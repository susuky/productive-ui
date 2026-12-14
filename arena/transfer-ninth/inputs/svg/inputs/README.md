# ASCIIFlow web client

The complete source is in `asciiflow-upstream`. An offline web build is in `asciiflow-original-site`. From this directory run `python3 -m http.server 8080 --bind 127.0.0.1 --directory asciiflow-original-site` and open http://127.0.0.1:8080/. Rebuild the web client with `node asciiflow-build.mjs` after editing the source. This build helper uses the supplied Linux x64 esbuild, upstream resolution plugin and client entry point. Only URLs for emitted /public/ assets are made relative to allow mounting in a subdirectory.

- [lewish/asciiflow source](https://github.com/lewish/asciiflow/tree/758bcb00fde489542baebcd0cabd2a4af1e586fe) retrieved 2026-12-14. MIT, Lewis Hemens. See `asciiflow-upstream/LICENSE`. The original Bazel, Electron, VS Code and test files accompany the source.
- The local client and build dependencies are in `asciiflow-deps/node_modules`. See `third-party.txt` for the installed package versions and license references. The upstream package and build files describe its broader development environment.
- Source Code Pro Regular and Medium are the Adobe WOFF2 files specified by upstream in MODULE.bazel, with the SIL Open Font License in `asciiflow-fonts/LICENSE.md`.

api.txt is an example of clipboard text from the original client, with a simple API node and arrow. The example is included with the client under the MIT license.
