/* The saved inquiry can reopen after this directory's assets finish installing. */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(error => {
    console.warn('MANRI offline setup failed:', error);
  });
}
