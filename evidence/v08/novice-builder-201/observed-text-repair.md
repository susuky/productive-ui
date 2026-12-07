# Observed narrow-text repair

The 320 × 480 root-included 200% capture had 31 px horizontal page overflow and a global New button wrapped vertically into a tall header. Its sticky footer and global header consumed the first frame. In descendant-only mode, the manually sized title textarea had a 15.39 px measured height after the earlier text-mode transitions. The actual menu used an unnecessarily wide text-relative margin/padding.

Changed:
- At phone widths the selected job uses its own Back/stage toolbar. Global create/data controls remain in the case list.
- Keep mobile control padding and page margins compact while allowing the enlarged labels to determine the control height.
- Shorten stage actions to their actual transitions, retain a full-size trash hit area, and drop the redundant record code from that phone toolbar.
- Use CSS field-sizing: content for the native title field, with the existing height fallback for browsers lacking that property.
- Let identity fields and material combinations reflow to one column according to their text-relative intrinsic minimum.
- Keep the data dialog's title/close region attached while its content scrolls.

Primary technical reference: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/field-sizing
Observed browser support: CSS.supports('field-sizing','content') returned true in the installed Chromium.
