await g.recipient.page.getByText('從完整備份還原',{exact:true}).click();return {aria:await g.recipient.page.getByRole('main').ariaSnapshot()};
