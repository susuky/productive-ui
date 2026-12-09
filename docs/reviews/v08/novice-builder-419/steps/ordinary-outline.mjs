await S.page.getByRole('button',{name:'文件大綱',exact:true}).click();return {capture:await S.capture(S.page,'before-phone-outline'),text:await S.page.locator('body').innerText()};
