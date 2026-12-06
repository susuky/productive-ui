"""Exercise the changed sample-cleanup rule with a real authored linked document."""
from pathlib import Path
exec((Path(__file__).with_name('benchmark.py')).read_text().split('contexts=[]')[0])
import re, subprocess
source=(ROOT/'docs/studies/stillwork/refinement-37/demo/demo.js').read_text()
def seed(name):
    expression=re.search(r'const '+name+r' = (\[[\s\S]*?\n\]);',source).group(1)
    return json.loads(subprocess.run(['node','-e','process.stdout.write(JSON.stringify('+expression+'))'],capture_output=True,text=True,check=True).stdout)
fixture=copy.deepcopy(SOURCE)
fixture['workspace']['tickets'].append({**seed('seedTickets')[0],'replies':[],'draft':''})
fixture['workspace']['notes'].append(seed('seedNotes')[1])
fixture['workspace']['noteOrder'].append(2)
dump('sample-cleanup-input-native.json',fixture)
with sync_playwright() as pw:
    ctx,p=persistent(pw,'linked-sample-cleanup')
    try:
        p.goto(AFTER,wait_until='networkidle');import_native(p,EVID/'sample-cleanup-input-native.json')
        open_ticket(p,1042)
        p.get_by_label('Conversation actions',exact=True).click();p.locator('#link-existing-note').click()
        p.locator('#link-note').select_option('1');p.locator('#document-link-form button[type="submit"]').click()
        linked=export_workspace(p,'sample-cleanup-before-native')
        p.get_by_label('Workspace options',exact=True).click();p.locator('#reset-data').click()
        cleaned=export_workspace(p,'sample-cleanup-after-native')
        assert [t['id'] for t in cleaned['workspace']['tickets']]==[1,1042]
        assert [n['id'] for n in cleaned['workspace']['notes']]==[1]
        assert cleaned['workspace']['notes'][0]['body']==SOURCE['workspace']['notes'][0]['body']
        assert cleaned['workspace']['notes'][0]['conversationId']==1042
        p.locator('#toast button').click()
        undone=export_workspace(p,'sample-cleanup-undo-native')
        expect_equal('sample-cleanup-undo-all-fields',linked,undone,('$.exportedAt',))
        log('linked_sample_cleanup',linkedConversationKept=True,authoredNoteKept=True,unlinkedSampleNoteRemoved=True,undoAllFields=True)
    finally:ctx.close()
dump('sample-cleanup-verification.json',RESULT)
print('STILLWORK65_SAMPLE_CLEANUP_PASSED',flush=True)
