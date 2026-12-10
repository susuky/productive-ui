export function prepareFinalPublication(){
 const pub=path.join(R,'PUBLISHED.md'),final=path.join(R,'PUBLIC-RESULTS.md');
 fs.renameSync(final,pub);
 const read=p=>fs.readFileSync(path.join(root,p),'utf8');
 const write=(p,text)=>fs.writeFileSync(path.join(root,p),text);
 const en='README.md';
 write(en,read(en).replace('[actual publication case](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/evidence-navigation-391)','[readable product-study case](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/product-studies-436)'));
 const zh='README.zh-TW.md';
 const original='[evidence-navigation-391 案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/evidence-navigation-391) 保留發布與證據導覽，**24 個測試通過**。';
 const next='[產品案例發布實測](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/product-studies-436)保留六個相同網址的完整前後回應；三個正式入口各一頁的檢查均無 finding，並已確認專案 sitemap 成員資格。';
 if(!read(zh).includes(original))throw new Error('Expected Chinese release paragraph absent');
 write(zh,read(zh).replace(original,next));
 const llms='docs/llms.txt';
 write(llms,read(llms).replace('## Search and AI discoverability\n','## Search and AI discoverability\n\n- [Readable product studies / live case 436](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/product-studies-436): six matched public URLs before and after, two new readable stories, sitemap 26→28; three one-page live audits with the explicit project sitemap and zero findings. Original scope observations remain.\n'));
 const reportPath=path.join(R,'README.md');
 let report=fs.readFileSync(reportPath,'utf8');
 report=report.replace('Local integration and the checks above are complete. [Publication observations](PUBLISHED.md) record the normal main push and successful actual public Codex installation of all 60 frozen 429 files. The same public workflows are being observed for final deployment and public responses.','[Published result](PUBLISHED.md): the normal main push, all three public workflows and the actual Codex installation succeeded. All 60 delivered files equal frozen 429. Six complete public responses were checked against the intended release, and all three explicit-sitemap one-page audits have zero findings.');
 fs.writeFileSync(reportPath,report);
 const scopes=['README.md','README.zh-TW.md','docs/llms.txt',path.relative(root,R),path.relative(root,E)];
 const already=sh('git',['diff','--cached','--name-only','-z']).split('\0').filter(Boolean);
 if(already.length)throw new Error('Existing staged paths: '+already.join(', '));
 sh('git',['add','--',...scopes]);
 const names=sh('git',['diff','--cached','--name-only','-z']).split('\0').filter(Boolean);
 const outside=names.filter(n=>!scopes.some(p=>n===p||n.startsWith(p+'/')));
 if(outside.length)throw new Error('Unexpected staged paths: '+outside.join(', '));
 const diff=sh('git',['diff','--cached','--','README.md','README.zh-TW.md','docs/llms.txt',path.relative(root,reportPath),path.relative(root,pub)]);
 save('35-receipt-staged-review.json',{files:names.length,scopes,outside,diff});
 return {files:names.length,outside,diff,summary:sh('git',['diff','--cached','--shortstat'])};
}
