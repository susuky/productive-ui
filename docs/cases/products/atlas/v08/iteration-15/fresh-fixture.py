"""Create a fresh synthetic Atlas account and an isolated browser state.
Usage: python fresh-fixture.py /absolute/private/output-directory
The output directory must be new. Existing services are reused.
"""
import json,os,re,subprocess,sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect

ROOT=Path('/home/nvidia/ping/training-atlas')
FIXTURE=Path('/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-2/fixture.mts')
OUT=Path(sys.argv[1]).resolve()
OUT.mkdir(parents=True,exist_ok=False);OUT.chmod(0o700)
(OUT/'fixture').mkdir()
BASE=os.environ.get('ATLAS_TEST_URL','http://127.0.0.1:3015')
port=urlparse(BASE).port or 80
sockets=subprocess.check_output(['ss','-ltnp'],text=True).splitlines()
listener=next(line for line in sockets if f':{port} ' in line)
pid=int(re.search(r'pid=(\d+)',listener).group(1))
runtime=dict(row.split('=',1) for row in Path(f'/proc/{pid}/environ').read_text().split('\0') if '=' in row)
secret=runtime['DEV_AUTH_SECRET']
env=dict(os.environ,ATLAS_TEST_URL=BASE,ATLAS_TEST_PASSWORD=secret,ATLAS_TEST_DEV_SECRET=secret,
    ATLAS_TEST_DB=str(ROOT/runtime.get('LOCAL_DB','.state/uiux-pro-max.sqlite')),
    ATLAS_TEST_OUTPUT=str(OUT/'fixture'))
subprocess.run(['node',str(FIXTURE)],cwd=ROOT,env=env,check=True,stdout=subprocess.DEVNULL)
fixture=json.loads((OUT/'fixture/fixture.json').read_text())
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,channel='chrome')
    context=browser.new_context(viewport={'width':390,'height':640},locale='zh-TW',
        timezone_id='Asia/Taipei',service_workers='block')
    page=context.new_page();page.clock.set_fixed_time(fixture['at']);page.goto(BASE)
    page.get_by_label('帳號',exact=True).fill(fixture['name'])
    page.get_by_label('密碼',exact=True).fill(secret)
    page.get_by_role('button',name='登入',exact=True).click()
    expect(page.locator('[data-overview-metric=sleep] strong')).not_to_have_text('—',timeout=45000)
    expect(page.locator('.sync-indicator')).to_contain_text('紀錄已同步',timeout=45000)
    state=OUT/'state.json'
    state.write_text(json.dumps(context.storage_state(indexed_db=True)));state.chmod(0o600)
    context.close();browser.close()
setup=OUT/'setup.json'
setup.write_text(json.dumps({'baseUrl':BASE,'name':fixture['name'],'secret':secret,
    'fixture':str(OUT/'fixture/fixture.json'),'state':str(state),
    'date':fixture['day'],'at':fixture['at'],'activeId':fixture['activeId']},ensure_ascii=False,indent=2)+'\n')
setup.chmod(0o600)
print(str(setup))
