module.exports=async ({p,log,snap,key,focus})=>{log((await snap()).slice(0,5400));await key('Tab');log('Tab',await focus())}
