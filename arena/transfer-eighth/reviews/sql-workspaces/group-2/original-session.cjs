await init();stage="starter";try{
 initial=await open(mob?'site/#fixtures/workshop.sqlite':'site/index.html');
 const file=L("button:visible,label:visible").filter({hasText:/open file/i}).first();log("open-file visible",await file.isVisible());if(!mob)await choose(file,path.resolve("../../fixtures/workshop.sqlite"));await sleep(450);await state("initial",true);await runSQL(verifySQL);await state("original-query");await reopen();await runSQL(verifySQL);await state("after-reopen",true);flush("observed");
}catch(e){await shotFailure(e)}finally{if(c)await c.close()}
