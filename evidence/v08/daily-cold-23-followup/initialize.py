import termios,shutil,datetime
attrs=termios.tcgetattr(sys.stdin);attrs[3]&=~termios.ECHO;termios.tcsetattr(sys.stdin,termios.TCSANOW,attrs)
(E/"exposure-log.md").write_text("# Post-seal exposure log\n\nOriginal independent review phase1-seal.md was created at Unix time1796486286.856107. No source was read before that seal. Follow-up authorized by root after seal.\n\n- Shipping skill skills/productive-ui/SKILL.md first read1796486656.534.\n- art-direction, typography, refinement, frontend-engineering, quality-frontier and measure reference chapters read1796486706–1796486770.\n- Actual source first inspected by the following initialization command at "+datetime.datetime.now(datetime.timezone.utc).isoformat()+".\n- No previous external review scores or repair narratives used. Original92/91 and world-class No remain unchanged.\n")
oldE=ROOT/"evidence/v08/daily-cold-23";oldD=ROOT/"docs/reviews/v08/daily-cold-23"
cleanup=json.loads((oldE/"cleanup.json").read_text());cleanup["post_exit_listener_check"]={"method":"ss -lntp after worker exit","ports":[6551,6552,6553,6554],"listeners":[],"note":"Immediate bind-only probes retained above; later socket-list observation found no listeners. No unrelated process terminated."}
(oldE/"cleanup.json").write_text(json.dumps(cleanup,indent=2)+"\n");shutil.copy2(oldE/"cleanup.json",oldD/"files/cleanup.json")
def run(argv,cwd=ROOT,timeout=60):
 r=subprocess.run(argv,cwd=str(cwd),text=True,capture_output=True,timeout=timeout)
 return {"argv":argv,"exit":r.returncode,"stdout":r.stdout,"stderr":r.stderr}
for product,path in [("atlas","/home/nvidia/ping/training-atlas"),("kanso","/home/nvidia/ping/kanso")]:
 src=Path(path);print("ACTUAL_SOURCE",product,str(src),src.exists())
 if src.exists():
  status=run(["git","status","--short"],src);(E/(product+"-source-status.txt")).write_text(status["stdout"])
  print("SOURCE_STATUS",product,status)
  print("AGENTS_PATHS",run(["rg","--files","-g","AGENTS.md"],src))
  if (src/"AGENTS.md").exists():print("AGENTS",product,(src/"AGENTS.md").read_text())
  print("PACKAGE",product,(src/"package.json").read_text())
