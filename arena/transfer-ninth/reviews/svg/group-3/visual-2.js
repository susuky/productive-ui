await key('Tab');await key('Tab');console.log(await page.locator(':focus').ariaSnapshot());await key('Enter');await wait(500);await look()
