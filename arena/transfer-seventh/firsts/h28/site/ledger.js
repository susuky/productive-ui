// All balances, checks and mutations use integer cents. Convert only at the field boundary.
export const dollars = cents => (cents / 100).toFixed(2)
const formatter = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'})
export const money = cents => formatter.format(cents / 100)

export function readAmount(value, funds, owed) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value.trim())) {
    throw Error('Enter a positive USD amount with up to two decimals, such as 12.50.')
  }
  const [whole, fraction = ''] = value.trim().split('.')
  const cents = Number(whole + fraction.padEnd(2,'0'))
  if (cents < 1) throw Error('Enter at least $0.01.')
  if (cents > Math.min(funds, owed)) {
    throw Error(funds <= owed ? 'Only ' + money(funds) + ' available on this receipt.' :
      'Only ' + money(owed) + ' owed on this invoice.')
  }
  return cents
}

export function remaining(ledger, kind, id) {
  const key = kind === 'receipts' ? 'receiptId' : 'invoiceId'
  const item = ledger[kind].find(row => row.id === id)
  if (!item) throw Error('Choose a valid receipt and invoice.')
  let amount = item.amountCents
  for (const entry of ledger.allocations) {
    if (entry[key] === id) amount -= entry.amountCents
  }
  return amount
}

export function limits(ledger, pair, credit = 0) {
  const available = remaining(ledger, 'receipts', pair.receiptId) + credit
  const owed = remaining(ledger, 'invoices', pair.invoiceId) + credit
  return {available, owed, maximum:Math.min(available,owed)}
}

function same(a,b) {
  return a?.receiptId === b?.receiptId && a?.invoiceId === b?.invoiceId && a?.amountCents === b?.amountCents
}

// Each action replaces zero or one row at its original position. Undo runs that change backwards.
function apply(ledger, action, backwards = false) {
  const {type,index,before,after} = action
  const rows = ledger.allocations
  const from = backwards ? after : before
  const to = backwards ? before : after
  if (!Number.isInteger(index) || index<0 || index>rows.length ||
      (type === 'allocate' ? before !== null || !after || index !== rows.length - Number(backwards) :
       type === 'remove' ? !before || after !== null :
       type !== 'edit' || !before || !after) ||
      (from && !same(from,rows[index]))) {
    throw Error('The matching history does not fit these allocations.')
  }
  if (from) rows.splice(index,1)
  if (to) {
    if (!Number.isSafeInteger(to.amountCents) || to.amountCents < 1 || to.amountCents > limits(ledger,to).maximum) {
      throw Error('An allocation is incomplete or exceeds its balance.')
    }
    rows.splice(index,0,to)
  }
}

export function change(ledger, operation) {
  const next = {...ledger, allocations:[...ledger.allocations], history:[...ledger.history], redo:[...ledger.redo]}
  if (operation === 'undo') {
    const action = next.history.pop()
    apply(next,action,true)
    next.redo.push(action)
  } else if (operation === 'redo') {
    const action = next.redo.pop()
    apply(next,action)
    next.history.push(action)
  } else {
    apply(next,operation)
    next.history.push(operation)
    next.redo = []
    if (operation.type === 'allocate') next.draft = {...ledger.draft, amount:''}
  }
  return next
}

export function openBook(file, original) {
  const message = 'Choose a complete March studio receipts workspace.'
  if (!file || file.schemaVersion !== original.schemaVersion || file.ledgerId !== original.ledgerId ||
    file.title !== original.title || file.synthetic !== original.synthetic ||
    file.currency !== 'USD' || file.unit !== 'cent' ||
    !Array.isArray(file.history) || !Array.isArray(file.allocations)) throw Error(message)
  for (const kind of ['receipts','invoices']) {
    if (!Array.isArray(file[kind]) || file[kind].length !== original[kind].length) throw Error(message)
    for (const record of original[kind]) {
      const row = file[kind].find(r => r?.id === record.id)
      if (!row || Object.keys(record).some(field => row[field] !== record[field])) throw Error(message)
    }
  }
  const replay = {...file, allocations:[]}
  for (const entry of file.history) apply(replay,entry)
  if (file.allocations.length !== replay.allocations.length ||
      file.allocations.some((row,i) => !same(row,replay.allocations[i]))) {
    throw Error('The allocations do not match the saved history.')
  }
  const redo = file.redo ?? []
  if (!Array.isArray(redo)) throw Error(message)
  for (const entry of [...redo].reverse()) apply(replay,entry)
  const draft = file.draft ?? {receiptId:null,invoiceId:null,amount:''}
  if (typeof draft.amount !== 'string' ||
      (draft.receiptId !== null && !file.receipts.some(r => r.id === draft.receiptId)) ||
      (draft.invoiceId !== null && !file.invoices.some(i => i.id === draft.invoiceId))) throw Error(message)
  return {...file, redo, draft}
}
