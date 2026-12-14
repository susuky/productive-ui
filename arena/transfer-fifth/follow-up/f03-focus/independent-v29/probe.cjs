const {main,save}=require('./harness.cjs')
main(async(work,b,sizes)=>{for(let s of sizes)await work('look',s,async({page,open,act,mark,inspect,prefix})=>{await open();await mark('open',{},true);await act('#boxIris');await mark('box',{},true);save(prefix+'-box.json',await inspect());await act('#palette-toggle');await mark('palette',{},true);save(prefix+'-pal.json',await inspect())})})
