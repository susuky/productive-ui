# Contrast Ratio source

The starting product is [Lea Verou and contributors’ Contrast Ratio](https://github.com/siege-media/contrast-ratio/tree/7ff045d1d50b1f3cc555b1ccab98098ef6c34872) at Git revision `7ff045d1d50b1f3cc555b1ccab98098ef6c34872`, committed 8 May 2024. See the [MIT license](upstream/MIT-LICENSE) and [upstream notes](upstream/README.md). This is the open source calculator underlying Siege Media's site. The hosted page has since changed.

The study snapshot contains the application files from the [original archive](https://codeload.github.com/siege-media/contrast-ratio/tar.gz/7ff045d1d50b1f3cc555b1ccab98098ef6c34872). The upstream editor settings and Netlify configuration are omitted. Both arms start with the same [local entry document](upstream/index.html). It omits Google Analytics and the remote GitHub button script, preserves the ordinary links and loads the numeric arrow-key helper locally as a module. The [original entry document](original-index.html.txt) records the exact upstream HTML. The CSS, calculator scripts and logo are unchanged.

The local helper comes from [Lea Verou’s Incrementable 2.0.0](https://github.com/LeaVerou/incrementable/tree/21d1d63ee1af112573b26b52925a8a92d11bdfb1), Git revision `21d1d63ee1af112573b26b52925a8a92d11bdfb1` from 3 February 2024. See the original [module with MIT notice](upstream/incrementable/incrementable.mjs), [global entry](upstream/incrementable/incrementable.js) and [package metadata](upstream/incrementable/package.json). The module entry matches the helper's documented usage.

[The Kestrel palette](upstream/palette.json) is original sample material under this repository’s MIT license.
