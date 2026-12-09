await g.page.getByText('Atlas 412 — steady bench and rows',{exact:true}).click();await g.capture('29-planned-session-open');return await g.page.locator('main').ariaSnapshot();
