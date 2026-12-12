# Squoosh: begin with an image

The existing upload control now has the accessible name **Choose an image**. Its decorative icon is hidden from the accessibility tree. The phone entry composition puts the included example images in the first viewport, while retaining Squoosh’s logo, pink upload surface and blue sample area.

| Viewport | First sample top, before | After | First sample bottom, after |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 783.98 px | 725.98 px | 865.09 px |
| 390 × 640 | 636.98 px | 424.78 px | 543.89 px |
| 320 × 568 | 636.98 px | 424.78 px | 543.89 px |

Keyboard Enter opened the real native file chooser in every viewport. Opening the actual Large photo encoded both outputs; Fit worked. The 390 px flow changed MozJPEG to quality 55 and downloaded the real JPEG: **544,853 bytes, 3872 × 2592 pixels, RGB**, matching the previous working-surface result. No page errors or horizontal overflow were observed.

This entry refinement is applied on top of the [phone compression workspace and control refinements](../iteration-2/README.md). That earlier working-surface comparison remains available with its original captures.

- [Before measurements](before.json), [after operations and measurements](after.json), [decoded download](decoded-output.json)
- [Desktop before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-3/before-1440.png), [desktop after](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-3/after-1440.png)
- [Phone before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-3/before-390.png), [phone after](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-3/after-390.png)
- [Small phone before](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-3/before-320.png), [small phone after](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-3/after-320.png)
- [Actual working surface](after-working-390.png), [actual JPEG download](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-3/quality55-photo.jpg)
- [Source patch](source.patch), [build output](build.txt), [browser replay](verify-entries.mjs)

The first capture attempt expected the sample’s exact accessible name to be “Large photo”; the real name also includes its size. That attempt timed out before the product edit. Its [output](capture-first-failure.txt) and [script](capture-first-attempt.mjs) are retained; the completed replay uses the observed name prefix.

[Original captures and downloads](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/squoosh/v08/iteration-3) follow the paths recorded in this replay.
