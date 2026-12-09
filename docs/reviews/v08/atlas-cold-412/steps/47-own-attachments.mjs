await g.page.getByRole('button',{name:'Workout images and videos',exact:true}).click(); await g.capture('47-own-attachments'); return {dialog:await g.page.getByRole('dialog').ariaSnapshot()};
