# GraphvizOnline

[Original project](https://github.com/dreampuf/GraphvizOnline) · [master revision ecaf161aade6111e60f49abf03a5442a6f6beec5](https://github.com/dreampuf/GraphvizOnline/tree/ecaf161aade6111e60f49abf03a5442a6f6beec5) · 2026-03-16 · [BSD 3-Clause](product/LICENSE)

## Run

From the directory containing this file, start a static HTTP server.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the app](http://127.0.0.1:8000/product/). Stop the server with Ctrl+C. To serve under another path, copy the entire `product/` directory and open its directory URL with a trailing slash. The app has no build step.

## Distribution

`product/` contains the [original README](product/README.md), license, HTML, CSS, scripts and full Ace directory from the pinned revision. Git metadata and the GitHub CI workflow are excluded. The only change to the original files is in `index.html`. The script source for [lz-string 1.5.0](https://cdnjs.cloudflare.com/ajax/libs/lz-string/1.5.0/lz-string.min.js) now names the local copy `lz-string.min.js` downloaded from that exact URL. All other attributes are as shipped.

The original Share action requests a short URL via [AllOrigins](https://api.allorigins.win/get) and [is.gd](https://is.gd/create.php). On network failure its existing code builds a compressed URL locally. Loading a remote graph with `?url=` uses the supplied URL. Editing, graph layout and image export run locally.

## Dependencies and notices

All runtime scripts except lz-string come directly from the pinned GraphvizOnline revision. The following links identify the sources of the accompanying [license files](product/third-party/).

| Component | Files in the app | Source |
| --- | --- | --- |
| Ace 1.4.1 | `ace/` | [ace-builds release, package/LICENSE](https://registry.npmjs.org/ace-builds/-/ace-builds-1.4.1.tgz) |
| Viz.js 3.17.0 | `viz-global.js` | [Viz.js license](https://github.com/mdaines/viz-js/blob/release-viz-3.17.0/LICENSE) · [build and embedded versions](https://github.com/mdaines/viz-js/blob/release-viz-3.17.0/packages/viz/backend/Dockerfile) |
| Graphviz 13.1.2 | bundled in Viz.js | [source](https://gitlab.com/api/v4/projects/4207231/packages/generic/graphviz-releases/13.1.2/graphviz-13.1.2.tar.gz) · [EPL 1.0](https://gitlab.com/graphviz/graphviz/-/raw/13.1.2/LICENSE) |
| Expat 2.7.1 | bundled in Viz.js | [source](https://github.com/libexpat/libexpat/releases/download/R_2_7_1/expat-2.7.1.tar.gz) · [COPYING](https://github.com/libexpat/libexpat/blob/R_2_7_1/expat/COPYING) |
| svg-pan-zoom 3.6.1 | `svg-pan-zoom.min.js` | [release, package/LICENSE](https://registry.npmjs.org/svg-pan-zoom/-/svg-pan-zoom-3.6.1.tgz) |
| Hammer.js 2.0.8 | `hammer.min.js` | [release, package/LICENSE.md](https://registry.npmjs.org/hammerjs/-/hammerjs-2.0.8.tgz) |
| lz-string 1.5.0 | `lz-string.min.js` | [release, package/LICENSE](https://registry.npmjs.org/lz-string/-/lz-string-1.5.0.tgz) |
