function download(filename, content, type) {
  const link = node('a');
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function csv() {
  const rows = [['Loan ID', 'Member ID', 'Member', 'Asset tag', 'Tool', 'Borrowed', 'Due', 'Status', 'Returned', 'Note']];
  for (const loan of work.loans) {
    for (const item of loan.items) {
      rows.push([loan.id, loan.memberId, member(loan.memberId).name, item.assetId, asset(item.assetId).name,
        loan.borrowedOn, loan.dueOn, item.returnedOn ? 'Returned' : 'On loan', item.returnedOn || '', loan.note]);
    }
  }
  const quote = value => '"' + value.replaceAll('"', '""') + '"';
  return rows.map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
}

