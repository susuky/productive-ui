globalThis.btn=n=>p.getByRole('button',{name:n,exact:true})
globalThis.tool=async n=>use(btn(n))
globalThis.menu=async ()=>{
 await tool('files')
 info(await visible(),await labels(),await focus())
}
await menu()
