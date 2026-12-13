require('./lib.cjs').run(async ({shot,a11y})=>{await shot('blank');console.log((await a11y()).slice(0,1800))})
