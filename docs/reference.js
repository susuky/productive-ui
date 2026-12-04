document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{
 const code=document.getElementById(button.dataset.copy),status=document.getElementById('copy-status');
 try{await navigator.clipboard.writeText(code.textContent);button.textContent='Copied';status.textContent='Copied to clipboard.';}
 catch{const range=document.createRange();range.selectNodeContents(code);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);button.textContent='Selected';status.textContent='Command selected. Press Control or Command C to copy.';}
 setTimeout(()=>{button.textContent='Copy';},1800);
}));
