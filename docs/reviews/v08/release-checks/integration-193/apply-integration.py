#!/usr/bin/env python3
"""Apply the bounded, preimage-checked MANRI/public integration; run once in root's existing driver."""
def main():
    import json, re, difflib, subprocess
    from pathlib import Path
    from datetime import datetime, timezone
    R=Path('/home/nvidia/ping/productive-ui')
    D=R/'docs/reviews/v08/release-checks/integration-193'
    E=R/'evidence/v08/release-checks/integration-193'
    W=R/'.artifacts/release-integration-193'
    for p in (D,E,W): p.mkdir(parents=True,exist_ok=True)
    cap=subprocess.check_output(['df','-P','/'],text=True)
    assert int(cap.splitlines()[-1].split()[4].rstrip('%'))<80,cap
    (E/'capacity-before.txt').write_text(cap)
    plan=json.loads((E/'prepared-inputs.json').read_text())
    B='docs/studies/plain-brief-photography/'
    canonical=['index.html','app.js','evolution.css','sw.js']
    keep=['owner-config.js','credits.html','offline.js','style.css']
    before={}
    after={}
    # All complete canonical preimages must match the explicitly read source.
    for f in canonical+keep:
        p=B+f
        actual=(R/p).read_text()
        assert actual==plan['baseline'][p], 'Canonical concurrent change: '+p
        before[p]=actual
    for f in canonical:
        original=(R/B/'refinement-19'/f).read_text()
        assert original==plan['source'][f], 'Frozen source changed: '+f
        after[B+f]=original
    after[B+'index.html']=after[B+'index.html'].replace('../assets/','assets/').replace('../style.css','style.css').replace('v=187','v=193')
    after[B+'app.js']=after[B+'app.js'].replace("const photoSource=p=>'../'+(p.image||'assets/'+p.id+'.jpg');","const photoSource=p=>(p.image||'assets/'+p.id+'.jpg');")
    after[B+'sw.js']=after[B+'sw.js'].replace('manri-refinement-19-v3','manri-canonical-19-v1').replace('../assets/','assets/').replace('../style.css','style.css').replace('v=187','v=193')
    assert before[B+'index.html'].split('</head>')[0].replace('v=182','v=193')==after[B+'index.html'].split('</head>')[0]
    assert after[B+'app.js'].count("const photoSource=p=>(p.image||'assets/'+p.id+'.jpg');")==1
    jsonld=lambda s:re.findall(r'<script\s+type="application/ld\+json">(.*?)</script>',s,re.S)
    assert jsonld(before[B+'index.html'])==jsonld(after[B+'index.html'])
    # Public files are read at execution time, so independent Atlas/Kanso changes survive.
    grouped={}
    for op in plan['edits']: grouped.setdefault(op['path'],[]).append(op)
    public_proof=[]
    for p,ops in grouped.items():
        actual=(R/p).read_text()
        before[p]=actual
        revised=actual
        for op in ops:
            assert revised.count(op['old'])==1, 'Public preimage segment not unique: '+p+' / '+op['old'][:90]
            revised=revised.replace(op['old'],op['new'],1)
        # An exact inverse guarantees that nothing outside the authorised ordinary segments changed.
        restored=revised
        for op in reversed(ops):
            assert restored.count(op['new'])==1
            restored=restored.replace(op['new'],op['old'],1)
        assert restored==actual,p
        if p.endswith('.html'): assert jsonld(actual)==jsonld(revised),p
        score_lines=[line for line in actual.splitlines() if re.search(r'\|\s*(90|87|86|97[.]5|97|98[.]5)/100',line)]
        assert all(line in revised for line in score_lines),p
        old_urls=set(re.findall(r'(?:href="|]\()([^")\s]+)',actual))
        new_urls=set(re.findall(r'(?:href="|]\()([^")\s]+)',revised))
        assert old_urls<=new_urls,(p,old_urls-new_urls)
        after[p]=revised
        public_proof.append({'path':p,'exactInverse':True,'allPriorLinksRetained':True,'jsonLdUnchanged':True if p.endswith('.html') else None,'operations':len(ops)})
    # Check every entire preimage again before the first mutation.
    for p,text in before.items(): assert (R/p).read_text()==text, 'Concurrent write: '+p
    assert not (E/'applied.json').exists(),'Already applied; inspect saved result instead of repeating.'
    for p,text in before.items():
        out=E/'source-before'/p;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(text)
    for p,text in after.items():
        (R/p).write_text(text)
        out=E/'source-after'/p;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(text)
    patch=''.join(''.join(difflib.unified_diff(before[p].splitlines(True),after[p].splitlines(True),fromfile='before/'+p,tofile='after/'+p)) for p in after)
    (D/'canonical-public.patch').write_text(patch)
    readme=D/'README.md'
    assert not readme.exists()
    readme.write_text('# Integration 193 — MANRI 19 canonical delivery\n\nCurrent ordinary entries are Stillwork 52, Bookshop 16 and MANRI 19. This integration preserves all historical review grades, including cold 180 on 51/14/17 at 90/87/86. The current builds have no new independent review grade.\n\nThe canonical and ordinary-entry source patch has been applied with complete preimage checks. Native replay and final screen inspection are in progress. Full results and the exact scoped manifest will be written here after the native run.\n\nSources: [MANRI 19](../../ordinary-evolution-187/README.md), [Stillwork 52](../../ordinary-evolution-183/README.md), [52/16 integration and portable package](../integration-188/README.md).\n')
    syntax=[]
    for f in ['app.js','sw.js','offline.js','owner-config.js']:
        p=R/B/f
        r=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
        syntax.append({'path':str(p.relative_to(R)),'exitCode':r.returncode,'stdout':r.stdout,'stderr':r.stderr})
        assert r.returncode==0,syntax[-1]
    (E/'focused-syntax.json').write_text(json.dumps(syntax,ensure_ascii=False,indent=2)+'\n')
    result={'observedAt':datetime.now(timezone.utc).isoformat(),'changedPaths':list(after),'preservedCanonicalFiles':[B+x for x in keep],'canonicalMetadataPreserved':True,'publicScopeProof':public_proof,'pathAdaptations':{'index.html':'../assets and ../style.css become root-relative; app/CSS query187→193','app.js':'photoSource removes the single ../ prefix','sw.js':'canonical19 namespace, root-relative asset/style paths, query193','evolution.css':'byte-identical to frozen19'},'nativeReplay':'pending','managedDriver':'root existing process; no child process slot opened'}
    (E/'applied.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(result,ensure_ascii=False))
if __name__=='__main__': main()
