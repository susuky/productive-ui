await g.page.getByText('今日紀錄',{exact:true}).waitFor({state:'visible'}); return await g.capture('03-empty-settled');
