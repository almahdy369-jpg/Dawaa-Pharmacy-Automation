/* A tiny n8n: walks the real workflow JSON node by node inside the browser.
   Code nodes, expressions, Switch and If run exactly as written in /workflows.
   Only the outside world is simulated: Google Sheets is an in-memory table, WhatsApp, Telegram
   and Gmail collect messages, and Gemini is replaced by readMessage() and the sample PHOTOS. */
(() => {
  const DATA = globalThis.DAWAA_DATA;
  const clone = v => JSON.parse(JSON.stringify(v));
  const AsyncFunction = (async () => {}).constructor;
  const HOUR = 3600e3;

  /* ---------- world ---------- */
  function createWorld() {
    return {
      now: Date.parse('2026-11-21T14:30:00+02:00'),
      tables: { Catalog: clone(DATA.catalog), Reservations: [], Errors: [] },
      aiDown: false,    // Gemini quota problem
      waDown: false,    // expired WhatsApp token
      nextMessage: 501,
    };
  }
  const cairo = ms => new Date(ms).toLocaleString('sv-SE', { timeZone: 'Africa/Cairo' });
  const luxon = ms => ({
    setZone: () => luxon(ms),
    plus: ({ hours = 0 }) => luxon(ms + hours * HOUR),
    toFormat: f => { const [y, M, d, H, m] = cairo(ms).split(/\D/); return f.replace('yyyy', y).replace('MM', M).replace('dd', d).replace('HH', H).replace('mm', m); },
  });

  /* ---------- the stand-in for Gemini ---------- */
  const ARABIC = { بنادول: 'Panadol', ابيمول: 'Abimol', بروفين: 'Brufen', اوجمنتين: 'Augmentin', ميجاموكس: 'Megamox', كونكور: 'Concor', جلوكوفاج: 'Glucophage', سيدوفاج: 'Cidophage', زاناكس: 'Xanax', انتينال: 'Antinal', باراسيتامول: 'paracetamol' };
  const COUNT = { علبتين: 2, شريطين: 2, اتنين: 2, تلاته: 3, تلات: 3, اربعه: 4, خمسه: 5, one: 1, two: 2, three: 3, four: 4, five: 5 };
  const CHATTER = new Set('hi hello hey good morning evening please need want would like have box boxes pack packs with and for from the some can you get thanks thank reserve order send me i a an of x mg g gm do is are my how what when open tablets pills 3ayez 3ayza momken 3elba salam'.split(' '));
  const norm = s => String(s).toLowerCase().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

  function readMessage(text) {
    const medicines = [];
    let current = null, loose = 0;
    for (const raw of norm(text).replace(/(\d)\s*(mg|gm|g|مجم|جم)(?![a-z؀-ۿ])/g, '$1$2').split(/[\s,،+؟?!()×*]+/)) {
      const word = raw.replace(/^x(?=\d)/, '').replace(/[.:]+$/, '');
      const ar = Object.keys(ARABIC).find(k => word === k || (/^(و|ال|وال)/.test(word) && word.endsWith(k)));
      if (!word) continue;
      if (/^\d+(\.\d+)?(mg|gm|g|مجم|جم)$/.test(word)) { if (current) current.strength = word; }
      else if (/^\d+(\.\d+)?$/.test(word) || COUNT[word]) {
        const n = COUNT[word] || Number(word);
        if (n >= 100 && current) current.strength = String(n); else if (current) current.qty = n; else loose = n;
      } else if (ar || (/^[a-z][a-z-]{3,}$/.test(word) && !CHATTER.has(word))) {
        current = { name: ARABIC[ar] || word[0].toUpperCase() + word.slice(1), strength: '', qty: loose || 1 }; loose = 0; medicines.push(current);
      }
    }
    return { is_prescription: false, readable: true, medicines, other: medicines.length ? '' : 'greeting' };
  }
  const PHOTOS = {
    clear: { is_prescription: true, readable: true, medicines: [{ name: 'Augmentin', strength: '1 g', qty: 1 }, { name: 'Brufen', strength: '400 mg', qty: 1 }], other: '' },
    blurry: { is_prescription: true, readable: true, medicines: [{ name: 'Concor', strength: '5 mg', qty: 1 }, { name: '', strength: '', qty: 1 }], other: '' },
  };

  /* ---------- node runner ---------- */
  async function run(key, start, startItems, world) {
    const wf = DATA[key], nodes = Object.fromEntries(wf.nodes.map(n => [n.name, n]));
    const done = {}, trace = [], $now = luxon(world.now);
    class SimDate extends Date { constructor(...a) { a.length ? super(...a) : super(world.now); } }
    const wrap = (items, i = 0) => ({ all: () => items, first: () => items[0], item: items[i] });
    const scope = (items, i) => [name => { if (!done[name]) throw new Error(`Referenced node "${name}" is unexecuted`); return wrap(done[name], i); }, items[i]?.json ?? {}, wrap(items, i), $now, i, SimDate];
    const ARGS = ['$', '$json', '$input', '$now', '$itemIndex', 'Date'];
    const expr = (code, items, i) => new Function(...ARGS, `return (${code})`)(...scope(items, i));
    const ev = (v, items, i = 0) => {
      if (typeof v !== 'string' || v[0] !== '=') return v;
      const parts = v.slice(1).match(/\{\{[\s\S]*?\}\}(?!\})/g) || [];
      if (parts.length === 1 && v.slice(1).trim() === parts[0]) return expr(parts[0].slice(2, -2), items, i);
      return parts.reduce((s, p) => s.replace(p, () => String(expr(p.slice(2, -2), items, i))), v.slice(1));
    };
    const test = (c, items, i) => { const a = ev(c.leftValue, items, i); return c.operator.operation === 'notEmpty' ? a !== '' && a != null : a === c.rightValue; };

    function sheet(n, items, fx) {
      const p = n.parameters, tab = p.sheetName.value, rows = world.tables[tab];
      if (!p.operation) {
        fx.push({ kind: 'read', tab });
        const hits = items.flatMap((_, i) => rows.map((r, k) => ({ json: { ...clone(r), row_number: k + 2 } }))
          .filter(({ json }) => (p.filtersUI?.values || []).every(f => String(json[f.lookupColumn]) === String(ev(f.lookupValue, items, i)))));
        return hits.length || !n.alwaysOutputData ? hits : [{ json: {} }];
      }
      return items.map((_, i) => {
        const row = Object.fromEntries(Object.entries(p.columns.value).map(([k, v]) => [k, ev(v, items, i)]));
        if (p.operation === 'append') rows.push(clone(row));
        else {
          const col = p.columns.matchingColumns[0];
          const at = col === 'row_number' ? row.row_number - 2 : rows.findIndex(r => String(r[col]) === String(row[col])); // like n8n: first match only
          if (rows[at]) { const { row_number, ...rest } = row; Object.assign(rows[at], clone(rest)); }
          fx.push({ kind: 'write', tab, row: at, rows: clone(rows) });
          return { json: row };
        }
        fx.push({ kind: 'write', tab, row: rows.length - 1, rows: clone(rows) });
        return { json: row };
      });
    }

    async function exec(n, items, fx) {
      const p = n.parameters, type = n.type.split('.').pop();
      const each = f => items.map((_, i) => ({ json: f(i) }));
      switch (type) {
        case 'code': {
          const helpers = { getBinaryDataBuffer: async i => ({ toString: () => items[i].binary.data.data }) };
          return [(await new AsyncFunction(...ARGS, p.jsCode).apply({ helpers }, scope(items, 0))) || []];
        }
        case 'googleSheets': return [sheet(n, items, fx)];
        case 'whatsApp':
          if (world.waDown) throw new Error('401 - Error validating access token: Session has expired');
          if (p.resource === 'media') return [each(i => ({ url: 'photo:' + ev(p.mediaGetId, items, i) }))];
          return [each(i => { const to = ev(p.recipientPhoneNumber, items, i), text = ev(p.textBody, items, i); fx.push({ kind: 'whatsapp', to, text }); return { messages: [{ id: 'wamid.demo' }], to, text }; })];
        case 'httpRequest': {
          if (!p.method) return [items.map((_, i) => ({ json: {}, binary: { data: { mimeType: 'image/jpeg', data: ev(p.url, items, i).slice(6) } } }))];
          if (world.aiDown) throw new Error('429 - You exceeded your current quota');
          const { parts } = JSON.parse(ev(p.jsonBody, items)).contents[0], photo = parts[1]?.inline_data.data;
          const ai = photo ? PHOTOS[photo] : readMessage(parts[0].text.match(/<<<([\s\S]*)>>>/)[1]);
          return [each(() => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(ai) }] } }] }))];
        }
        case 'telegram':
          if (p.resource === 'callback') return [each(i => { const text = ev(p.additionalFields.text, items, i); fx.push({ kind: 'toast', text }); return { ok: true }; })];
          if (p.operation === 'editMessageText') return [each(i => { const id = ev(p.messageId, items, i), text = ev(p.text, items, i); fx.push({ kind: 'edit', id, text }); return { message_id: id, text }; })];
          return [each(i => {
            const text = ev(p.text, items, i), id = world.nextMessage++;
            const buttons = (p.inlineKeyboard?.rows || []).flatMap(r => r.row.buttons).map(b => ({ text: ev(b.text, items, i), data: ev(b.additionalFields.callback_data, items, i) }));
            fx.push({ kind: 'telegram', id, text, buttons }); return { message_id: id, text };
          })];
        case 'gmail': return [each(i => { const subject = ev(p.subject, items, i), text = ev(p.message, items, i); fx.push({ kind: 'mail', subject, text }); return { id: 'mail', subject }; })];
        case 'switch': {
          const outs = [...p.rules.values.map(() => []), []];
          items.forEach((it, i) => { const r = p.rules.values.findIndex(v => v.conditions.conditions.every(c => test(c, items, i))); outs.at(r).push(it); });
          return outs;
        }
        case 'if': { const outs = [[], []]; items.forEach((it, i) => outs[p.conditions.conditions.every(c => test(c, items, i)) ? 0 : 1].push(it)); return outs; }
        default: return [items]; // triggers
      }
    }

    let stopped = false;
    async function step(name, input) {
      if (stopped) return;
      const n = nodes[name], fx = [], items = n.executeOnce ? input.slice(0, 1) : input;
      let outs, failed = null;
      try { outs = await exec(n, items, fx); }
      catch (e) {
        failed = e.message;
        if (n.onError === 'continueRegularOutput') outs = [[{ json: { error: e.message } }]];
        else if (n.onError === 'continueErrorOutput') outs = [[], [{ json: { ...items[0].json, error: e.message } }]];
      }
      const entry = { wf: key, node: name, fx, error: failed, next: [], out: (outs || []).find(o => o?.length)?.map(i => i.json) || [] };
      trace.push(entry);
      if (!outs) {
        stopped = true;
        if (key === 'w1') trace.push(...await run('w2', 'Error Trigger', [{ json: { execution: { lastNodeExecuted: name, error: { message: failed }, url: 'https://YOUR-N8N-DOMAIN/workflow/1/executions/57' }, workflow: { name: wf.name } } }], world));
        return;
      }
      done[name] = outs.find(o => o?.length) || [];
      // n8n finishes one branch before the next one, topmost first
      const next = outs.flatMap((o, i) => o?.length ? (wf.connections[name]?.main?.[i] || []).map(c => [c.node, o]) : []).sort((a, b) => nodes[a[0]].position[1] - nodes[b[0]].position[1]);
      entry.next = next.map(([c]) => c);
      for (const [c, o] of next) await step(c, o);
    }
    await step(start, startItems);
    return trace;
  }

  /* ---------- the ways in ---------- */
  const CUSTOMER = { wa_id: '201000000000', profile: { name: 'Mona' } };
  const incoming = value => [{ json: { messaging_product: 'whatsapp', metadata: { phone_number_id: 'DEMO' }, ...value } }];
  const message = m => incoming({ contacts: [CUSTOMER], messages: [{ from: CUSTOMER.wa_id, id: 'wamid.in', ...m }] });
  globalThis.Dawaa = {
    createWorld, cairo, readMessage, HOUR,
    text: (world, body) => run('w1', 'WhatsApp Trigger', message({ type: 'text', text: { body } }), world),
    photo: (world, id) => run('w1', 'WhatsApp Trigger', message({ type: 'image', image: { id } }), world),
    receipt: world => run('w1', 'WhatsApp Trigger', incoming({ statuses: [{ id: 'wamid.demo', status: 'read' }] }), world),
    press: (world, card, data) => run('w1', 'Telegram Trigger', [{ json: { callback_query: { id: 'q1', data, from: { first_name: 'Dr. Sara' }, message: { message_id: card.id, text: card.text, chat: { id: 1 } } } } }], world),
    expiry: world => run('w2', 'Every 15 Minutes', [{ json: {} }], world),
    reorder: world => run('w2', 'Every Day 22:00', [{ json: {} }], world),
  };
})();
