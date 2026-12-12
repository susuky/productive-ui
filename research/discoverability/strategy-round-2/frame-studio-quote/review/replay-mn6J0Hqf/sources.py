from public import *
refs={
 'modern':'https://www.modernmemorydesign.com/pages/custom-framing-price-calculator',
 'mitre':'https://pstan.fr/apps/mitre/',
 'imageq':'https://image-q.com.tw/framing-quote/',
 'framevue':'https://seasandart.com/frame-vue/',
 'renavia':'https://renaviaart.com/zh-hant/framing',
 'custom':'https://www.custompictureframes.com/blog/how-to-compare-framing-quotes',
 'austin':'https://www.austingallery.org/blog/custom-framing-cost-calculator',
 'sitemap':'https://susuky.github.io/productive-ui/sitemap.xml',
 'robots':'https://susuky.github.io/robots.txt',
}
base=json.loads((REV.parent.parent/'CONTEXT.json').read_text())['public_url']
for file in ['quote/','examples/print.html','examples/print.json','examples/mountain-quote.html','examples/mountain-job.json','quote/pine-ridge.html','quote/pine-ridge.json','zh.html','zh-Hant.html','sitemap.xml']:refs['live-'+file.replace('/','-')]=base+file
with ThreadPoolExecutor(5) as pool:list(pool.map(fetch,refs.items()))
