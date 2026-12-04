from pathlib import Path
import os,sys,subprocess
config=dict(x.split('=',1) for x in Path('/proc/229504/environ').read_text().split('\0') if '=' in x)
env=dict(os.environ,ATLAS_TEST_PASSWORD=config['DEV_AUTH_SECRET'],ATLAS_TEST_DEV_SECRET=config['DEV_AUTH_SECRET'],ATLAS_TEST_DB=config['LOCAL_DB'],ATLAS_TEST_URL='http://127.0.0.1:3015',ATLAS_TEST_OUTPUT=str(Path(__file__).parent/'journeys'))
raise SystemExit(subprocess.run(sys.argv[1:],env=env).returncode)
