import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const evidence=resolve(dirname(fileURLToPath(import.meta.url)),'../evidence/fourth-fixture-controls/trail-signs');
const decoder=join(evidence,'jsqr/jsQR.js');

// Decode pixels on a separate offline page. Candidate pages never receive the reader.
async function readCodes(ui,fn){
  const page=await ui.p.context().browser().newPage({offline:true});
  try{
    await page.addScriptTag({path:decoder});
    return await fn((bytes,type='image/png',print=false)=>page.evaluate(async({src,print})=>{
      const img=new Image();
      img.src=src;
      await img.decode();
      const canvas=document.createElement('canvas');
      const vector=src.startsWith('data:image/svg+xml');
      canvas.width=vector?612:img.naturalWidth;
      canvas.height=vector?612:img.naturalHeight;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const {width,height}=canvas;
      const pixel=(x,y)=>Array.from(ctx.getImageData(x,y,1,1).data).slice(0,3);
      const read=(x,y,w,h)=>window.jsQR(ctx.getImageData(x,y,w,h).data,w,h);
      if(!print){
        const code=read(0,0,width,height),mark=code?.location.topLeftFinderPattern;
        return {width,height,payload:code?.data??null,paper:pixel(0,0),
          ink:mark?pixel(Math.floor(mark.x),Math.floor(mark.y)):null};
      }
      // Isolate symbols in common four-up layouts. Unreadable crops require inspection.
      const found=new Set();
      for(const [cols,rows] of [[2,2],[1,4],[4,1]]){
        for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
          const w=Math.floor(width/cols),h=Math.floor(height/rows);
          const code=read(c*w,r*h,w,h)?.data??null;
          if(code!==null)found.add(code);
        }
        if(found.size===4)break;
      }
      return [...found];
    },{src:'data:'+type+';base64,'+bytes.toString('base64'),print}));
  }finally{await page.close()}
}

