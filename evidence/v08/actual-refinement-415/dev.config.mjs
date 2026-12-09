import base from "/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-415/candidate/source/vite.config.ts";
export default {...base,server:{host:'127.0.0.1',port:28100,strictPort:true,proxy:Object.fromEntries(['/api','/mcp','/attachments','/sync'].map(p=>[p,{target:'http://127.0.0.1:28102',ws:true}]))}};
