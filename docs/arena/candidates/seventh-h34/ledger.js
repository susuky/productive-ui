// Values cross the UI boundary in dollars. All arithmetic and stored values use cents.
const currency = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'})
export const usd = cents => currency.format(cents / 100)
export const total = rows => rows.reduce((sum,row) => sum + row.amountCents, 0)
export const keyFor = side => side === 'receipts' ? 'receiptId' : 'invoiceId'

export function centsOf(input) {
  const value = input.trim()
  if (!/^(?:\d+|\d*\.\d{1,2})$/.test(value)) return null
  const [whole, fraction=''] = value.split('.')
  const cents = Number(whole + fraction.padEnd(2, '0'))
  return Number.isSafeInteger(cents) ? cents : null
}

export function remaining(book, side, id) {
  const record = book[side].find(row => row.id === id)
  if (!record) throw new Error('Choose a receipt and an invoice.')
  return record.amountCents - total(book.allocations.filter(a => a[keyFor(side)] === id))
}

function validAmount(book, a) {
  if (!Number.isSafeInteger(a?.amountCents) || a.amountCents <= 0)
    throw new Error('Enter an amount greater than $0.00.')
  const available = remaining(book,'receipts',a.receiptId)
  const owed = remaining(book,'invoices',a.invoiceId)
  if (a.amountCents > available)
    throw new Error(a.receiptId+' has only '+usd(available)+' available.')
  if (a.amountCents > owed)
    throw new Error(a.invoiceId+' has only '+usd(owed)+' owed.')
}

const same = (a,b) => a && b && a.receiptId === b.receiptId && a.invoiceId === b.invoiceId && a.amountCents === b.amountCents

// Each action describes one allocation, including its position among repeated matches.
function apply(book, action, reverse = false) {
  const {type,index,allocation} = action
  if (!['allocate','remove'].includes(type) || !Number.isInteger(index) || index < 0 || index > book.allocations.length)
    throw new Error('Invalid matching history.')
  if ((type === 'allocate') !== reverse) {
    validAmount(book, allocation)
    book.allocations.splice(index,0,allocation)
  } else {
    if (!same(book.allocations[index],allocation)) throw new Error('This allocation does not match its history.')
    book.allocations.splice(index,1)
  }
}

export function change(current, command, value) {
  const next = {...current, allocations:[...current.allocations], history:[...current.history], redo:[...(current.redo || [])]}
  let action
  if (command === 'undo') {
    action = next.history.pop()
    apply(next, action, true)
    next.redo.push(action)
  } else {
    if (command === 'redo') action = next.redo.pop()
    else {
      next.redo = []
      action = command === 'allocate' ?
        {type:command, index:next.allocations.length, allocation:value} :
        {type:command, index:value, allocation:next.allocations[value]}
    }
    apply(next, action)
    next.history.push(action)
  }
  return {next, action}
}

export function openBook(book, source) {
  if (book?.schemaVersion !== source.schemaVersion || book.ledgerId !== source.ledgerId ||
      typeof book.title !== 'string' || book.synthetic !== source.synthetic ||
      book.currency !== 'USD' || book.unit !== 'cent' || !Array.isArray(book.allocations) ||
      !Array.isArray(book.history) || (book.redo !== undefined && !Array.isArray(book.redo)))
    throw new Error('Choose a complete '+source.ledgerId+' workspace JSON file.')
  for (const side of ['receipts','invoices']) {
    if (!Array.isArray(book[side]) || source[side].length !== book[side].length ||
        !source[side].every(original => book[side].some(record =>
          record.id === original.id && record.amountCents === original.amountCents &&
          Object.keys(original).every(field => typeof record[field] === typeof original[field]))))
      throw new Error('This file needs all original '+side+' and their amounts.')
  }
  const test = {...book, allocations:[]}
  for (const a of book.allocations) {
    validAmount(test,a)
    test.allocations.push(a)
  }
  for (const action of [...book.history].reverse()) apply(test,action,true)
  test.allocations = [...book.allocations]
  for (const action of [...(book.redo || [])].reverse()) apply(test,action)
  return book
}

export function asCSV(book) {
  const fields = ['receiptId','invoiceId','amountCents']
  return [fields.join(','), ...book.allocations.map(a => fields.map(key => a[key]).join(','))].join('\r\n')+'\r\n'
}
