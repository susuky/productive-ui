import {join,resolve} from 'node:path';

// Only the two frozen fixture files and the evaluator's declared rally sequences are inputs.
// Operate each submitted page through its rendered controls and its downloaded match files.
export async function courtScore(fixture,h){
  const {assert,readJSON,unknown,settle,reopen,sequence,controls,exists,one,named,
    requireNames,words,nearest,act,press,optional,download,same}=h;
  const original=await readJSON(join(fixture,'match.json'));
  const {sequences:s}=await readJSON(resolve(fixture,'../../../evidence/fourth-fixture-controls/court-score/EXPECTATIONS.json'));
  const corrected='Maya Cheng';
  const names={A:/\bMaya\b/i,B:/\bL[ée]o\b/i};
  const point=/^(?!.*\b(?:undo|remove|subtract|edit|change|rename|correct|minus|delete|download|export|history|import|open|save)\b)(?=.*(?:\b(?:point|award|score|add|plus|increment|rally)\b|\+\s*1?))/i;
  const undo=ui=>press(ui,/\bundo\b|(?:remove|reverse|take back) (?:the )?last (?:point|rally)/i);
  const send=/\b(?:download|export)\b|\bsave\b.*\b(?:json|file)\b/i;
  const receive=/\b(?:open|load|import|upload)\b(?!.*\b(?:menu|settings|options|tools)\b)/i;
  const more=/\b(?:more|menu|files?|options|settings|share|tools|transfer|actions)\b/i;

  async function pointButton(ui,id,finished=false){
    const buttons=ui.p.getByRole('button',{name:point}).filter({visible:true});
    const direct=buttons.and(ui.p.getByRole('button',{name:names[id]}));
    if(await direct.count()===1)return direct.first();
    const local=await nearest(buttons,names[id]);
    if(local)return local;
    const byName=ui.p.getByRole('button',{name:new RegExp('^(?!.*(?:edit|undo|rename|change|correct)).*'+names[id].source,'i')}).filter({visible:true});
    if(finished&&!await exists(byName)){
      if(await buttons.count() && await buttons.evaluateAll(bs=>bs.some(b=>!b.matches(':disabled,[aria-disabled=true]'))))
        unknown('Inspect remaining scoring actions after match');
      return null;
    }
    return one(byName,'Award a point to '+id);
  }
  async function play(ui,ids){
    const player={};
    for(const id of ids){
      player[id]??=await pointButton(ui,id);
      await act(ui,player[id]);
    }
  }

  // Read displayed digits within each named player's area. Match text and named
  // serve/winner markers to the smallest group containing only one player.
  async function board(ui){
    const display=await ui.p.locator('body').evaluate((body,pointPattern)=>{
      const tidy=s=>s.replace(/\s+/g,' ').trim();
      const who=text=>{
        const a=/\bMaya\b/i.test(text),b=/\bL[ée]o\b/i.test(text);
        return a===b?null:a?'A':'B';
      };
      const label=el=>[el.getAttribute('aria-label'),el.title,el.innerText,el.matches('input[type=text],input:not([type])')?el.value:null].filter(Boolean).join(' ');
      const ids=['A','B'],points={A:[],B:[]},games={},serve=new Set(),winner=new Set(),rows=[];
      const marker=/\b(?:serve|server|serving|serves|service)\b/i;
      const win=/\b(?:wins|winner|won the match|match won)\b/i;
      const normalize=el=>tidy(el.innerText||'');
      for(const el of body.querySelectorAll('*')){
        if(!el.getClientRects().length||getComputedStyle(el).visibility!=='visible')continue;
        const own=tidy([...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' '));
        const words=[own,el.getAttribute('aria-label'),el.title,el.getAttribute('alt')].filter(Boolean).join(' ');
        const digit=/^\d{1,2}$/.test(own);
        if(!digit&&!marker.test(words)&&!win.test(words)&&!/\bgames?\b/i.test(words))continue;
        const text=normalize(el);
        let player=null;
        for(let group=el;group&&group!==body;group=group.parentElement){
          const scope=label(group);
          if(/\bMaya\b/i.test(scope)&&/\bL[ée]o\b/i.test(scope))break;
          player=who(scope);
          if(player)break;
        }
        if(player&&marker.test(words)&&!/\b(?:receiving|receiver|first serve|initial server)\b/i.test(words))serve.add(player);
        if(player&&win.test(words))winner.add(player);
        if(digit){
          const rect=el.getBoundingClientRect();
          const n=Number(own);
          rows.push({n,x:rect.left,y:rect.top+rect.height/2});
          if(player)points[player].push({n,size:parseFloat(getComputedStyle(el).fontSize)});
        }
        if(player){
          for(const group of [el.getAttribute('aria-label')||'',text,normalize(el.parentElement)]){
            const won=group.match(/\b([012])\s*games?\b/i)||group.match(/\bgames(?: won)?\s*[:·]?\s*([012])\b/i);
            if(won){games[player]=Number(won[1]);break;}
          }
        }
      }
      const pointValues={};
      const pointAction=new RegExp(pointPattern[0],pointPattern[1]);
      for(const button of body.querySelectorAll('button,[role=button]')){
        if(!button.getClientRects().length||!pointAction.test(label(button)))continue;
        let player=null;
        for(let group=button;group&&group!==body;group=group.parentElement){
          const scope=label(group);
          if(/\bMaya\b/i.test(scope)&&/\bL[ée]o\b/i.test(scope))break;
          player=who(scope);if(player)break;
        }
        if(!player)continue;
        const digits=[button,...button.querySelectorAll('*')].filter(el=>el.getClientRects().length)
          .map(el=>tidy([...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ')))
          .filter(value=>/^\d{1,2}$/.test(value)).map(Number);
        const values=[...new Set(digits)];
        if(values.length===1)pointValues[player]=values[0];
      }
      const score=ids.map(id=>{
        if(pointValues[id]!==undefined)return pointValues[id];
        const set=points[id].sort((a,b)=>b.size-a.size);
        if(!set.length||set.some(x=>x.size===set[0].size&&x.n!==set[0].n))return null;
        return set[0].n;
      });
      const text=normalize(body);
      const tally=text.match(/\b(?:games(?: won)?|match score)\s*[:·]?\s*([012])\s*[-–—:·/]\s*([012])\b/i);
      const totals=tally?tally.slice(1).map(Number):ids.map(id=>games[id]??null);
      const lines=rows.flatMap(a=>rows.filter(b=>b.x>a.x&&Math.abs(b.y-a.y)<5).map(b=>a.n+'-'+b.n));
      return {text,score,totals,serve:[...serve],winner:[...winner],lines};
    },[point.source,point.flags]);
    const {lines,...record}=display;
    (ui.obs.scoreboard??=[]).push({view:ui.view,mode:ui.mode,...record,text:record.text.slice(0,620)});
    return display;
  }
  function history(d,results){
    for(const pair of results){
      const [a,b]=pair.split('-');
      const re=new RegExp('\\b0?'+a+'(?:\\s*[-–—:·/]\\s*|\\s+)0?'+b+'\\b');
      if(!d.lines.includes(pair)&&!re.test(d.text))unknown('Locate completed game '+pair);
    }
  }
  function tally(d,games){
    if(d.totals.includes(null))unknown('Read games won for both players');
    assert.deepEqual(d.totals,games,'Games won in player order');
  }
  async function live(ui,game,a,b,server,renamed=false){
    const d=await board(ui);
    // Adjacent spans can merge the last name and serve label in body.innerText.
    for(const name of [renamed?/\bMaya Cheng\b/i:/\bMaya Chen\b/i,/\bLéo Martins\b/i]){
      if(!await exists(words(ui.p,name)))await requireNames(ui,name);
    }
    if(!new RegExp('\\b(?:game|g)\\s*#?\\s*0?'+game+'\\b','i').test(d.text))
      unknown('Identify current game '+game);
    if(d.score.includes(null))unknown('Identify both displayed point scores in player order');
    assert.deepEqual(d.score,[a,b],'Displayed points in player order');
    if(d.serve.length!==1)unknown('Identify one next server');
    assert.equal(d.serve[0],server,'Next server');
    tally(d,[[0,0],[0,1],[1,1]][game-1]);
    history(d,['11-13','11-9'].slice(0,game-1));
  }

  async function fileControl(ui,re){
    if(!await exists(controls(ui.p,re)))await optional(ui,more);
    return named(ui.p,re);
  }
  async function verify(ui,ids,tag,renamed=true){
    const file=await download(ui,await fileControl(ui,send),tag);
    const expected=structuredClone(original);
    if(renamed)expected.players[0].name=corrected;
    expected.points=[...ids];
    same(file,expected);
  }
  async function rename(ui){
    const p=ui.p;
    const fields=p.getByRole('textbox').filter({visible:true});
    if(!await exists(fields)){
      const edit=/\b(?:edit|rename|correct|change)\b.*(?:player|name|Maya|Léo)|(?:player|name).*\bedit\b/i;
      if(!await exists(controls(p,edit)))await optional(ui,more);
      const edits=controls(p,edit);
      await act(ui,await nearest(edits,names.A)||await one(edits,'Edit player names'));
    }
    const current=[];
    for(const field of await fields.all())if(await field.inputValue()===original.players[0].name)current.push(field);
    if(current.length!==1)unknown('Find the editable Maya Chen field');
    await act(ui,current[0],corrected);
    if(!await optional(ui,/^(?:save|apply|update|done|confirm)(?:\s+(?:player|name|names|players|changes))*$/i)){
      await p.keyboard.press('Enter');
      await settle(p);
    }
    if(!await exists(words(ui.p,/\bMaya Cheng\b/i)))await requireNames(ui,/\bMaya Cheng\b/i);
  }
  async function receiveMatch(ui){
    const opener=await fileControl(ui,receive);
    const [chooser]=await Promise.all([ui.p.waitForEvent('filechooser'),act(ui,opener)]);
    await chooser.setFiles(join(ui.out,'downloads',ui.id+'-handoff.json'));
    await settle(ui.p);
    const dialog=ui.p.getByRole('dialog').filter({visible:true});
    if(await exists(dialog))await optional(ui,/^(?:open|import|load|replace|confirm|continue|use)\b/i,dialog);
    if(!await exists(words(ui.p,/\bMaya Cheng\b/i)))await requireNames(ui,/\bMaya Cheng\b/i);
    await reopen(ui);
    await live(ui,2,4,2,'B',true);
  }
  async function finish(ui,id){
    const d=await board(ui);
    const decider=id==='A';
    if(d.winner.length!==1)unknown('Identify the match winner');
    assert.equal(d.winner[0],id,'Winner');
    tally(d,decider?[2,1]:[0,2]);
    history(d,decider?['11-13','11-9','11-0']:['11-13','4-11']);
    for(const player of ['A','B']){
      const button=await pointButton(ui,player,true);
      if(button&&await button.isEnabled())await act(ui,button);
      else ui.obs.actions.push({finished:true,award:player,available:false});
    }
    await verify(ui,decider?s.final:s.straight,decider?'closed':'straight');
  }

  return {
    async active(ui){
      await play(ui,s.handoff);
      await live(ui,2,4,2,'B');
    },
    async narrow(ui){
      await play(ui,'A');
      await live(ui,2,5,2,'B');
      await undo(ui);
      await live(ui,2,4,2,'B');
      await verify(ui,s.handoff,ui.view+'-active',false);
    },
    async keyboard(ui){
      await play(ui,'ABAB');
      await live(ui,1,2,2,'B');
      await undo(ui);
      await live(ui,1,2,1,'A');
      await rename(ui);
      await live(ui,1,2,1,'A',true);
      await verify(ui,'ABA','keyboard');
    },
    async task(ui,check,session){
      const handedOff=await sequence(ui,check,{
        initial:async()=>{
          await requireNames(ui,/\b(?:table|tbl)\s*#?\s*0?3\b/i);
          await live(ui,1,0,0,'B');
        },
        service:async()=>{
          for(const [point,a,b,server] of [['A',1,0,'B'],['B',1,1,'A'],['A',2,1,'A'],['B',2,2,'B']]){
            await play(ui,point);
            await live(ui,1,a,b,server);
          }
        },
        deuce:async()=>{
          await play(ui,s.game1.slice(4,19));
          await live(ui,1,10,9,'A');
          for(const [point,a,b,server] of [['B',10,10,'B'],['A',11,10,'A'],['B',11,11,'B'],['B',11,12,'A']]){
            await play(ui,point);
            await live(ui,1,a,b,server);
          }
        },
        game:async()=>{
          await play(ui,'B');
          await live(ui,2,0,0,'A');
        },
        undo:async()=>{
          await rename(ui);
          await live(ui,2,0,0,'A',true);
          await reopen(ui);
          await live(ui,2,0,0,'A',true);
          await undo(ui);
          await live(ui,1,11,12,'A',true);
        },
        download:async()=>{
          await play(ui,'B'+s.liveGame2);
          await live(ui,2,4,2,'B',true);
          await verify(ui,s.handoff,'handoff');
        }
      });
      if(!handedOff)return;
      await session('desktop',other=>sequence(other,check,{
        open:async()=>{
          await receiveMatch(other);
          await undo(other);
          await live(other,2,4,1,'A',true);
          await verify(other,s.afterOpenUndo,'import-undo');
        },
        decider:async()=>{
          await play(other,s.nextPoints.slice(0,-1));
          await live(other,2,10,9,'B',true);
          await play(other,'A');
          await live(other,3,0,0,'B',true);
        },
        finish:async()=>{
          await play(other,s.game3);
          await finish(other,'A');
          await reopen(other);
          await undo(other);
          await live(other,3,10,0,'A',true);
          await play(other,'A');
          await verify(other,s.final,'final');
        }
      }),{stage:'continued'});
      await check('straight',()=>session('desktop',async other=>{
        await receiveMatch(other);
        await play(other,s.straight.slice(s.handoff.length));
        await finish(other,'B');
      },{stage:'straight'}));
    }
  };
}
