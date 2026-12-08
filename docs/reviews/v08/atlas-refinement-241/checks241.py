"""Verification helpers for the owned Atlas 241 browser runtime.
Loaded by .artifacts/atlas-refinement-241/worker.py after the approved
native replay helpers. Only DOM reads and temporary measurement styles.
"""

def audit_current(run, page, label, root='.workout-editor'):
    audit = page.evaluate(audit_fn, {'root': root})
    run.dump('audit/' + label, audit)
    run.check(label + '-render-audit', not audit['findings'], findings=audit['findings'])
    return audit

def install_text_measurement(page):
    page.evaluate('() => {' + text_src + '; window.__atlas241Text={enlargeText,observeEnlargedText,restoreText};}')

def text_case(run, page, width, mode, label, action_name=None):
    page.set_viewport_size({'width': width, 'height': 800})
    settle(page)
    install_text_measurement(page)
    fonts = page.evaluate('opts=>window.__atlas241Text.enlargeText(opts)',
                          {'factor': 2, 'includeRoot': mode == 'root'})
    run.dump('audit/' + label + '-fonts', fonts)
    run.check(label + '-all-fonts-scaled', fonts['complete'],
              root=fonts['rootFontSize'], elements=fonts['elementCount'])
    capture(run, page, label)
    audit_current(run, page, label)
    if action_name:
        button = page.get_by_role('button', name=action_name, exact=True)
        button.scroll_into_view_if_needed()
        page.wait_for_timeout(150)
        run.dump('audit/' + label + '-action-bounds', button.evaluate('''e => ({
          label:e.getAttribute('aria-label'), rect:e.getBoundingClientRect().toJSON(),
          font:getComputedStyle(e).fontSize, children:[...e.children].filter(c=>getComputedStyle(c).display!=="none")
          .map(c=>({text:c.textContent,rect:c.getBoundingClientRect().toJSON(),font:getComputedStyle(c).fontSize})),
          hit:[.15,.5,.85].flatMap(x=>[.15,.5,.85].map(y=>{
            const r=e.getBoundingClientRect(), h=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);
            return !!h&&(h===e||e.contains(h));}))
        })'''))
        page.screenshot(path=str(run.ev/'screens'/(label+'-action-viewport.png')), full_page=False)
    observed = page.evaluate('()=>window.__atlas241Text.observeEnlargedText("after-scroll-and-capture")')
    run.dump('audit/' + label + '-post-render-fonts', observed)
    run.check(label + '-post-render-fonts', observed['complete'],
              changed=observed['disconnectedCount'], added=observed['addedCount'],
              mismatches=observed['fontMismatchCount'])
    page.evaluate('()=>window.__atlas241Text.restoreText()')
    page.evaluate('scrollTo({top:0,left:0,behavior:"instant"})')

def check_authored_records(run, original, actual, label):
    owner = actual['manifest']['ownerId']
    expected = {v['value']['kind']+':'+v['value']['id']:v['value']
                for v in H.owner_mapped(original['records'],owner) if v['type']=='record'}
    current = H.records(actual)
    additions = {k:v for k,v in current.items() if k not in expected}
    differences = H.all_differences(expected, {k:current.get(k) for k in expected})
    header_difference = H.all_differences(H.owner_mapped(original['records'],owner)[0],actual['records'][0])
    authored = sorted((r['data']['weight'],r['data']['reps'],r['data']['effort'],r['data']['position'])
                      for r in additions.values())
    checks = {
      'all91OriginalRecordsExact':not differences,
      'originalHeaderAndPlanDraftsExact':not header_difference,
      'exactlyTwoCompletedSets':len(additions)==2 and all(
        r['kind']=='sets' and r['data']['sessionId']=='3a14f43f-c23d-4f4e-99a7-a4d84227c4ed'
        and r['data']['status']=='completed' for r in additions.values()),
      'authoredValuesExact':authored==[(62.5,5,7,1),(65,5,8,2)],
      'allOriginalMediaDirectBytesExact':all(
        actual['entries'][m['id']]['bytes']==original['entries'][m['id']]['bytes']
        for m in U.MEDIA)
    }
    report={'checks':checks,'differences':differences,'headerDifferences':header_difference,
            'addedRecords':additions,'sourceRecords':original['manifest']['recordCount'],
            'resultRecords':actual['manifest']['recordCount']}
    run.dump('native/'+label+'-authored-records',report)
    run.check(label+'-authored-records',all(checks.values()),checks=checks)
    return report
