return {aria:await R.main.page.locator('body').ariaSnapshot(),nativeFiles:(await R.execFile('rg',['-l','xdotool|native.*zoom',R.path.join(R.base,'docs/reviews/v08/atlas-cold-381/steps')])).stdout};
