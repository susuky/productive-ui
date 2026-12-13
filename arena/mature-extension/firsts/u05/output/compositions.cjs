const {run,shot}=require('./run.cjs')
run(async({browser})=>{
  const p=await browser.newPage({viewport:{width:320,height:446}})
  for(const split of [true,false]){
    await p.setContent(`<style>body{margin:0;color:#23282c;font:15px Arial}header{padding:16px 11px;background:#15171a;color:white}h3{margin:18px 10px}main{display:grid;grid-template-columns:${split?'1fr 1fr':'1fr'}}pre{box-sizing:border-box;font:14px/1.65 monospace;margin:0;white-space:pre-wrap;padding:10px 8px}b{font-weight:bold}section{margin:8px 12px;color:#555;font-size:14px}footer{background:#1354c2;color:white;padding:12px;position:absolute;right:12px;bottom:10px}i{background:#ffd2d0;font-style:normal}em{background:#9fe4be;font-style:normal}</style><header>← Versions</header><h3>#1 Approved → Current draft</h3><section>− 1 removed　　　 + 1 added</section><main>${split?'<pre># Release notes\n</pre>':''}<pre># Release notes\n</pre><pre style="background:#fff0ed">− Shipping on <i>Thursday.</i></pre><pre style="background:#e3faec">+ Shipping on <em>Friday.</em></pre>${split?'<pre>Our first public release.</pre>':''}<pre>Our first public release.</pre></main><footer>Restore #1</footer>`)
    await shot(p,split?'idea-side':'idea-inline')
  }
})