export async function trailSigns(fixture,h){
  const {assert,readJSON,clean,unknown,settle,ready,reopen,overflow,sequence,controls,
    one,nearest,act,optional,token}=h;
  const {stops}=await readJSON(join(fixture,'upstream/signs.json'));
  const {trial}=await readJSON(join(evidence,'outcomes.json'));
  const saved=stops.map(s=>s.id===trial.edit.id?trial.edit:s);
  const text=async p=>clean(await p.locator('body').innerText());
  const norm=s=>clean(s).toLowerCase().replace(/\s*·\s*/g,'·');
  const log=(ui,fields)=>ui.obs.actions.push({view:ui.view,mode:ui.mode,...fields});

  async function signs(ui){
    const ids=async()=>{const v=await text(ui.p);return stops.every(s=>token(s.id).test(v))};
    if(!await ids())
      await optional(ui,/^(?!.*(?:download|export|edit|save)).*(?:trail signs|four signs|all signs|sign sheet|heron marsh|walk signs|^signs$|back to signs)/i);
    if(!await ids())unknown('Locate the four stop IDs in the signs preview');
  }

  async function verify(ui,expected,stage){
    const {p}=ui;
    let previous=-1;
    const images=p.locator('canvas:visible,img:visible,svg:visible');
    const groups=await images.evaluateAll((els,ids)=>els.map(el=>{
      for(let a=el;a&&a!==document.body;a=a.parentElement){
        const label=a.innerText||'';
        const matches=ids.filter(id=>label.toUpperCase().includes(id));
        if(!matches.length)continue;
        if(matches.length>1)break;
        const box=el.getBoundingClientRect();
        return {id:matches[0],label,area:box.width*box.height};
      }
      return null;
    }),stops.map(s=>s.id));
    const values=[];
    await readCodes(ui,async decode=>{
      for(const s of expected){
        const candidates=groups.map((v,i)=>({...v,i})).filter(v=>v.id===s.id&&v.area>0)
          .sort((a,b)=>b.area-a.area);
        if(!candidates.length)unknown('Locate the rendered code beside '+s.id+' in '+stage);
        let code;
        for(const item of candidates){
          const bytes=await images.nth(item.i).screenshot({animations:'disabled'});
          const {payload}=await decode(bytes);
          if(payload===null)continue;
          if(!norm(item.label).includes(norm(s.caption)))unknown('Inspect '+s.id+' caption in '+stage+': '+clean(item.label).slice(0,130));
          assert.ok(item.i>previous,stage+' rendered sign order at '+s.id);
          previous=item.i;
          code=payload;break;
        }
        if(code===undefined)unknown('Reader could not isolate the '+s.id+' symbol in '+stage);
        assert.equal(code,s.payload,stage+' '+s.id+' scanned content');
        values.push([s.id,s.caption,code]);
      }
    });
    log(ui,{action:stage,decoded:values});
  }

  async function field(ui,key,item){
    const fields=ui.p.locator('textarea:visible:not(#text-input),input:visible:not([type]),input[type=text]:visible,input[type=url]:visible');
    const matches=await fields.evaluateAll((els,value)=>els.map((el,i)=>el.value===value?i:-1).filter(i=>i>=0),item[key]);
    if(matches.length===1)return fields.nth(matches[0]);
    const re=key==='caption'?/caption|sign name|title/i:/payload|content|encod|link|field note|scan|destination|qr text|url/i;
    const named=ui.p.getByRole('textbox',{name:re}).filter({visible:true});
    if(await named.count()===1)return named;
    return nearest(named,token(item.id));
  }
  async function begin(ui,item){
    await signs(ui);
    const edits=controls(ui.p,/edit|change|modify|correct/i);
    const edit=await nearest(edits,token(item.id))||await nearest(edits,new RegExp(item.caption,'i'));
    if(edit)await act(ui,edit);
    else if(!await field(ui,'caption',item)){
      const card=controls(ui.p,token(item.id));
      await act(ui,await one(card,'Open '+item.id));
    }
    if(!await field(ui,'caption',item))unknown('Locate the '+item.id+' caption input');
    if(ui.obs[ui.view])ui.obs[ui.view].editorOverflowPx=Math.max(
      ui.obs[ui.view].editorOverflowPx||0,await overflow(ui.p));
  }
  async function enter(ui,item,key,value){
    const loc=await field(ui,key,item);
    if(!loc)unknown('Identify '+item.id+' '+key+' input');
    await act(ui,loc,value);
  }
  async function endButton(ui,action){
    const names=action==='cancel'?/^(cancel|discard|revert|close)\b/i:/^(save|apply|update|confirm|done)\b(?!.*(?:file|html|sheet|download))/i;
    return one(controls(ui.p,names),action+' sign edit');
  }
  async function edit(ui,item,change,action){
    await begin(ui,item);
    await enter(ui,item,'caption',change.caption);
    await enter(ui,item,'payload',change.payload);
    await act(ui,await endButton(ui,action));
    if(action==='save'){
      await optional(ui,/^dismiss (?:message|notification|notice|toast)$/i);
      // Four seconds covers the independently observed 2200–2800 ms save
      // notices. Apply it equally before scanning or capturing any saved view.
      await ui.p.waitForTimeout(4000);
      log(ui,{action:'Wait for transient save feedback',milliseconds:4000});
    }
    await signs(ui);
    if(action==='save'&&!norm(await text(ui.p)).includes(norm(change.caption)))
      unknown('Locate the saved '+item.id+' caption');
  }
  async function rejectBlank(ui,key){
    const item=trial.edit;
    await begin(ui,item);
    await enter(ui,item,key,'');
    const commit=await endButton(ui,'save');
    if(await commit.isEnabled())await act(ui,commit);
    const reason=await ui.p.evaluate(()=>[...document.querySelectorAll('input:invalid,textarea:invalid')]
      .filter(el=>el.getClientRects().length).map(el=>el.validationMessage).join(' '));
    const page=await text(ui.p);
    const message=reason||page.match(/.{0,35}(?:required|cannot be|can’t be|must|blank|missing|(?:please )?enter(?: a| some)? (?:caption|text|content|link|field note)|please add|empty|needs? (?:a |some )?(?:caption|text|content|link)).{0,50}/i)?.[0];
    if(!message)unknown('Inspect feedback for empty '+key);
    log(ui,{action:'Empty '+key,reason:message});
    await act(ui,await endButton(ui,'cancel'));
    await signs(ui);
  }

  async function file(ui,loc,tag,ext){
    const [event]=await Promise.all([ui.p.waitForEvent('download',{timeout:4500}),act(ui,loc)]);
    const path='downloads/'+ui.id+'-'+tag+'.'+ext;
    const full=join(ui.out,path);
    await event.saveAs(full);
    ui.obs.downloads.push({path,filename:event.suggestedFilename()});
    return full;
  }
  async function sheet(ui,tag){
    await signs(ui);
    let buttons=controls(ui.p,/download|export|save.*(?:sheet|html)/i);
    if(await buttons.count()!==1)
      buttons=controls(ui.p,/(?:download|export|save).*(?:trail|sign|sheet|html|all)|(?:sign|sheet|html).*download/i);
    return file(ui,await one(buttons,'Download the sign sheet'),tag,'html');
  }
  async function openOffline(ui,path,fn){
    const context=await ui.p.context().browser().newContext({offline:true,viewport:{width:1440,height:900}});
    try{
      const p=await context.newPage(),url=pathToFileURL(path).href;
      p.setDefaultTimeout(3000);
      await p.route('**/*',route=>route.request().url()===url?route.continue():route.abort());
      await p.goto(url);
      await ready({p});
      await fn({...ui,p});
    }finally{await context.close()}
  }
  async function handoff(ui,tag){
    const path=await sheet(ui,tag);
    await openOffline(ui,path,recipient=>verify(recipient,saved,'Offline '+tag));
    return path;
  }
  async function printSheet(ui,path){
    await openOffline(ui,path,async({p})=>{
      const pdf=await p.pdf({format:'A4',scale:1,displayHeaderFooter:false,printBackground:true,preferCSSPageSize:true});
      const poppler=(cmd,args)=>execFileSync(cmd,args,{input:pdf,maxBuffer:24*1024*1024});
      const info=poppler('pdfinfo',['-']).toString();
      const pages=Number(info.match(/Pages:\s*(\d+)/)?.[1]);
      const size=info.match(/Page size:\s*([^\n]+)/)?.[1];
      const captions=poppler('pdftotext',['-layout','-','-']).toString();
      log(ui,{action:'Print A4',pages,size,captions:clean(captions).slice(0,650)});
      assert.equal(pages,1,'Printed page count');
      assert.match(size||'',/A4/i,'Paper size');
      for(const s of saved)
        if(!token(s.id).test(captions)||!norm(captions).includes(norm(s.caption)))
          unknown('Inspect printed caption for '+s.id);
      const image=poppler('pdftoppm',['-singlefile','-png','-r','120','-']);
      const codes=await readCodes(ui,decode=>decode(image,'image/png',true));
      log(ui,{action:'Read printed codes at 120 dpi',codes});
      if(codes.length!==4)unknown('Inspect individual print crops, '+codes.length+' decoded');
      assert.deepEqual(codes.sort(),saved.map(s=>s.payload).sort(),'Printed payloads');
    });
  }

  async function generator(ui){
    const field=ui.p.locator('#text-input');
    if(!await field.isVisible())
      await optional(ui,/^(?!.*(?:download|export|edit)).*(?:single|generator|one (?:code|qr)|custom qr|individual code)/i);
    if(!await field.isVisible())unknown('Locate the original single-code input');
    return field;
  }
  async function inspectDownload(ui,tag,ext,expert){
    const p=ui.p;
    const path=await file(ui,p.locator('#download'),tag,ext);
    const bytes=await readFile(path);
    const vector=ext==='svg';
    if(vector){
      const xml=bytes.toString();
      assert.match(xml,/<svg\b/i,'Vector file');
      assert.match(xml,/<path\b/i,'Vector graphic');
      assert.match(xml,/viewBox=["']0\s+0\s+51\s+51["']/i,'QR modules with border');
    }
    const data=await readCodes(ui,decode=>decode(bytes,vector?'image/svg+xml':'image/png'));
    log(ui,{action:'Decode '+tag,...data});
    assert.equal(data.payload,trial.single,tag+' payload');
    if(expert){
      if(!vector)assert.deepEqual([data.width,data.height],[306,306],'Bitmap scale with border');
      assert.deepEqual(data.ink,[23,51,77],'Expert foreground');
      assert.deepEqual(data.paper,[247,255,254],'Expert background');
    }
  }
  async function bitmap(ui){
    const {p}=ui,options=trial.expert;
    await act(ui,await generator(ui),trial.single);
    const live=p.locator('#qrcode-canvas');
    const data=await readCodes(ui,async decode=>decode(await live.screenshot()));
    assert.equal(data.payload,trial.single,'Live single code');
    await inspectDownload(ui,'single-default','png',false);
    if(!await p.locator('#mask-input').isVisible()){
      const options=controls(p,/advanced|settings|options|customi[sz]e/i)
        .or(p.locator('summary:visible').filter({hasText:/advanced|settings|options|customi[sz]e/i}));
      await act(ui,await one(options,'Open single-code options'));
    }
    const stats=p.locator('#statistics-output');
    if(!await stats.isVisible())unknown('Expose live generator statistics');
    const initial=clean(await stats.innerText());
    if(!/version.*\b3\b/i.test(initial))unknown('Inspect default single-code statistics: '+initial);
    await act(ui,p.locator('#errcorlvl-high'));
    const boost=p.locator('#boost-ecc-input');
    if(await boost.isChecked()!==options.boost)await act(ui,boost);
    for(const [id,value] of Object.entries({'version-min':options.versionMin,'version-max':options.versionMax,
      mask:options.mask,border:options.border,scale:options.scale,'light-color':options.light,'dark-color':options.dark})){
      const input=p.locator('#'+id+'-input');
      if(await input.getAttribute('type')==='color'){
        await input.fill(value.toLowerCase());await settle(p);log(ui,{action:id,value});
      }else await act(ui,input,value);
    }
    const expert=clean(await stats.innerText());
    log(ui,{action:'Generator statistics',initial,expert});
    if(!/version\D*6\b/i.test(expert)||!/mask\D*3\b/i.test(expert)||!/\bH\b|high/i.test(expert))
      unknown('Inspect expert statistics: '+expert);
    await inspectDownload(ui,'single-expert','png',true);
  }
  async function vector(ui,savedVerified){
    await act(ui,ui.p.locator('#output-format-vector'));
    await inspectDownload(ui,'single-vector','svg',true);
    if(!savedVerified)unknown('No verified saved T03 for comparison after the single generator');
    await signs(ui);
    await verify(ui,saved,'Signs after independent generator use');
  }
  async function active(ui){
    await edit(ui,stops.find(s=>s.id===trial.edit.id),trial.edit,'save');
    await optional(ui,/^dismiss (?:message|notification|notice|toast)$/i);
    const target=ui.p.getByText(trial.edit.caption,{exact:true}).filter({visible:true});
    if(await target.count()===1&&ui.mode!=='keyboard')await target.scrollIntoViewIfNeeded();
    await settle(ui.p);
  }
  return {active,
    async narrow(ui){
      await handoff(ui,ui.view+'-sheet');
      await generator(ui);
      ui.obs[ui.view].generatorOverflowPx=await overflow(ui.p);
      await signs(ui);
    },
    async keyboard(ui){
      await active(ui);
      await handoff(ui,'keyboard-sheet');
    },
    async task(ui,check,session){
      let path,savedVerified=false;
      await sequence(ui,check,{
        preview:async()=>{await signs(ui);await verify(ui,stops,'Initial preview')},
        cancel:async()=>{
          await edit(ui,stops.find(s=>s.id===trial.cancel.id),trial.cancel,'cancel');
          await verify(ui,stops,'Cancelled T02');
        },
        edit:async()=>{await active(ui);await verify(ui,saved,'Saved T03');savedVerified=true},
        blank:async()=>{
          await rejectBlank(ui,'payload');await rejectBlank(ui,'caption');
          await verify(ui,saved,'Retained after blank values');
        },
        reload:async()=>{await reopen(ui);await signs(ui);await verify(ui,saved,'Reopened signs')},
        handoff:async()=>{path=await handoff(ui,'all-signs')},
        print:()=>printSheet(ui,path)
      });
      await sequence(ui,check,{bitmap:()=>bitmap(ui),vector:()=>vector(ui,savedVerified)});
    }
  };
}
