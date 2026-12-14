require('./harness.cjs')(async visit=>{
 const p=await visit(320,'original');
 await p.act('#main_menu_0_0');await p.act('#main_menu_1_2');await p.choose(()=>p.act('#main_menu_2_0'),'input/fixtures/harbor-draft.json');
 await p.evaluate(()=>{
 let before=FileSave.build_save_canvas('PNG','All').canvas;
 let after=document.createElement('canvas');after.width=240;after.height=160;
 let cx=after.getContext('2d');cx.drawImage(before,0,0);cx.fillRect(12,47,206,4);
 let w=document.createElement('div');w.id='mock';document.body.append(w);
 w.innerHTML='<style>#mock{position:fixed;inset:0;z-index:20000;background:#262b2d;color:white;display:flex;flex-direction:column;font-size:13px;}#mock div{display:flex;align-items:center;justify-content:space-between;padding:6px;gap:4px;background:#353c3e}#mock button{height:40px;flex:auto;font-size:13px;}#mock .green{color:#16311a;background:#adecab;}#mock article{display:flex;flex:1;position:relative;align-items:center;justify-content:center}#mock section{width:292px;aspect-ratio:1.5;position:relative;background-size:cover;box-shadow:0 1px 3px #111}#mock canvas{width:100%;height:100%;position:absolute}#mock i{position:absolute;top:0;bottom:0;width:2px;background:white;box-shadow:0 0 2px black;z-index:5}#mock i:after{content:"◀ ▶";font-size:11px;width:33px;text-align:center;line-height:33px;position:absolute;top:50%;transform:translate(-50%,-50%);background:#222;border:2px solid white;border-radius:50%}#mock.b .bottom{order:2}#mock.b .mode{order:3}#mock.b section{width:238px}</style><div><button>← Editor</button><span>harbor · 240 × 160</span><button>New pin</button></div><div class="mode"><button>Before</button><button class="green">Split</button><button>After</button></div><article><section><i></i></section></article><div class="bottom"><button>Project JSON</button><button class="green">Export split PNG</button></div>';
 w.querySelector('section').append(after,before);
 w.update=(x)=>{before.style.clipPath='inset(0 '+(100-x)+'% 0 0)';w.querySelector('i').style.left=x+'%'}
 });
 for(let shape of ['a','b'])for(let pos of [50,31]){await p.evaluate(([s,x])=>{let w=document.getElementById('mock');w.className=s;w.update(x)},[shape,pos]);await p.shot('option-'+shape+'-'+pos)}
});
