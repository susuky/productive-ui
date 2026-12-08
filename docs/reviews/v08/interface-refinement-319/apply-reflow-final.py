from pathlib import Path
repo=Path('/home/nvidia/ping/productive-ui')
W=repo/'.artifacts/integration-318-exact-source'
D=repo/'docs/reviews/v08/interface-refinement-319'
E=repo/'evidence/v08/interface-refinement-319'
rel='docs/studies/borrowed-workshop/candidate-v2/style.css'
p=W/rel
(E/'borrowed-footer-menu-second-attempt.css').write_text(p.read_text())
p.write_text(p.read_text()+"""
/* The enlarged footer keeps both actions on the same row. */
@media(max-width:650px){
 #editor #operation-form .form-footer .actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center}
 #editor #operation-form .form-footer .form-status{grid-column:1/-1}
 #editor #operation-form .form-footer .actions>button{width:auto;min-width:0;padding-inline:.5rem;white-space:normal}
 #data-menu>.menu-popup{max-height:min(65dvh,calc(100dvh - 100% - 1rem))}
}
""")
rel='docs/studies/plain-brief-photography/studio.css'
p=W/rel
(E/'manri-menu-second-attempt.css').write_text(p.read_text())
p.write_text(p.read_text()+"""
@container manri-workspace (max-width:40em){
 #studio-transfer>div{max-height:min(65dvh,calc(100dvh - 100% - 2rem))}
}
""")
script=(D/'reflow-check.cjs').read_text()
script=script.replace('-after-','-final-').replace('qualified-reflow-319.json','reflow-final-319.json').replace("k+'-root200-native-menu'","k+'-final-root200-native-menu'")
script=script.replace("if(!n.textContent.trim()||!n.parentElement.getClientRects().length)continue;","if(!n.textContent.trim()||!n.parentElement.checkVisibility())continue;")
paint=r"""screen=async(name,full=false)=>{
 await page.bringToFront();
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const session=await context.newCDPSession(page),args={format:'png',fromSurface:true,captureBeyondViewport:full};
 if(full){const m=await session.send('Page.getLayoutMetrics');args.clip={x:0,y:0,width:m.cssContentSize.width,height:m.cssContentSize.height,scale:1};}
 const capture=await session.send('Page.captureScreenshot',args),target=path.join(E,'screens',name+'.png');
 fs.writeFileSync(target,Buffer.from(capture.data,'base64'));await session.detach();
 log('screenshot',{path:target,paint:'Two animation frames, unchanged viewport and text scale'});return target;
};
"""
(D/'reflow-final-check.cjs').write_text(paint+script)
print('Final reflow source and separate replay written.')
