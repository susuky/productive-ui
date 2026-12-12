/* Scope's complete, portable workspace. No network service is required. */
window.ScopeModel = (() => {
  const KEY = 'scope.workspace.v1';
  const uid = () => crypto.randomUUID();
  const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  // Multiply the entered decimals exactly, then round each nonnegative line to cents.
  function decimal(value) {
    const [base, exponent = 0] = String(value).split('e');
    const [whole, fraction = ''] = base.split('.');
    return { digits: BigInt(whole + fraction), scale: fraction.length - Number(exponent) };
  }
  function amount(item) {
    const quantity = decimal(item.quantity), price = decimal(item.unitPrice);
    const product = quantity.digits * price.digits;
    const scale = quantity.scale + price.scale - 2;
    if (scale <= 0) return Number(product * 10n ** BigInt(-scale));
    const divisor = 10n ** BigInt(scale);
    return Number((product + divisor / 2n) / divisor);
  }
  const totals = proposal => proposal.groups.reduce((sum, group) => {
    group.items.forEach(item => { sum[item.mode] += amount(item); });
    sum.total = sum.included + sum.selected;
    return sum;
  }, { included: 0, selected: 0, optional: 0, total: 0 });
  const empty = locale => ({ app: 'Scope', version: 1, locale, selectedId: null, proposals: [], lastDeleted: null });
  function proposal(locale) {
    const date = today(), end = new Date(date); end.setUTCDate(end.getUTCDate() + 30);
    return { id: uid(), title: locale === 'en' ? 'Untitled proposal' : '未命名提案', clientName: '', clientContact: '', authorName: '', authorContact: '', issueDate: date, validUntil: end.toISOString().slice(0, 10), currency: locale === 'en' ? 'USD' : 'TWD', summary: '', exclusions: '', notes: '', groups: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  }
  function sample(locale) {
    const p = proposal(locale), en = locale === 'en';
    Object.assign(p, en ? {
      title: 'A considered home for Morrow', clientName: 'Morrow Coffee', clientContact: 'Alex Chen · hello@morrow.example', authorName: 'Fieldwork Studio', authorContact: 'studio@fieldwork.example',
      summary: 'A welcoming website for a neighborhood coffee roaster.',
      exclusions: 'Photography, copywriting, hosting and third-party subscriptions.\nAdditional review rounds are quoted separately.',
      notes: '50% to begin. 50% before launch.\nEstimated delivery: 4–5 weeks after content is received.'
    } : {
      title: '山川咖啡品牌官網', clientName: '山川咖啡', clientContact: '陳宜安 · hello@shanchuan.example', authorName: '禾序設計', authorContact: 'studio@hexu.example',
      summary: '為街角的咖啡品牌，打造清楚、親切的線上入口。',
      exclusions: '攝影、文案撰寫、主機與第三方服務費用。\n超出約定次數的修改另行報價。',
      notes: '確認提案後支付 50%，上線前支付尾款 50%。\n素材提供完成後，預計 4–5 週交付。'
    });
    const item = (name, description, quantity, unitPrice, mode = 'included') => ({ id: uid(), name, description, quantity, unitPrice, mode });
    p.groups = en ? [
      { id: uid(), name: 'Direction & design', items: [
        item('Creative direction', 'One visual direction, moodboard and type palette.', 1, 600),
        item('Responsive page designs', 'Home, story, menu, locations and contact. Two review rounds.', 5, 300)
      ]},
      { id: uid(), name: 'Build & handoff', items: [
        item('Website development', 'Responsive implementation, contact form and launch support.', 1, 2400),
        item('Seasonal landing page', 'An additional page for the winter coffee release.', 1, 450, 'optional')
      ]}
    ] : [
      { id: uid(), name: '方向與設計', items: [
        item('視覺方向', '一組視覺方向、風格參考與字體配色。', 1, 18000),
        item('響應式頁面設計', '首頁、品牌故事、菜單、門市及聯絡頁。含兩輪修改。', 5, 9000)
      ]},
      { id: uid(), name: '開發與交付', items: [
        item('網站開發', '響應式切版、聯絡表單與上線協助。', 1, 72000),
        item('季節活動頁', '冬季咖啡企劃的獨立活動頁。', 1, 13500, 'optional')
      ]}
    ];
    return p;
  }
  // Revisions share line IDs. The records and their prices are independent.
  function revision(source, proposals) {
    const p = structuredClone(source);
    const family = source.revision?.family || source.id;
    const numbers = proposals.filter(v => v.revision?.family === family).map(v => v.revision.number);
    p.id = uid();
    p.revision = { family, parent: source.id, number: 1 + Math.max(0, ...numbers) };
    p.createdAt = p.updatedAt = new Date().toISOString();
    return p;
  }
  function changes(previous, next) {
    const byId = p => new Map(p.groups.flatMap(g => g.items.map(i => [i.id, i])));
    const old = byId(previous), now = byId(next);
    const included = i => !i || i.mode === 'optional' ? 0 : amount(i);
    const result = [];
    for (const id of new Set([...now.keys(), ...old.keys()])) {
      const before = old.get(id), after = now.get(id);
      if (before && after && ['mode', 'name', 'description', 'quantity', 'unitPrice'].every(key => before[key] === after[key])) continue;
      result.push({ id, before, after, delta: included(after) - included(before) });
    }
    return result;
  }
  function validate(value) {
    const fail = () => { throw new Error('Invalid Scope file'); };
    const str = v => typeof v === 'string';
    const obj = v => v && typeof v === 'object' && !Array.isArray(v);
    const date = v => str(v) && (v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v);
    const distinct = arr => new Set(arr.map(x => x.id)).size === arr.length;
    const validItem = v => {
      if (!obj(v) || !str(v.id) || !v.id || !str(v.name) || !str(v.description) || !['included', 'optional', 'selected'].includes(v.mode)) fail();
      if (![v.quantity, v.unitPrice].every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0) || !Number.isSafeInteger(amount(v))) fail();
    };
    const validGroup = v => {
      if (!obj(v) || !str(v.id) || !v.id || !str(v.name) || !Array.isArray(v.items) || !distinct(v.items)) fail();
      v.items.forEach(validItem);
    };
    const validProposal = p => {
      if (!obj(p) || !str(p.id) || !p.id || !['title', 'clientName', 'clientContact', 'authorName', 'authorContact', 'summary', 'exclusions', 'notes', 'createdAt', 'updatedAt'].every(k => str(p[k]))) fail();
      if (!['TWD', 'USD'].includes(p.currency) || !date(p.issueDate) || !date(p.validUntil) || !Array.isArray(p.groups) || !distinct(p.groups)) fail();
      if (p.revision !== undefined && (!obj(p.revision) || !str(p.revision.family) || !str(p.revision.parent)
        || !Number.isSafeInteger(p.revision.number) || p.revision.number < 1)) fail();
      p.groups.forEach(validGroup);
      const ids = p.groups.flatMap(g => g.items.map(i => i.id));
      if (new Set(ids).size !== ids.length || !Object.values(totals(p)).every(Number.isSafeInteger)) fail();
    };
    if (!obj(value) || value.app !== 'Scope' || value.version !== 1 || !['en', 'zh-Hant'].includes(value.locale) || !Array.isArray(value.proposals) || !distinct(value.proposals)) fail();
    value.proposals.forEach(validProposal);
    if (value.selectedId !== null && !value.proposals.some(p => p.id === value.selectedId)) fail();
    if (value.lastDeleted !== null) {
      const d = value.lastDeleted;
      if (!obj(d) || !['proposal', 'group', 'item'].includes(d.kind) || !Number.isInteger(d.index) || d.index < 0) fail();
      if (d.kind === 'proposal') validProposal(d.record);
      if (d.kind === 'group') { if (!str(d.proposalId)) fail(); validGroup(d.record); }
      if (d.kind === 'item') { if (!str(d.proposalId) || !str(d.groupId)) fail(); validItem(d.record); }
    }
    return value;
  }
  return { KEY, uid, today, amount, totals, empty, proposal, sample, revision, changes, validate, parse: text => validate(JSON.parse(text)) };
})();
