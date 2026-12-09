from pathlib import Path
p=Path('/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-379/after/candidate/source/src/writer-controls.css')
t=p.read_text()
old='''@container document-editor (max-width:17rem) {
 .kind-document .block-formatting .paragraph-style-control > svg { display:block; inset-inline-start:12px; }
 .kind-document .block-formatting .paragraph-style-control > select { font-size:0; padding-inline:28px 3px; }
}'''
new='''@container document-editor (max-width:17rem) {
 .kind-document .markdown-formatting.block-formatting { gap:0; }
 .kind-document .markdown-formatting.block-formatting > button,
 .kind-document .markdown-formatting.block-formatting .formatting-more-trigger { inline-size:44px; min-inline-size:44px; flex-basis:44px; padding-inline:0; }
 .kind-document .block-formatting .paragraph-style-control > svg { display:block; inset-inline-start:12px; }
 .kind-document .block-formatting .paragraph-style-control > select { inline-size:44px; min-inline-size:44px; max-inline-size:44px; font-size:0; padding-inline:28px 3px; }
}'''
assert old in t
q=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-379/iterations');q.mkdir(exist_ok=True)
(q/'layout-v1.css').write_text(t)
t=t.replace(old,new).replace(' .PLACEHOLDER',' .PLACEHOLDER')
t=t.replace(' font-size:1.125rem; line-height:1.5; margin:0 0 12px;', ' font-family:var(--writing-title); font-weight:600; font-size:1.125rem; line-height:1.5; margin:0 0 12px;')
p.write_text(t)
print('Applied one-row 44px narrow controls and preserved version heading typeface.')
