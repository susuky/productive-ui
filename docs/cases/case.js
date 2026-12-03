const sizes={desktop:'1440 × 900',mobile:'390 × 844','short-mobile':'390 × 480'};
const counts={desktop:[4,7],mobile:[1,3],'short-mobile':[0,1]};
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{
 const view=button.dataset.view;
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 document.querySelector('.case-shots').classList.toggle('phone',view!=='desktop');
 ['before','after'].forEach((mode,i)=>{const src='../assets/codex-fleet-'+mode+'-'+view+'.png';document.getElementById(mode+'-image').src=src;document.getElementById(mode+'-link').href=src;document.getElementById(mode+'-image').alt=mode+' monitor at '+sizes[view]+', '+counts[view][i]+' complete task rows';});
 document.getElementById('viewport-note').textContent=sizes[view]+' · 36 original sample jobs · initial scroll';
}));