// The ledger keeps whole cents throughout. An allocation's ID is the position
// of its creation in the history, so undo and removal can address duplicates.
export function readAmount(text) {
  const value = text.trim()
  if (!/^(?:\d+|\d*\.\d{1,2})$/.test(value)) return null
  const [whole, fraction = ''] = value.split('.')
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null
}

const valid = condition => {
  if (!condition) throw new Error('Invalid workspace')
}

export function openLedger(source, data = source) {
  for (const key of ['ledgerId', 'schemaVersion', 'currency', 'unit', 'synthetic', 'title']) {
    valid(data[key] === source[key])
  }
  for (const key of ['receipts', 'invoices']) {
    const list = data[key]
    valid(Array.isArray(list) && list.length === source[key].length)
    for (const original of source[key]) {
      const record = list.find(row => row.id === original.id)
      valid(record && Object.keys(original).every(field => record[field] === original[field]))
    }
  }
  valid(Array.isArray(data.allocations) && Array.isArray(data.history))

  const records = [...data.receipts, ...data.invoices]
  const balance = new Map(records.map(record => [record.id, record.amountCents]))
  const active = new Map()
  const undoStack = []

  function adjust(allocation, add) {
    const { id, receiptId, invoiceId, amountCents } = allocation
    if (add) active.set(id, allocation)
    else active.delete(id)
    const delta = add ? -amountCents : amountCents
    for (const key of [receiptId, invoiceId]) balance.set(key, balance.get(key) + delta)
  }

  function apply(event, position) {
    if (event.type === 'allocate') {
      const {receiptId, invoiceId, amountCents} = event
      valid(data.receipts.some(row => row.id === receiptId) && data.invoices.some(row => row.id === invoiceId))
      valid(Number.isSafeInteger(amountCents) && amountCents > 0)
      valid(amountCents <= balance.get(receiptId) && amountCents <= balance.get(invoiceId))
      const allocation = {id:position + 1, receiptId, invoiceId, amountCents}
      adjust(allocation, true)
      undoStack.push({type:event.type, allocation})
    } else if (event.type === 'remove') {
      const allocation = active.get(event.allocationId)
      valid(allocation)
      adjust(allocation, false)
      undoStack.push({type:event.type, allocation})
    } else {
      valid(event.type === 'undo' && undoStack.length)
      const {type, allocation} = undoStack.pop()
      adjust(allocation, type === 'remove')
    }
  }
  data.history.forEach(apply)
  valid(data.allocations.length === active.size)
  const ordered = () => [...active.values()].sort((a,b) => a.id - b.id)
  ordered().forEach((item, i) => {
    valid(Object.keys(item).every(key => item[key] === data.allocations[i][key]))
  })

  return {
    data:{...data, history:[...data.history]},
    balance,
    get last() { return undoStack.at(-1) },
    record(event) {
      const entry = {...event, at:new Date().toISOString()}
      apply(entry, this.data.history.length)
      this.data.history.push(entry)
      this.data.allocations = ordered()
    }
  }
}
