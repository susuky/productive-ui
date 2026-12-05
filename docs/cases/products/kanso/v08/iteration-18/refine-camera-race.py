from pathlib import Path
import difflib
root=Path('/home/nvidia/ping/productive-ui')
repo=Path('/home/nvidia/ping/kanso')
e=root/'evidence/v08/kanso-iteration-18'
files=['src/App.tsx','src/components/CanvasEditor.tsx','src/components/active-workspace.css','src/workspace-modern.css']
patch=''
for f in files:
 before=(root/'docs/cases/products/kanso/v08/iteration-18/source-before'/f).read_text()
 after=(repo/f).read_text()
 patch+=''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+f,tofile='b/'+f))
(e/'candidate2.patch').write_text(patch)
p=repo/'src/components/CanvasEditor.tsx'
s=p.read_text()
s=s.replace('  const restoredViewport = useRef(false);\n','')
s=s.replace('        restoredViewport.current = Boolean(saved);\n','')
s=s.replace('  const manualViewport = useRef(false);','  const cameraViewportSize = useRef<{ width: number; height: number } | null>(null);\n  const manualViewport = useRef(false);',1)
s=s.replace('        manualViewport.current = manual;','        cameraViewportSize.current = restoredViewportSize.current;\n        manualViewport.current = manual;',1)
s=s.replace('    drawing.updateScene({ appState: {\n      zoom: { value: zoom },\n      scrollX: width', '    cameraViewportSize.current = { width, height };\n    drawing.updateScene({ appState: {\n      zoom: { value: zoom },\n      scrollX: width',1)
s=s.replace('    readViewportSize.current = { width: host.clientWidth, height: host.clientHeight };','    readViewportSize.current = { width: host.clientWidth, height: host.clientHeight };\n    cameraViewportSize.current = readViewportSize.current;',1)
s=s.replace('      drawing.updateScene({ appState: { scrollX, scrollY }, captureUpdate: CaptureUpdateAction.NEVER });','      cameraViewportSize.current = { width: nextWidth, height: nextHeight };\n      drawing.updateScene({ appState: { scrollX, scrollY }, captureUpdate: CaptureUpdateAction.NEVER });',1)
s=s.replace('        preserveCenter(saved.width, saved.height, width, height, initial.current.appState);\n      }','        preserveCenter(saved.width, saved.height, width, height, initial.current.appState);\n      } else {\n        cameraViewportSize.current = { width, height };\n      }',1)
s=s.replace('      viewportWidth: stage.current?.clientWidth || state.width, viewportHeight: stage.current?.clientHeight || state.height,','      // Save the dimensions belonging to this camera. A pagehide between\n      // resize and its animation frame must retain the previous world center.\n      viewportWidth: cameraViewportSize.current?.width || state.width, viewportHeight: cameraViewportSize.current?.height || state.height,',1)
p.write_text(s)
print('Kanso camera dimensions now track the applied camera, including resize/reload.')
