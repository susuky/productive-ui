export async function records() {
  const read = async file => {
    const response = await fetch('data/' + file);
    if (!response.ok) throw new Error('Could not load ' + file);
    return response.text();
  };
  const [csv, first, second] = await Promise.all(['cones.csv','breakwater.json','dusk.json'].map(read));
  const cones = csv.trim().split(/\r?\n/).slice(1).map(line => {
    const [code, shade, hex, metres] = line.split(',');
    return [code, {code, shade, hex, cm: Math.round(Number(metres)*100)}];
  });
  return { yarns: Object.fromEntries(cones), samples: [JSON.parse(first), JSON.parse(second)] };
}

export const schema = 'reed-warp/1';
export const fields = [
  ['endsPerCm','Sett','ends/cm','positive'],
  ['pieces','Pieces','', 'count'],
  ['clothCm','Cloth per piece','cm','positive'],
  ['takeUpPct','Take-up','%','allowance'],
  ['gapCm','Gap between pieces','cm','allowance'],
  ['loomCm','Loom allowance','cm','allowance']
];
export const count = n => Number.isSafeInteger(n) && n > 0;
export const metres = cm => (cm/100).toFixed(2);
export const size = n => Number(n.toFixed(4)) || n;
export const numericError = (n, kind) => {
  if (kind === 'count') return count(n) ? '' : 'Use a whole number of 1 or more.';
  if (!Number.isFinite(n)) return 'Enter a number.';
  if (kind === 'positive' && n <= 0) return 'Enter a value above zero.';
  return n < 0 ? 'Enter zero or more.' : '';
};

// Exact decimal arithmetic until the one upward rounding per end.
// Scale all allowances to the same unit before adding them.
function decimalPlaces(n) {
  const [s,e='0'] = String(n).split('e');
  return Math.max(0, (s.split('.')[1]?.length || 0) - Number(e));
}
function lengthPerEnd({clothCm, pieces, takeUpPct, gapCm, loomCm}) {
  const places = Math.max(...[clothCm, takeUpPct, gapCm, loomCm].map(decimalPlaces));
  const scale = 10n ** BigInt(places);
  const scaled = n => {
    const [s,e='0'] = String(n).split('e');
    const fraction = s.split('.')[1]?.length || 0;
    return BigInt(s.replace('.', '')) * 10n ** BigInt(places - fraction + Number(e));
  };
  const allowance = scale*100n;
  const cloth = scaled(clothCm)*BigInt(pieces)*(allowance + scaled(takeUpPct));
  const extra = scaled(gapCm)*BigInt(pieces-1) + scaled(loomCm);
  const denom = scale*allowance;
  return Number((cloth + extra*allowance + denom - 1n)/denom);
}

export function calculate(card, yarns) {
  const length = lengthPerEnd(card);
  const counts = new Map();
  let per = 0;
  for (const {yarn, ends} of card.stripes) {
    per += ends;
    counts.set(yarn, (counts.get(yarn) || 0) + ends*card.repeat);
  }
  const total = per*card.repeat;
  const width = total/card.endsPerCm;
  const stock = [...counts].map(([code, ends]) => {
    const cone = yarns[code];
    const need = ends * length;
    return {...cone, ends, need, balance: cone.cm - need};
  });
  const short = stock.filter(s => s.balance < 0);
  return {length, per, total, width, stock, short};
}

export function validate(card, yarns) {
  if (card?.schema !== schema) return 'Choose a reed-warp/1 JSON plan.';
  if (typeof card.name !== 'string' || !card.name.trim()) return 'Enter a plan name.';
  for (const [key,title,,kind] of [...fields,['repeat','Repeats','','count']]) {
    const error = numericError(card[key], kind);
    if (error) return title + ' · ' + error;
  }
  if (!Array.isArray(card.stripes) || !card.stripes.length) return 'Add at least one stripe.';
  for (const [i,stripe] of card.stripes.entries()) {
    if (typeof stripe?.yarn !== 'string' || !Object.hasOwn(yarns, stripe.yarn))
      return 'Stripe ' + (i+1) + ' · Unknown yarn code. Choose a cone from stock.';
    if (!count(stripe.ends)) return 'Stripe ' + (i+1) + ' · Ends must be a positive whole number.';
  }
  const result = calculate(card, yarns);
  if (!Number.isFinite(result.width) || !count(result.total*result.length)) return 'Check the size of the warp. The total is too large.';
  return '';
}

