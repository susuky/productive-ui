from PIL import ImageGrab
display=':199'
assert not Path('/tmp/.X11-unix/X199').exists(),'Display is occupied'
xlog=(E/'xvfb.log').open('w')
xvfb=subprocess.Popen(['Xvfb',display,'-screen','0','1600x1000x24','-nolisten','tcp'],stdout=xlog,stderr=subprocess.STDOUT)
for i in range(50):
 if Path('/tmp/.X11-unix/X199').exists():break
 time.sleep(.05)
assert Path('/tmp/.X11-unix/X199').exists()
native_profile=W/'profiles/native200'
xenv={**os.environ,'DISPLAY':display}
hc=pw.chromium.launch_persistent_context(str(native_profile),executable_path=CHROME,headless=False,no_viewport=True,args=['--no-sandbox','--window-size=1440,900'],env=xenv)
hp=hc.pages[0];hp.set_default_timeout(7000);hp.goto('http://127.0.0.1:24421/demo/')
wid=subprocess.check_output(['xdotool','search','--onlyvisible','--class','chromium'],env=xenv,text=True).splitlines()[0]
def xdo(*args):
 return subprocess.run(['xdotool',*map(str,args)],env=xenv,text=True,capture_output=True,check=True)
xdo('windowfocus','--sync',wid)
xdo('key','ctrl+0')
hp.wait_for_timeout(100)
normal_zoom=hp.evaluate("()=>({inner:[innerWidth,innerHeight],outer:[outerWidth,outerHeight],dpr:devicePixelRatio,root:getComputedStyle(document.documentElement).fontSize})")
xdo('key','--repeat','5','--delay','100','ctrl+plus')
hp.wait_for_timeout(150)
zoomed=hp.evaluate("()=>({inner:[innerWidth,innerHeight],outer:[outerWidth,outerHeight],dpr:devicePixelRatio,root:getComputedStyle(document.documentElement).fontSize})")
record('genuine-chrome200',{'method':'native X11 Ctrl+0, then five Ctrl++ accelerators; no CSS/pageScale/viewport emulation','before':normal_zoom,'after':zoomed,'display':display,'windowId':wid,'xvfbPid':xvfb.pid})
assert zoomed['dpr']==normal_zoom['dpr']*2
assert zoomed['inner'][0]==normal_zoom['inner'][0]/2
assert zoomed['outer']==normal_zoom['outer']
ImageGrab.grab(xdisplay=display).save(E/'chrome200-native-zoom-control.png')
xdo('key','Escape')
# Ask the native window to repaint its complete backing surface after zoom.
xdo('windowsize',wid,1438,898);xdo('windowsize',wid,1440,900);hp.wait_for_timeout(150)
ImageGrab.grab(xdisplay=display).save(E/'stillwork-chrome200-cold-native-window.png')
ticket=sw_original['workspace']['tickets'][0]
for field in ['subject','body','name','email']:hp.locator('#inbox-start-form [name="'+field+'"]').fill(ticket[field])
hp.locator('.entry-subject input').focus()
ImageGrab.grab(xdisplay=display).save(E/'stillwork-chrome200-filled-native-window.png')
layout_geometry(hp,'#inbox-start-form','stillwork-chrome200-form-geometry')
hp.locator('#inbox-start-form button[type=submit]').click();hp.reload()
first=native_export(hp,'stillwork','stillwork-chrome200-first-save-reloaded.json')
saved=json.loads(first.read_text())['workspace']['tickets'][0]
assert all(saved[k]==ticket[k] for k in ['subject','body','name','email'])
native_import(hp,'stillwork',E/'original-inputs/stillwork-offline-final.json')
hp.locator('.demo-options>summary').click();hp.wait_for_timeout(150)
ImageGrab.grab(xdisplay=display).save(E/'stillwork-chrome200-transfer-native-window.png')
layout_geometry(hp,'.demo-options-panel','stillwork-chrome200-transfer-geometry')
full=native_export(hp,'stillwork','stillwork-chrome200-full-export.json')
compare_files(E/'original-inputs/stillwork-offline-final.json',full,'stillwork-chrome200-full-transfer')
media_compare(full,'stillwork','stillwork-chrome200-media')
hp.goto('http://127.0.0.1:24421/studies/plain-brief-photography/#inquiry')
record('manri-genuine-chrome200',hp.evaluate("()=>({inner:[innerWidth,innerHeight],outer:[outerWidth,outerHeight],dpr:devicePixelRatio,root:getComputedStyle(document.documentElement).fontSize})"))
native_import(hp,'manri',E/'original-inputs/manri-offline-final.json')
if hp.locator('#draft-menu').get_attribute('open') is not None:hp.locator('#draft-menu>summary').click()
result=undo_probe(hp,'manri-chrome200-native-undo')
assert result['oneUndoRestoresBase'] and result['oneRedoRestoresTyped']
hp.locator('#notes').press('Control+z')
ImageGrab.grab(xdisplay=display).save(E/'manri-chrome200-native-undo-window.png')
hp.locator('#save-draft').click();hp.reload()
full=native_export(hp,'manri','manri-chrome200-save-reloaded.json')
compare_files(E/'original-inputs/manri-offline-final.json',full,'manri-chrome200-save-reload')
media_compare(full,'manri','manri-chrome200-media')
native_browser_pid=int(os.readlink(native_profile/'SingletonLock').rsplit('-',1)[1])
hc.close()
assert not pid_exists(native_browser_pid)
shutil.rmtree(native_profile)
xvfb.terminate();xvfb.wait(timeout=10);xlog.close()
record('native200-runtime-cleaned',{'browserPid':native_browser_pid,'browserAlive':pid_exists(native_browser_pid),'profileRemoved':not native_profile.exists(),'xvfbPid':xvfb.pid,'xvfbExit':xvfb.returncode})
