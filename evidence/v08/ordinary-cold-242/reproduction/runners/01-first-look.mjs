import {apps,withApp,capture} from './harness.mjs';
for(const key of Object.keys(apps)){
 await withApp(key,async page=>{await capture(page,key,'01-first-look');});
}
