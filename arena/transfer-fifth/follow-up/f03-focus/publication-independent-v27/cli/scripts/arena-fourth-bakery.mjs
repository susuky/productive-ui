import {join} from 'node:path';

export async function bakeryPickup(fixture,h){
  const {assert,readJSON,clean,unknown,settle,ready,reopen,sequence,controls,exists,one,named,
    words,label,requireNames,nearest,act,press,optional,select,download,same,token}=h;
  const start=await readJSON(join(fixture,'orders.json'));
  const first='CR-103', bun=/\b(?:cardamom buns?|buns?)\b/i;
  const pickup=/pick.?up|collect|hand.?out|give|take|\bnow\b|quantity|qty/i;
  const correction=/ordered|order (?:quantity|qty)|adjust|correct|edit/i;
  const exportAction=/\b(?:download|export)\b|save.*(?:file|json)/i;
  const importAction=/\b(?:import|open (?:a |an )?(?:orders|file|batch|backup|json)|load (?:orders|file|batch|backup|json))\b/i;

  // Derive each expected order from the original, including untouched lines and customer notes.
  function whole(previous,id){
    const data=structuredClone(previous);
    for(const line of data.orders.find(o=>o.id===id).lines)line.collected=line.ordered;
    return data;
  }
  function buns(previous,collected,ordered=4){
    const data=structuredClone(previous);
    const line=data.orders.find(o=>o.id===first).lines.find(l=>l.sku==='BUN');
    Object.assign(line,{ordered,collected});
    return data;
  }
  const upgraded=whole(start,'CR-102'),partial=buns(upgraded,2),corrected=buns(partial,2,5);
  const final=whole(corrected,'CR-106');
  const totals=data=>data.products.map(({sku})=>data.orders.flatMap(o=>o.lines)
    .filter(l=>l.sku===sku).reduce((n,l)=>n+l.ordered-l.collected,0));

  // Read one visible count per product in the shared day summary. An ambiguous breakdown
  // or a product row inside one customer's order is not evidence of a day total.
  async function prep(ui,data,step){
    const groups=await ui.p.locator('body').evaluate(body=>{
      const products=[/\brye\b/i,/\b(?:buns?|cardamom)\b/i,/\b(?:tarts?|apricot)\b/i];
      const text=el=>(el.getAttribute('aria-label')||el.innerText||'').replace(/\s+/g,' ').trim();
      const candidates=[];
      for(const group of body.querySelectorAll('section,aside,div,header,ul,ol,dl,table,[role="group"]')){
        if(!group.getClientRects().length)continue;
        const description=(group.innerText||'').replace(/\s+/g,' ').trim();
        if(!description||/\bCR-\d+/i.test(description)||!products.every(re=>re.test(description)))continue;
        const parts=[...group.querySelectorAll('*')].filter(e=>e.getClientRects().length).map(text);
        const readings=products.map(re=>[...new Set(parts.filter(s=>re.test(s)&&
          products.filter(p=>p.test(s)).length===1&&s.match(/\d+/g)?.length===1)
          .map(s=>Number(s.match(/\d+/)[0])))]);
        if(readings.every(a=>a.length===1))candidates.push({description,values:readings.flat()});
      }
      return candidates.sort((a,b)=>a.description.length-b.description.length);
    });
    if(!groups.length||groups.some(g=>g.values.some((v,i)=>v!==groups[0].values[i])))
      unknown('Read the three outstanding product counts in '+step);
    const {description,values}=groups[0];
    ui.obs.actions.push({view:ui.view,check:step,day:description.slice(0,320),counts:values});
    assert.deepEqual(values,totals(data),step+' outstanding rye loaves, buns and tarts');
  }
  async function fileButton(ui,re){
    if(!await exists(controls(ui.p,re)))await optional(ui,/^(?:back to orders|close order|return to orders)$/i);
    if(!await exists(controls(ui.p,re)))await optional(ui,/^(?:more|files?|menu|transfer|data|backup)\b/i);
    if(re===importAction&&!await exists(controls(ui.p,re))){
      return one(ui.p.locator('label:visible').filter({hasText:re}),'Import from a labeled file input');
    }
    return named(ui.p,re);
  }
  async function verify(ui,data,step){
    const file=await download(ui,await fileButton(ui,exportAction),step);
    same(file,data);
  }
  async function verifyDay(ui,data,step){
    await verify(ui,data,step);
    await prep(ui,data,step);
  }
  async function search(ui,value){
    const p=ui.p;
    const box=p.getByRole('searchbox').or(p.getByRole('textbox',{name:/search|find|customer or order/i}))
      .or(p.getByPlaceholder(/search|find|customer or order/i)).filter({visible:true});
    await act(ui,await one(box,'Search by customer or order number'),value);
  }
  async function filter(ui,which){
    const re={all:/^all(?:\b|$)/i,collected:/^(?:collected|complete|picked up)\b/i,
      outstanding:/^(?:outstanding|open|remaining|pending|uncollected)\b/i}[which];
    const box=ui.p.locator('select:visible').filter({has:ui.p.locator('option',{hasText:re})});
    if(await box.count()===1)return select(ui,box,re);
    const groups=ui.p.getByRole('group',{name:/filter.*status|status.*filter/i}).filter({visible:true});
    const scope=await groups.count()===1?groups:ui.p;
    const choices=controls(scope,re).and(controls(scope,/^(?!.*\b(?:file|import|export|download|json)\b).+/i));
    await act(ui,await one(choices,'Select '+which+' orders'));
  }
  async function results(ui,expected){
    const orders=ui.p.locator('#orders');
    if(await orders.count()!==1)unknown('Identify the filtered order list');
    const shown=clean(await orders.innerText());
    const ids=[...new Set(shown.match(/\bCR-10[1-6]\b/g)||[])].sort();
    ui.obs.actions.push({check:'Visible order numbers',ids});
    if(!expected.length){
      const empty=clean(await ui.p.locator('body').innerText());
      if(!/no (?:matching |more |collected )?(?:orders|results|matches)|nothing|0 (?:orders|results|matches)/i.test(empty))
        unknown('Inspect the empty order search result');
    }else if(!ids.length)unknown('Identify order numbers in the filtered list');
    assert.deepEqual(ids,expected,'Filtered orders');
  }

  // Locate the actionable line by the order number and product, never by customer name alone.
  async function orderAction(ui,id,re){
    const targets=controls(ui.p,re);
    const candidate=await nearest(targets,token(id));
    if(!candidate)return null;
    // Stop before a broad list wrapper can make another order's lone action look applicable.
    const owner=await candidate.evaluate(el=>{
      for(let node=el;node;node=node.parentElement){
        const text=[node.getAttribute('aria-label'),node.title,node.innerText].join(' ');
        const ids=[...new Set(text.match(/\bCR-10[1-6]\b/g)||[])];
        if(ids.length)return ids.length===1?ids[0]:null;
      }
    });
    return owner===id?candidate:null;
  }
  async function openOrder(ui,id){
    const row=await orderAction(ui,id,/^(?:view|show|open|manage|details)\b/i);
    if(row)return act(ui,row);
    const action=controls(ui.p,new RegExp('^(?!.*(?:undo|collect all|mark |complete |^collect |increase|decrease|edit |correct )).*\\b'+id+'\\b','i'));
    if(await action.count()===1)await act(ui,action);
    else unknown('Open order '+id+' by its visible identity');
  }
  async function bunLine(loc){
    const candidate=await nearest(loc,bun,token(first));
    if(!candidate)return null;
    const match=await candidate.evaluate(el=>{
      let foundBuns=false;
      for(let node=el;node&&node!==document.body;node=node.parentElement){
        const text=[node.getAttribute('aria-label'),node.title,node.innerText].join(' ');
        if(/\bCR-10[12456]\b/.test(text))return false;
        if(!foundBuns&&/\b(?:rye|apricot|tarts?)\b/i.test(text))return false;
        if(/\b(?:cardamom|buns?)\b/i.test(text))foundBuns=true;
        if(foundBuns&&/\bCR-103\b/.test(text))return true;
      }
      return false;
    });
    return match?candidate:null;
  }
  async function lineControl(ui,kind){
    const change=kind==='ordered', pattern=change?correction:pickup;
    const loc=['spinbutton','textbox','combobox'].map(role=>ui.p.getByRole(role,{name:pattern}))
      .reduce((a,b)=>a.or(b)).filter({visible:true});
    const field=await bunLine(loc);
    if(field&&(change||!correction.test(await label(field))))return {field};
    const more=await bunLine(controls(ui.p,change?
      /(?:increase|add|more).*ordered|ordered.*(?:increase|more)/i:
      /^(?!.*ordered)(?:\+|add one|increase|(?:increase|add).*(?:buns?|pickup))/i));
    if(more)return {more};
    return null;
  }
  async function editor(ui,kind){
    let input=await lineControl(ui,kind);
    if(input)return input;
    const edit=kind==='ordered'?/^(?:edit|adjust|correct|change)\b/i:
      /^(?:partial|split|record (?:a )?pickup|pick up(?: items)?|collect some|add pickup)\b/i;
    let button=await bunLine(controls(ui.p,edit))||await orderAction(ui,first,edit);
    if(!button){
      await openOrder(ui,first);
      input=await lineControl(ui,kind);
      if(input)return input;
      button=await bunLine(controls(ui.p,edit))||await orderAction(ui,first,edit);
    }
    if(button)await act(ui,button);
    input=await lineControl(ui,kind);
    if(!input)unknown('Locate the '+kind+' control for '+first+' cardamom buns');
    return input;
  }
  async function submit(ui,kind,field){
    // An inline quantity field may have its own native form. Submit that form's
    // unique visible action before looking for a dialog-wide confirmation.
    if(field&&await field.count()===1){
      const form=field.locator('xpath=ancestor::form[1]');
      if(await form.count()===1){
        const submit=form.locator('button[type=submit],button:not([type]),input[type=submit]').filter({visible:true});
        if(await submit.count()===1){
          if(!await submit.isEnabled())return false;
          await act(ui,submit);
          return true;
        }
      }
    }
    const re=kind==='ordered'?/^(?:save|confirm|apply|update|done)\b/i:
      /^(?:record|save|confirm|apply|submit|collect \d|pick up \d|done)\b/i;
    const dialogs=ui.p.getByRole('dialog').filter({visible:true});
    const scope=await dialogs.count()===1?dialogs:ui.p;
    const confirm=scope===ui.p?re:kind==='ordered'?re:/^(?:record|save|confirm|apply|submit|collect|pick up|done)\b/i;
    const buttons=controls(scope,confirm).and(controls(scope,/^(?!.*\b(?:file|json|download|export|backup)\b).+/i));
    if(!await exists(buttons))return false;
    const save=await nearest(buttons,bun,token(first))||await one(buttons,'Confirm '+kind);
    if(!await save.isEnabled())return false;
    await act(ui,save);
    return true;
  }
  async function change(ui,kind,quantity,refuse=false){
    const {field,more}=await editor(ui,kind);
    let reason='',submitted=false;
    if(field){
      if(await field.evaluate(el=>el.tagName==='SELECT')){
        const option=new RegExp('^'+quantity+'(?:\\b|$)');
        const choices=await field.locator('option').allTextContents();
        if(refuse&&!choices.some(s=>option.test(s)))reason='Available choices: '+choices.join(', ');
        else await select(ui,field,option);
      }else{
        await act(ui,field,quantity);
        if(refuse){
          const native=await field.evaluate(el=>el.validationMessage||'');
          submitted=await submit(ui,kind,field);
          if(native)reason=native;
        }
      }
    }else{
      if(refuse)unknown('Inspect the '+kind+' stepper limit without making separate valid pickups');
      const clicks=kind==='ordered'?quantity-4:quantity;
      for(let i=0;i<clicks;i++){
        if(!await more.isEnabled()){reason=await label(more);break}
        await act(ui,more);
      }
    }
    if(!reason&&!submitted)submitted=await submit(ui,kind,field);
    if(!submitted&&field&&await field.count()===1&&await field.evaluate(el=>el===document.activeElement)){
      await ui.p.keyboard.press('Tab');
      await settle(ui.p);
    }
    if(refuse){
      const warning=words(ui.p,/at least|no more than|cannot|can’t|can't|only \d+ (?:left|remain)|already (?:collected|picked)|must be|exceed|too many/i);
      if(!reason&&await exists(warning))reason=clean((await warning.allInnerTexts()).join(' '));
      if(!reason){
        if(submitted)await verify(ui,partial,'inspect-'+kind);
        unknown('Inspect the blocked '+kind+' quantity '+quantity);
      }
      ui.obs.actions.push({check:'Refused '+kind,quantity,reason:reason.slice(0,250)});
      if(!await optional(ui,/^cancel(?: edit| pickup| change)?$/i))await reopen(ui);
    }else if(reason)unknown('Unexpected '+kind+' constraint: '+reason);
  }

  async function complete(ui,id){
    let button=await orderAction(ui,id,/^(?:collect|complete|mark .*collected|pick up all|finish order)\b/i);
    if(!button){
      await openOrder(ui,id);
      button=await orderAction(ui,id,/^(?:collect all|complete|mark .*collected|pick up all|finish order)\b/i);
    }
    if(!button)unknown('Find whole-order pickup for '+id);
    await act(ui,button);
    const dialog=ui.p.getByRole('dialog').filter({visible:true});
    if(await exists(dialog))await press(ui,/^(?:confirm|collect|complete|mark .*collected|yes)\b/i,dialog);
  }
  async function transfer(ui){
    const load=await fileButton(ui,importAction);
    const [chooser]=await Promise.all([ui.p.waitForEvent('filechooser'),act(ui,load)]);
    await chooser.setFiles(join(ui.out,'downloads',ui.id+'-orders.json'));
    await settle(ui.p);
    const dialog=ui.p.getByRole('dialog').filter({visible:true});
    if(await exists(dialog))await press(ui,/^(?:import|replace|open|load|confirm|yes)\b/i,dialog);
    await reopen(ui);
    await verifyDay(ui,final,'opened');
    await change(ui,'pickup',3);
    await verifyDay(ui,buns(final,5,5),'continued');
  }
  async function showPartial(ui){
    const orders=['article','row','group','region'].map(role=>ui.p.getByRole(role,{name:token(first)})).reduce((a,b)=>a.or(b)).filter({visible:true});
    let line=await orders.count()===1?orders:await bunLine(words(ui.p,bun));
    if(!line)await openOrder(ui,first);
    await requireNames(ui,token(first),/Alex Chen/i,/\b0?8:15\b/,bun);
    await optional(ui,/^dismiss (?:message|notification|notice|toast)$/i);
    // Apply the same settling interval to every submission. The independently
    // observed auto-dismiss notice remains for 3100 ms and has no close action.
    await ui.p.waitForTimeout(4000);
    ui.obs.actions.push({view:ui.view,action:'Wait for transient pickup feedback',milliseconds:4000});
    const item=await orders.count()===1?orders:await bunLine(words(ui.p,bun));
    if(!item)unknown('Identify the CR-103 bun line after pickup');
    await item.scrollIntoViewIfNeeded();
    const detail=await item.evaluate(el=>{
      for(let a=el;a!==document.body;a=a.parentElement){
        const shown=[a.getAttribute('aria-label'),a.innerText].join(' ').replace(/\s+/g,' ');
        if(/\bCR-10[12456]\b/.test(shown))break;
        if(/\bCR-103\b/.test(shown)&&/\b2\b/.test(shown)&&/\b4\b/.test(shown))return shown;
      }
    });
    if(!detail)unknown('Read quantities on the active CR-103 order');
    ui.obs.actions.push({view:ui.view,check:'Active order',detail:clean(detail).slice(0,380)});
  }
  async function active(ui){
    await change(ui,'pickup',2);
    await verify(ui,buns(start,2),ui.view+'-partial');
    await showPartial(ui);
  }
  return {active,
    async narrow(ui){
      await change(ui,'ordered',5);
      await reopen(ui);
      await verifyDay(ui,buns(start,2,5),ui.view+'-corrected');
    },
    async keyboard(ui){
      await change(ui,'pickup',2);
      await change(ui,'ordered',5);
      await verify(ui,buns(start,2,5),'keyboard');
    },
    async task(ui,check,session){
      await sequence(ui,check,{
        upgrade:async()=>{
          await search(ui,'CR-102');
          await filter(ui,'outstanding');
          await press(ui,/^Collect CR-102$/i);
          await reopen(ui);
          await verify(ui,upgraded,'starter');
          await ui.p.goto(ui.url);
          await ready(ui);
          await verifyDay(ui,upgraded,'upgrade');
        },
        filters:async()=>{
          await filter(ui,'all');
          await search(ui,'Alex Chen');
          await results(ui,['CR-103','CR-105']);
          await requireNames(ui,/\b0?8:15\b/,/\b0?9:00\b/);
          await prep(ui,upgraded,'name');
          await filter(ui,'collected');
          await results(ui,[]);
          await prep(ui,upgraded,'empty');
          await filter(ui,'outstanding');
          await results(ui,['CR-103','CR-105']);
          await search(ui,first);
          await results(ui,[first]);
          await prep(ui,upgraded,'number');
          await search(ui,'');
          await filter(ui,'all');
        },
        partial:async()=>{
          await change(ui,'pickup',2);
          await verifyDay(ui,partial,'partial');
          await filter(ui,'outstanding');
          await search(ui,first);
          await results(ui,[first]);
          await search(ui,'');
          await filter(ui,'all');
        },
        limit:async()=>{
          await change(ui,'pickup',3,true);
          await verifyDay(ui,partial,'limit');
        },
        second:async()=>{
          await change(ui,'pickup',1);
          await reopen(ui);
          await verifyDay(ui,buns(partial,3),'second');
        },
        undo:async()=>{
          await press(ui,/^undo\b/i);
          await verifyDay(ui,partial,'undo');
        },
        correct:async()=>{
          await change(ui,'ordered',1,true);
          await verifyDay(ui,partial,'refused');
          await change(ui,'ordered',5);
          await verifyDay(ui,corrected,'corrected');
        },
        whole:async()=>{
          await complete(ui,'CR-106');
          await reopen(ui);
          await verifyDay(ui,final,'complete');
          await filter(ui,'collected');
          await results(ui,['CR-101','CR-102','CR-106']);
        },
        download:async()=>{
          await search(ui,'CR-106');
          await results(ui,['CR-106']);
          await verify(ui,final,'orders');
        },
        continue:()=>session('desktop',transfer,{stage:'continue'})
      });
    }
  };
}

