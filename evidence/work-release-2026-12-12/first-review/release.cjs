const {launch}=require('./observe.cjs');
launch(async({fresh,out,snap,log})=>{
 for(const w of [1440,390,320]){
   const p=await fresh('install',w);
   const act=async locator=>{if(w===1440)await locator.press('Enter');else await locator.tap()};
   await act(p.getByRole('link',{name:'Release queue',exact:true}));await p.waitForURL('**/apps/release-queue/');
   const owner=p.getByRole('combobox',{name:'Assign REL-107 to'}).first();
   log(w,'original',await owner.inputValue());await owner.selectOption({label:'Mina'});await p.reload();log(w,'after reload',await owner.inputValue());
   const rel=p.getByRole('button',{name:/Billing worker retry, REL-107/});await act(rel);await snap(p,'release-owner-'+w);log('archive buttons',await p.locator('button:visible').allTextContents().then(a=>a.filter(t=>/Archive/.test(t))));
   await act(p.getByRole('button',{name:/^Archive( release)?$/i}));await snap(p,'release-archive-'+w);log(w,'archived',await rel.count());
   await act(p.getByRole('button',{name:/^Undo/i}));await snap(p,'release-undo-'+w);await p.reload();log(w,'restored',await owner.inputValue());await p.context().close();
 }
});

