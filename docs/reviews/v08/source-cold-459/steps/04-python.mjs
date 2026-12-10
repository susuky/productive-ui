export default async s=>{
 const dir=s.path.join(s.artifacts,'python');
 const create=await s.runChild('python-venv',['python3','-m','venv',dir]);
 if(create.code!==0)return{create};
 const python=s.path.join(dir,'bin/python');
 const install=await s.runChild('python-playwright-install',[python,'-m','pip','install','playwright==1.65.2']);
 s.diagramPython=python;
 const probe=await s.runChild('python-playwright-probe',[python,'-c',"import importlib.metadata,json; from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(json.dumps({'playwright':importlib.metadata.version('playwright'),'chromium':p.chromium.executable_path})); p.stop()"]);
 await s.record('python-dependency.json',{python,create,install,probe});
 return{python,create,install,probe};
};