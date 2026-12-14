require('./browser.cjs')(async ({page,screen})=>{
  for (const [w,h] of [[1440,900],[390,640],[320,480]]) {
    const p=await page(w,h);
    await screen(p,'home-'+w);
    await p.locator("article[data-id=R03] .edit")[w===1440?'click':'tap']();
    await screen(p,'edit-'+w);
    await p.close();
  }
});
