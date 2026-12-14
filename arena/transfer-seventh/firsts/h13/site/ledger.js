// All ledger calculations use integer cents. Text conversion happens at the field.
export function parseDollars(text) {
  const parts = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim())
  if (!parts) return null
  const cents = Number(parts[1]) * 100 + Number((parts[2] ?? '').padEnd(2,'0'))
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null
}

export function remaining(record, rows) {
  return record.amountCents - rows.reduce((sum,row) =>
    (row.receiptId === record.id || row.invoiceId === record.id) ? sum + row.amountCents : sum, 0)
}

export function allocationIssue(receipt, invoice, cents, rows) {
  if (!receipt || !invoice) return !receipt && !invoice ? 'Select a receipt and an invoice.' : 'Select ' + (!receipt ? 'a receipt.' : 'an invoice.')
  if (!Number.isSafeInteger(cents) || cents < 1) return 'Enter a positive USD amount with up to two decimals.'
  if (remaining(receipt,rows) < cents) return 'Amount exceeds the balance on ' + receipt.id + '.'
  if (remaining(invoice,rows) < cents) return 'Amount exceeds the amount owed on ' + invoice.id + '.'
  return ''
}

// An action replaces one entry in chronological order. A null side means insert or remove.
function apply(rows, {index, before, after}, reverse=false) {
  if (reverse) [before,after] = [after,before]
  const next = rows.slice()
  next.splice(index, before ? 1 : 0, ...(after ? [after] : []))
  return next
}

export function revise(ledger, index, after) {
  const before = ledger.allocations[index] ?? null
  const type = !after ? 'remove' : before ? 'edit' : 'allocate'
  const action = {type,index,before,after}
  return {...ledger, allocations:apply(ledger.allocations,action), history:[...ledger.history,action], redo:[]}
}

export function travel(ledger, reverse) {
  const from = reverse ? 'history' : 'redo'
  const to = reverse ? 'redo' : 'history'
  const action = ledger[from].at(-1)
  return {...ledger, allocations:apply(ledger.allocations,action,reverse),
    [from]:ledger[from].slice(0,-1), [to]:[...(ledger[to] || []),action]}
}

export function openLedger(ledger, original) {
  // Keep the supplied records, UTF-8 notes and any additional properties intact.
  const same = (a,b) => a?.receiptId === b.receiptId && a.invoiceId === b.invoiceId && a.amountCents === b.amountCents
  const invalid = () => { throw Error('Not a complete studio workspace') }
  for (const key of ['ledgerId','currency','title','unit','schemaVersion','synthetic']) {
    if (ledger[key] !== original[key]) invalid()
  }
  for (const kind of ['receipts','invoices']) {
    if (!Array.isArray(ledger[kind]) || ledger[kind].length !== original[kind].length) invalid()
    for (const src of original[kind]) {
      const stored = ledger[kind].find(row=>row.id===src.id)
      if (Object.keys(src).some(key=>stored?.[key]!==src[key])) invalid()
    }
  }
  if (![ledger.allocations, ledger.history, ledger.redo ?? []].every(Array.isArray)) invalid()
  let rows = []
  function replay({index,before,after}) {
    if (!Number.isSafeInteger(index) || index < 0 || (before ? !same(rows[index],before) : index!==rows.length)) invalid()
    if (!after && !before) invalid()
    if (after) {
      const receipt = ledger.receipts.find(item=>item.id===after.receiptId)
      const invoice = ledger.invoices.find(item=>item.id===after.invoiceId)
      if (allocationIssue(receipt,invoice,after.amountCents,rows.filter((_,i)=>i!==index))) invalid()
    }
    rows=apply(rows,{index,before,after})
  }
  ledger.history.forEach(replay)
  if (rows.length !== ledger.allocations.length || rows.some((row,i)=>!same(row,ledger.allocations[i]))) invalid()
  ;[...(ledger.redo || [])].reverse().forEach(replay)
  return ledger
}

