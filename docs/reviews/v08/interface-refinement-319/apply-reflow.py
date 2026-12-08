from pathlib import Path
import json
repo=Path('/home/nvidia/ping/productive-ui')
W=repo/'.artifacts/integration-318-exact-source'
D=repo/'docs/reviews/v08/interface-refinement-319'
E=repo/'evidence/v08/interface-refinement-319'
changed=json.loads((E/'changed-files.json').read_text())
patches={
'docs/studies/borrowed-workshop/candidate-v2/style.css':r"""
/* 319: a restored draft stays readable when text and spacing grow. */
#editor #operation-form .form-footer .actions{flex-wrap:wrap}
#editor #operation-form .form-footer .form-status{flex:1 1 12em;overflow-wrap:normal}
#editor #operation-form .form-footer .actions>button{flex:1 0 auto}
@media(max-width:650px){
 .masthead{position:relative}
 #data-menu{position:static}
 #data-menu>.menu-popup{left:16px;right:16px;top:calc(100% - 4px);width:auto;max-width:none;max-height:65dvh;overflow:auto}
}
""",
'docs/studies/plain-brief-photography/studio.css':r"""
/* 319: transfer actions are anchored to the full heading, inside its gutters. */
@container manri-workspace (max-width:40em){
 .studio-heading{position:relative}
 #studio-transfer{position:static}
 #studio-transfer>div{left:0;right:0;top:100%;width:auto;max-width:none;max-height:65dvh;overflow:auto}
}
""",
'docs/studies/morrow-press/styles.css':r"""
/* 319: comparison text owns its natural width beside the numeric field. */
.quantity-control{grid-template-columns:minmax(0,1fr) max-content}
.quantity-control .compare-trigger{padding-inline:4px;white-space:normal}
.quantity-control #quantity{padding-inline:8px}
@media(max-width:900px){
 .masthead{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;height:auto;align-items:center}
 .masthead .brand{display:block;white-space:normal;height:auto;min-height:44px;min-width:0;line-height:1.1;text-align:left}
 .workspace-menu{position:static}
 .workspace-menu>.menu{left:12px;right:12px;top:100%;width:auto;max-width:none;max-height:65dvh;overflow:auto}
}
"""
}
for rel,css in patches.items():
 p=W/rel
 before=p.read_text()
 frozen=D/'source/before'/rel
 if not frozen.exists():
  frozen.parent.mkdir(parents=True,exist_ok=True);frozen.write_text(before)
 stage=E/'followup-preimages'/rel
 stage.parent.mkdir(parents=True,exist_ok=True);stage.write_text(before)
 p.write_text(before+css)
 if rel not in changed:changed.append(rel)
rel='docs/studies/morrow-press/sw.js'
p=W/rel
before=p.read_text()
frozen=D/'source/before'/rel
frozen.parent.mkdir(parents=True,exist_ok=True);frozen.write_text(before)
assert 'refinement309' in before
p.write_text(before.replace('refinement309','refinement319'))
changed.append(rel)
(E/'changed-files.json').write_text(json.dumps(changed,indent=2)+'\n')
print(json.dumps({'changed':len(changed),'followupFiles':list(patches)+[rel]}))
