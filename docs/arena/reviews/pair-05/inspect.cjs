require('./browser.cjs')(async({p,act,read,button,focus,key,snap})=>{
 const search=p.getByRole('searchbox');await search.fill('INV-111'); await act(button(/Record payment INV-111/));console.log('Payment',await focus());await read();await snap('payment');await key('Escape');await act(button(/Edit client INV-111/)); console.log('Edit',await focus());await read(); await snap('client')
})
