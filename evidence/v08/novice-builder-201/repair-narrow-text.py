from pathlib import Path
P=Path('/home/nvidia/ping/productive-ui/docs/studies/frame-studio')
E=Path('/home/nvidia/ping/productive-ui/evidence/v08/novice-builder-201')
p=P/'app.js';s=p.read_text()
old="el.style.height='auto';el.style.height=el.scrollHeight+'px';"
assert s.count(old)==1
s=s.replace(old,"el.style.height='auto';if(!CSS.supports('field-sizing','content'))el.style.height=el.scrollHeight+'px';")
s=s.replace("'確認，開始製作'","'確認並製作'").replace("'完成，可取件'","'完成製作'").replace("'客人已取件'","'完成取件'")
p.write_text(s)
p=P/'style.css';s=p.read_text()+'''
.title-field textarea{field-sizing:content;min-height:44px}
@media(max-width:760px){
 .app-header{padding:12px 16px;gap:6px}
 .header-actions{min-width:0}
 .header-actions .primary{padding:8px 10px;overflow-wrap:anywhere}
 .detail-view .app-header{display:none}
 .workspace{padding:16px}
 .detail-view .workspace{padding:0 16px}
 .detail-header{gap:8px;padding:10px 0 4px;flex-wrap:wrap}
 .detail-header .record-code{display:none}
 .mobile-back{flex:none;white-space:nowrap;padding:7px 0}
 .detail-actions{flex:1;min-width:0;justify-content:flex-end}
 .detail-actions #next-stage{min-width:0;padding:8px 10px}
 .icon-button{padding:8px;flex:none}
 .identity-fields{grid-template-columns:repeat(auto-fit,minmax(min(100%,max(15ch,calc((100% - 12px)/2))),1fr));gap:12px}
 .identity-fields .contact,.identity-fields .status-field{grid-column:auto}
 .save-bar{margin:0 -16px;padding:10px 12px;gap:6px}
 .save-buttons{gap:6px}
 .save-buttons button{padding:8px 10px}
 dialog{padding:16px;max-width:calc(100vw - 20px);max-height:calc(100dvh - 20px)}
 .dialog-bar{gap:8px}
 .dialog-bar h2{font-size:1.15rem}
 .data-dialog .dialog-bar{position:sticky;top:-16px;background:var(--surface);z-index:2;padding-bottom:8px}
 .photo-dialog{padding:0;max-width:100vw;max-height:100dvh}
 .photo-dialog .toolbar button{padding:8px}
}
''';p.write_text(s)
(E/'observed-text-repair.md').write_text('''# Observed narrow-text repair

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
''')
print('NARROW_TEXT_REPAIR_WRITTEN')
