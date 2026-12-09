await g.page.getByRole('button',{name:'More actions',exact:true}).click(); await g.capture('45-workout-actions'); return {aria:await g.page.locator('body').ariaSnapshot()};
