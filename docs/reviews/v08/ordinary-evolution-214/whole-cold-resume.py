def owned_descendants(pid):
 result=[]
 try:children=[int(x)for x in Path('/proc/'+str(pid)+'/task/'+str(pid)+'/children').read_text().split()]
 except (FileNotFoundError,ProcessLookupError):return result
 for child in children:result.append(child);result.extend(owned_descendants(child))
 return result
def process_args(pid):
 try:return Path('/proc/'+str(pid)+'/cmdline').read_bytes().split(b'\0')
 except FileNotFoundError:return []
old_chrome=[pid for pid in owned_descendants(os.getpid())if process_args(pid)and process_args(pid)[0].decode()==CHROME]
event('whole-chrome-before-close',ownedChromePids=old_chrome,profiles=list(contexts))
for name,ctx in list(contexts.items()):
 try:ctx.close();event('browser-close-for-cold',profile=name)
 except Exception as error:event('browser-already-closed',profile=name,error=str(error))
for name in list(servers):stop_server(name)
time.sleep(.25)
remaining=[]
for pid in old_chrome:
 try:
  state=Path('/proc/'+str(pid)+'/stat').read_text().rsplit(') ',1)[1].split()[0]
  if state!='Z':remaining.append(pid)
 except FileNotFoundError:pass
port_results={}
for port in [24570,24571,24572,24573]:
 with socket.socket()as sock:port_results[str(port)]=sock.connect_ex(('127.0.0.1',port))!=0
event('cold-shutdown-observed',allOwnedChromeExited=not remaining,remaining=remaining,portsRefused=port_results)
assert not remaining and all(port_results.values())
exec('ctx_cold=browser'+(DOC/'whole-cold-proof.py').read_text().split('ctx_cold=browser',1)[1])
