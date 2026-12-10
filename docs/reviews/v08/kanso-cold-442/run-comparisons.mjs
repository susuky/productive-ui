export function run(r) {
  const frozen=r.path.join(r.root,'evidence/v08/actual-refinement-438/frozen');
  const ex=r.path.join(r.root,r.ev,'exports');
  const pairs=[
    ['main-initial',r.path.join(frozen,'main-workspace.zip'),r.path.join(ex,'main-initial-ui-export.zip')],
    ['main-after-daily',r.path.join(frozen,'main-workspace.zip'),r.path.join(ex,'main-after-daily.zip')],
    ['recipient-imported',r.path.join(ex,'main-after-daily.zip'),r.path.join(ex,'recipient-imported.zip')],
    ['recipient-final',r.path.join(ex,'main-after-daily.zip'),r.path.join(ex,'recipient-after-useful-work.zip')],
    ['branch',r.path.join(frozen,'independent-workspace.zip'),r.path.join(ex,'branch-ui-export.zip')],
    ['original-main-final',r.path.join(frozen,'original-main-workspace.zip'),r.path.join(ex,'main-after-daily.zip')],
    ['original-branch',r.path.join(frozen,'original-independent-workspace.zip'),r.path.join(ex,'branch-ui-export.zip')]
  ];
  r.preservation={};
  for(const [name,base,actual] of pairs){
    const full=r.spawnSync('python3',[r.path.join(r.root,r.doc,'compare-native.py'),base,actual,r.path.join(r.root,r.ev,'comparison-'+name+'.json')],{encoding:'utf8'});
    if(full.status!==0)throw Error(full.stderr);
    const check=r.spawnSync('python3',[r.path.join(r.root,r.doc,'assess-preservation.py'),base,actual,r.path.join(r.root,r.ev,'preservation-'+name+'.json')],{encoding:'utf8'});
    if(check.status!==0)throw Error(check.stderr);
    r.preservation[name]=JSON.parse(check.stdout);
    r.log('preservation-complete',{name,...r.preservation[name]});
  }
  r.fs.writeFileSync(r.path.join(r.root,r.ev,'preservation-summary.json'),JSON.stringify(r.preservation,null,2));
}
