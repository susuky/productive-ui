record('native-capture-correction',{'file':'manri-chrome200-native-undo-window.png','observed':'Native screen still shows EXTRA immediately after DOM Undo; native export already contains the restored original value. Browser bubbles also overlap the header.','action':'Retain original and capture settled native frames with complete original input.'})
assert not Path('/tmp/.X11-unix/X199').exists()
xlog2=(E/'xvfb-recapture.log').open('w')
xvfb2=subprocess.Popen(['Xvfb',':199','-screen','0','1600x1000x24','-nolisten','tcp'],stdout=xlog2,stderr=subprocess.STDOUT)
for i in range(50):
 if Path('/tmp/.X11-unix/X199').exists():break
 time.sleep(.05)
recapture_profile=W/'profiles/native200-recapture'
hc2=pw.chromium.launch_persistent_context(str(recapture_profile),executable_path=CHROME,headless=False,no_viewport=True,args=['--no-sandbox','--window-size=1440,900','--disable-features=Translate'],env=xenv)
hp2=hc2.pages[0];hp2.set_default_timeout(7000);hp2.goto('http://127.0.0.1:24421/demo/')
wid=subprocess.check_output(['xdotool','search','--onlyvisible','--class','chromium'],env=xenv,text=True).splitlines()[0]
xdo('windowfocus','--sync',wid);xdo('key','ctrl+0');xdo('key','--repeat','5','--delay','100','ctrl+plus');xdo('key','Escape')
xdo('windowsize',wid,1438,898);xdo('windowsize',wid,1440,900)
assert hp2.evaluate('devicePixelRatio')==2
native_import(hp2,'stillwork',E/'original-inputs/stillwork-offline-final.json')
hp2.wait_for_timeout(2900)
hp2.locator('.demo-options>summary').click();hp2.wait_for_timeout(250)
ImageGrab.grab(xdisplay=':199').save(E/'stillwork-chrome200-transfer-settled.png')
hp2.goto('http://127.0.0.1:24421/studies/plain-brief-photography/#inquiry')
native_import(hp2,'manri',E/'original-inputs/manri-offline-final.json')
if hp2.locator('#draft-menu').get_attribute('open') is not None:hp2.locator('#draft-menu>summary').click()
field=hp2.locator('#notes');field.click();field.press('Control+End')
native_before=field.input_value();field.press_sequentially(' EXTRA',delay=55);hp2.wait_for_timeout(250)
ImageGrab.grab(xdisplay=':199').save(E/'manri-chrome200-before-undo-settled.png')
field.press('Control+z');hp2.wait_for_timeout(250)
native_after=field.input_value()
assert native_after==native_before
ImageGrab.grab(xdisplay=':199').save(E/'manri-chrome200-after-undo-settled.png')
record('native200-settled-capture',{'before':native_before+' EXTRA','afterOneUndo':native_after,'restored':native_after==native_before,'metrics':hp2.evaluate('()=>({inner:[innerWidth,innerHeight],outer:[outerWidth,outerHeight],dpr:devicePixelRatio})'),'settledMs':250})
recapture_pid=int(os.readlink(recapture_profile/'SingletonLock').rsplit('-',1)[1])
hc2.close();assert not pid_exists(recapture_pid);shutil.rmtree(recapture_profile)
xvfb2.terminate();xvfb2.wait(timeout=10);xlog2.close()
record('native-recapture-cleaned',{'browserPid':recapture_pid,'pidAlive':pid_exists(recapture_pid),'profileRemoved':not recapture_profile.exists(),'xvfbExit':xvfb2.returncode})
