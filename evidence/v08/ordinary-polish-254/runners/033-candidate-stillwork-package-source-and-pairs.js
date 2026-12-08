
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(art,'../..'),review=path.join(root,'docs/reviews/v08/ordinary-polish-254');
const read=p=>JSON.parse(fs.readFileSync(path.join(ev,p),'utf8')),changed=read('changed-files.json');
fs.mkdirSync(path.join(review,'images'),{recursive:true});
const files=changed.map(p=>{const m={canonical:path.join(root,p),baseline:path.join(art,'baseline',p),candidate:path.join(art,'candidate',p),overlay:path.join(art,'overlay',p),preimage:path.join(ev,'preimages',p)};fs.mkdirSync(path.dirname(m.overlay),{recursive:true});fs.copyFileSync(m.candidate,m.overlay);return m});
const py="import sys,json,difflib,pathlib\nart=pathlib.Path(sys.argv[1])\nfor p in json.loads(sys.argv[2]):\n a=(art/'baseline'/p).read_text().splitlines(keepends=True)\n b=(art/'candidate'/p).read_text().splitlines(keepends=True)\n sys.stdout.write(''.join(difflib.unified_diff(a,b,fromfile='a/'+p,tofile='b/'+p)))\n";
fs.writeFileSync(path.join(art,'scoped.patch'),cp.execFileSync('python3',['-c',py,art,JSON.stringify(changed)],{encoding:'utf8'}));
const pairs=[
 ['stillwork-workspace','001-baseline-stillwork-first-glance-desktop','005-candidate-stillwork-first-glance-desktop',1440,960],
 ['stillwork-viewer','013-baseline-stillwork-original-viewer-correction-phone-original','012-candidate-stillwork-original-viewer-correction-phone-original',390,844],
 ['manri-hero','002-baseline-manri-first-glance-phone','006-candidate-manri-first-glance-phone',390,844],
 ['manri-header','022-baseline-manri-untouched-collected-header-phone-collected-header','009-candidate-manri-first-client-and-new-inquiry-next-client-header',390,844],
 ['morrow-copies','010-baseline-morrow-native-first-quantity-comparison-phone-copies','011-candidate-morrow-native-first-quantity-comparison-phone-copies',390,844]
].map(([name,before,after,width,height])=>{for(const [v,f] of [['before',before],['after',after]])fs.copyFileSync(path.join(ev,'captures',f+'.jpg'),path.join(review,'images',name+'-'+v+'.jpg'));return {name,before:'evidence/v08/ordinary-polish-254/captures/'+before+'.jpg',after:'evidence/v08/ordinary-polish-254/captures/'+after+'.jpg',viewport:{width,height}}});
const st=fs.statfsSync(root),diskUsedPercent=100*(st.blocks-st.bavail)/st.blocks;
fs.writeFileSync(path.join(review,'source-map.json'),JSON.stringify({root,task:'e17e9928e7c44a84bfb0f01a6b56a9c0',baselineCopiedAt:read('source-map.json').copiedAt,baselineLabel:'Current canonical including integrated 246',files,patch:path.join(art,'scoped.patch'),inputs:path.join(ev,'inputs'),rawEvidence:ev,review,pairedCaptures:pairs,diskUsedPercent},null,2)+'\n');
return {overlayFiles:files.length,patchBytes:fs.statSync(path.join(art,'scoped.patch')).size,reviewImages:pairs.length*2,sourceMap:path.join(review,'source-map.json'),diskUsedPercent};
