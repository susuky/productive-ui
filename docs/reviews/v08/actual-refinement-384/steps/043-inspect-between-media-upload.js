return {url:R.recipient1.page.url(),aria:await R.recipient1.page.locator('body').ariaSnapshot(),reference:{path:R.referenceImage,bytes:(await R.fs.stat(R.referenceImage)).size}};
