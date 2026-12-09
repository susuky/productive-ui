await S.page.locator('summary[aria-label="筆記操作"]').click();return {capture:await S.capture(S.page,'before-phone-note-menu'),menu:await S.page.locator('details[open]').allTextContents()};
