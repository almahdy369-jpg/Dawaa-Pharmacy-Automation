{
const REPO = 'https://github.com/almahdy369-jpg/Dawaa-Pharmacy-Automation';
const D = Dawaa, DATA = DAWAA_DATA, GROUPS = DAWAA_SCENARIOS, ALL = GROUPS.flatMap(g => g.items);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); Object.assign(e, props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ?scenario=typo picks one, ?lang=ar the language, ?theme=dark the mode, ?still jumps to the end state */
const query = new URLSearchParams(location.search);
let lang = 'en';
const t = (en, ar) => lang === 'ar' ? ar : en, L = o => o[lang];

const CHIPS = ['عايزة بنادول 500 علبتين', 'Pandol 1', 'Xanax 1', 'Panadol 1000mg', 'سيدوفاج 850', 'Antinal 2 and Brufen 1', 'السلام عليكم'];
const KIND = { whatsAppTrigger: 'WhatsApp', whatsApp: 'WhatsApp', googleSheets: 'Sheets', code: 'Code', switch: 'Switch', if: 'If', telegram: 'Telegram', telegramTrigger: 'Telegram', gmail: 'Gmail', scheduleTrigger: 'Schedule', errorTrigger: 'Error' };
const kind = n => n.name === 'AI Read Request' ? 'HTTP · Gemini' : KIND[n.type.split('.').pop()] || 'HTTP';
const WF = {
  w1: ['Dawaa 1 · Orders', 'dawaa-main.json', "Two flows: the customer's order on top, and the pharmacist's decision below it. Press a node to see what it does.", 'مسارين: طلب العميل فوق، وقرار الصيدلي تحته. الضغط على أي نود بيشرحها.'],
  w2: ['Dawaa 2 · Errors & schedules', 'dawaa-errors-and-schedules.json', 'Three flows: error handling, expired reservations every 15 minutes, and the 22:00 reorder list.', 'تلات مسارات: متابعة الأخطاء، الحجوزات المنتهية كل 15 دقيقة، وقايمة النواقص الساعة 10 مساءً.'],
};
const INFO = {
  'WhatsApp Trigger': ['A message reached the pharmacy number.', 'رسالة وصلت لرقم الصيدلية.'], 'Normalize Message': ['Keeps the sender, text or photo ID, and drops read receipts.', 'بياخد المرسل والنص أو رقم الصورة، ويتجاهل إشعارات القراءة.'], 'Is Photo?': ['Photo or text?', 'صورة ولا نص؟'],
  'Download media': ['Asks WhatsApp for the photo link.', 'بيطلب رابط الصورة من واتساب.'], 'Fetch Photo': ['Downloads the photo.', 'تنزيل الصورة.'], 'Prepare Prescription Read': ['Photo plus instructions: never guess a name.', 'الصورة ومعاها التعليمات: ممنوع تخمين الأسماء.'], 'Prepare Text Read': ['Text plus instructions.', 'النص ومعاه التعليمات.'],
  'AI Read Request': ['Gemini returns names, strengths and quantities as JSON. A small reader stands in for it here.', 'Gemini بيرجع الأسماء والتركيزات والأعداد كـ JSON. هنا قارئ بسيط بيقوم بدوره.'], 'Read Catalog': ['Medicines, prices and stock.', 'الأدوية والأسعار والمخزون.'],
  'Match Catalog': ['Compares name, strength and quantity with the catalog. The heart of the project.', 'مقارنة الاسم والتركيز والكمية بالكتالوج. قلب المشروع.'], 'Route Order': ['Nothing found, pharmacist, or automatic.', 'مفيش دواء، أو الصيدلي، أو تلقائي.'], 'Nothing Found Reply': ['Asks for a name or a clear photo.', 'بيطلب اسم الدواء أو صورة واضحة.'],
  'One Row Per Medicine': ['One sheet row per medicine, under one reservation number.', 'صف لكل دواء تحت رقم حجز واحد.'], 'Save Reservation Lines': ['Adds them to Reservations.', 'إضافتهم في Reservations.'], 'Needs Pharmacist?': ['Does any medicine need a person?', 'فيه دواء محتاج مراجعة؟'], 'Ask Pharmacist': ['One card for the whole order, with two buttons.', 'كارت واحد للطلب كله ومعاه زرارين.'],
  'Tell Customer: In Review': ['The customer knows somebody is looking at it.', 'العميل يعرف إن طلبه بيتراجع.'], 'New Stock': ['Works out the new stock, never below zero.', 'حساب المخزون الجديد، وعمره ما ينزل تحت الصفر.'], 'Take Stock (Auto)': ['Updates the catalog.', 'تحديث الكتالوج.'], 'Confirm Reservation': ['Number, items, total and the two-hour limit.', 'الرقم والأدوية والإجمالي ومهلة الساعتين.'], 'Alert: AI Failed': ['Gives the raw message to the pharmacist.', 'بيوصل الرسالة زي ما هي للصيدلي.'],
  'Telegram Trigger': ['The pharmacist pressed a button.', 'الصيدلي ضغط على زرار.'], 'Parse Decision': ['Reads the decision and reservation number.', 'قراءة القرار ورقم الحجز.'], 'Find Pending Lines': ['Rows still waiting under that number.', 'الصفوف اللي لسه مستنية بالرقم ده.'], 'Read Catalog (Decision)': ['Stock at this moment.', 'المخزون في اللحظة دي.'], 'Apply Decision': ['Refuses double presses and short stock.', 'بيرفض الضغطة المكررة والمخزون الناقص.'],
  'Answer Pharmacist': ['The pop-up the pharmacist sees.', 'الرسالة اللي بتظهر للصيدلي.'], 'Line Updates': ['New status for every row of the order.', 'حالة جديدة لكل صفوف الطلب.'], 'Update Lines': ['Updates each row by its row number.', 'تحديث كل صف برقمه.'], 'Decision OK?': ['Approved or rejected?', 'موافقة ولا رفض؟'], 'Stock Rows': ['One row per medicine.', 'صف لكل دواء.'], 'Take Stock (Approved)': ['Takes the approved quantity.', 'خصم الكمية اللي اتوافق عليها.'], 'Tell Customer: Approved': ['Confirms to the customer.', 'تأكيد للعميل.'], 'Tell Customer: Rejected': ['Apologises and points to the pharmacy.', 'اعتذار وتوجيه للصيدلية.'], 'Mark Message Done': ['Closes the card, with who decided.', 'بيقفل الكارت ويكتب مين قرر.'],
  'Error Trigger': ['Starts when Dawaa 1 fails.', 'بيشتغل لما Dawaa 1 يفشل.'], 'Classify Error': ['Login, rate limit, network, data, AI or settings.', 'دخول، حد استخدام، شبكة، بيانات، AI، أو إعدادات.'], 'Log Error': ['Logs it. The alert goes out even if the sheet is down.', 'تسجيل الخطأ، والتنبيه بيكمل حتى لو الشيت واقع.'], 'Alert Team': ['Telegram alert.', 'تنبيه تليجرام.'], 'Critical?': ['Critical errors also go by email.', 'الأخطاء الحرجة بتروح بالإيميل كمان.'], 'Email Critical Error': ['The email.', 'الإيميل.'],
  'Every 15 Minutes': ['The check runs all day.', 'الفحص شغال طول اليوم.'], 'Read Reservations': ['Only the reserved rows.', 'الصفوف المحجوزة بس.'], 'Expired Lines': ['Older than two hours. If there are none, the run stops.', 'اللي عدّى عليها ساعتين. لو مفيش، التشغيل بيقف.'], 'Mark Expired': ['status = expired.', 'status = expired.'], 'Restock Totals': ['Adds the quantities up per medicine.', 'جمع الكميات لكل دواء.'], 'Return Stock': ['Back on the shelf.', 'رجوع الكمية للمخزون.'], 'Tell Customer: Expired': ['Invites the customer to reserve again.', 'دعوة العميل يحجز تاني.'],
  'Every Day 22:00': ['Every night, Cairo time.', 'كل ليلة بتوقيت القاهرة.'], 'Read Stock': ['The whole catalog.', 'الكتالوج كله.'], 'Find Low Stock': ['At or below the reorder level.', 'وصل لحد إعادة الطلب أو أقل.'], 'Post Reorder List': ['To the pharmacist.', 'للصيدلي.'], 'Email Purchasing': ['To purchasing.', 'للمشتريات.'],
};

/* ---------- state ---------- */
let world, token = 0, skip = false, playing = null, stepNo = 0, card = null, state = 'idle';
let sheetTab = 'Catalog', hit = null, shown = {}, wfTab = 'w1', picked = null, runs = { w1: {}, w2: {} };
const sleep = async (ms, id) => { for (let left = calm ? ms / 2 : ms; left > 0 && !skip && id === token; left -= 40) await new Promise(r => setTimeout(r, 40)); };
const snapshot = () => { shown = structuredClone(world.tables); $('#time').textContent = D.cairo(world.now).slice(0, 16); drawPills(); };

/* ---------- chats ---------- */
function put(host, node) { $(host + ' .hintbox')?.remove(); $(host).append(node); $(host).scrollTop = node.offsetHeight > $(host).clientHeight - 40 ? node.offsetTop - $(host).offsetTop - 10 : 1e6; return node; }
const bubble = (cls, text) => put('#wa', el('div', { className: 'b ' + cls, textContent: text }));
function prescription(id) {
  const lines = id === 'clear' ? ['Augmentin 1 g', '1 box', 'Brufen 400 mg', '1 box'] : ['Concor 5 mg', '1 box', 'M~~n~~', '1 box'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 150"><rect width="190" height="150" fill="#fffdf6"/><text x="14" y="34" font-family="Georgia,serif" font-size="26" fill="#0d4f47">Rx</text><path d="M14 44h162" stroke="#cfe1d9"/>${lines.map((l, i) => `<text x="${i % 2 ? 30 : 18}" y="${66 + i * 22}" font-family="Segoe Script,Comic Sans MS,cursive" font-size="${i % 2 ? 11 : 15}" fill="#23355e" ${id === 'blurry' && i === 2 ? 'filter="url(#f)"' : ''}>${l}</text>`).join('')}<defs><filter id="f"><feGaussianBlur stdDeviation="2.600"/></filter></defs></svg>`;
  const img = el('img', { className: 'rx', alt: id === 'clear' ? t('Prescription: Augmentin 1 g, Brufen 400 mg', 'روشتة: Augmentin 1 g و Brufen 400 mg') : t('Prescription: Concor 5 mg and one unreadable name', 'روشتة: Concor 5 mg واسم مش مقروء'), src: 'data:image/svg+xml,' + encodeURIComponent(svg) });
  put('#wa', el('div', { className: 'b me' }, img));
}
function tgCard(f) {
  const c = el('div', { className: 'b card' }, el('p', { textContent: f.text })); c.dataset.id = f.id;
  if (f.buttons?.length) { card = f; c.append(el('div', {}, ...f.buttons.map(b => el('button', { type: 'button', textContent: b.text, onclick: () => freely({ data: b.data, card: f }) })))); }
  put('#tg', c);
}
let toastTimer;
function toast(text) { const e = $('#toast'); e.textContent = text; e.hidden = false; clearTimeout(toastTimer); if (!query.has('still')) toastTimer = setTimeout(() => { e.hidden = true; }, 4500); }
const hint = (host, en, ar) => { const p = el('p', { className: 'hintbox', textContent: t(en, ar) }); p.dataset.hint = JSON.stringify([en, ar]); $(host).replaceChildren(p); };
function hints() {
  hint('#wa', 'Type an order, press a suggestion, or send a sample prescription.', 'اكتب طلب، أو اختار رسالة جاهزة، أو ابعت روشتة تجريبية.');
  hint('#tg', 'Doubtful orders arrive here with two buttons. They work: press one.', 'الطلبات اللي فيها شك بتوصل هنا بزرارين، والزراير شغالة.');
  hint('#mail', 'No email yet.', 'مفيش إيميلات لسه.');
}

/* ---------- pills and sheet ---------- */
function drawPills() {
  $('#blister').replaceChildren(...shown.Catalog.map(c => el('button', { type: 'button', className: 'pill-btn' + (c.stock > 0 ? '' : ' out'), onclick: () => { $('#demo').scrollIntoView(); freely({ text: `${c.name} ${c.strength} x1` }); } },
    el('i'), el('b', { textContent: c.name }), el('span', { textContent: c.stock > 0 ? t(`${c.strength} · ${c.stock} left`, `\u2066${c.strength}\u2069 · متاح ${c.stock}`) : t('sold out', 'خلصان') }))));
}
function tabs(host, list, current, choose) {
  $(host).replaceChildren(...list.map(([k, label]) => { const b = el('button', { type: 'button', textContent: label, onclick: () => choose(k) }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === current); return b; }));
}
function drawSheet(tab = sheetTab) {
  sheetTab = tab; tabs('#sheetTabs', ['Catalog', 'Reservations', 'Errors'].map(s => [s, s]), tab, drawSheet);
  const rows = shown[tab];
  if (!rows.length) return $('#grid').replaceChildren(el('p', { className: 'hintbox', textContent: t('No rows yet.', 'مفيش صفوف لسه.') }));
  const all = Object.keys(rows[0]), cols = tab === 'Reservations' ? ['name', 'qty', 'total_egp', 'status', 'expires_at', 'pharmacist', 'note', 'res_id', 'customer_name'] : all;
  $('#grid').replaceChildren(el('table', {}, el('thead', {}, el('tr', {}, ...cols.map(c => el('th', { textContent: c })))), el('tbody', {}, ...rows.map((r, i) => el('tr', { className: hit?.tab === tab && hit.row === i ? 'hit' : '' }, ...cols.map(c => el('td', { textContent: r[c], title: String(r[c]) })))))));
  const row = $('#grid tr.hit'); $('#grid').scrollTop = row ? row.offsetTop - 80 : 0;
}

/* ---------- log ---------- */
function summary(e) {
  if (e.error) return e.error;
  const o = e.out[0] || {}, f = k => e.fx.find(x => x.kind === k);
  switch (e.node) {
    case 'Normalize Message': return e.out.length ? (o.text ? `"${o.text}"` : 'photo') : 'read receipt, run stops';
    case 'AI Read Request': return JSON.parse(o.candidates[0].content.parts[0].text).medicines.map(m => `${m.qty}× ${m.name || '(unreadable)'} ${m.strength}`.trim()).join(', ') || 'no medicine named';
    case 'Match Catalog': return o.nothing ? 'no medicine found' : o.need_pharmacist ? 'needs the pharmacist' : 'all clear';
    case 'Apply Decision': return o.ok ? o.status : 'refused, nothing changes';
    case 'Line Updates': return e.out.length ? `${e.out.length} row(s)` : 'nothing to change, run stops';
    case 'Expired Lines': return e.out.length ? `${e.out.length} expired` : 'none expired, run stops';
    case 'Classify Error': return `${o.type} · ${o.severity}`;
    case 'Restock Totals': return e.out.map(r => `${r.sku} +${r.returned}`).join(', ');
  }
  if (f('write')) return `${e.fx.length} row(s) in ${f('write').tab}`;
  if (f('read')) return `${f('read').tab}: ${e.out.length} row(s)`;
  if (f('whatsapp')) return 'sent to the customer'; if (f('telegram')) return 'sent to Telegram'; if (f('mail')) return 'emailed'; if (f('toast')) return f('toast').text; if (f('edit')) return 'card closed';
  return '';
}
function pretty(e) { // values are isolated, so Arabic text doesn't reorder the JSON around it
  const ai = e.out[0]?.candidates?.[0]?.content?.parts?.[0]?.text, pre = el('pre');
  for (const line of JSON.stringify(ai ? JSON.parse(ai) : e.out.length > 1 ? e.out.slice(0, 3) : e.out[0] ?? null, null, 2).split('\n')) {
    const m = line.match(/^(\s*(?:"[^"]+": )?)"(.*)"(,?)$/);
    if (m) pre.append(m[1] + '"', el('bdi', { textContent: m[2].replace(/\\n/g, '\n') }), '"' + m[3] + '\n'); else pre.append(line + '\n');
  }
  return pre;
}
function logLine(e) {
  const s = summary(e), li = el('li', { className: e.error ? 'err' : /Trigger|^Every/.test(e.node) ? 'start' : e.fx.some(f => f.kind === 'write') ? 'write' : '' });
  const b = el('button', { type: 'button', title: t('Show output', 'عرض الناتج'), onclick: () => { const p = li.querySelector('pre'); p ? p.remove() : li.append(pretty(e)); } }, el('b', { textContent: e.node }));
  if (s) b.append(' · ', el('bdi', { textContent: s }));
  li.append(b); $('#log').append(li); $('#log').scrollTop = 1e6;
}
function drawState(s = state) { state = s; const p = $('#state'); p.className = 'pill' + (s === 'ok' ? ' ok' : s === 'no' ? ' no' : ''); p.textContent = { idle: t('idle', 'في الانتظار'), run: t('running…', 'شغال…'), ok: t('succeeded', 'نجح'), no: t('failed', 'فشل') }[s]; }
const logHint = () => $('#log').replaceChildren(el('li', { className: 'hint', textContent: t('Each node appears here as it runs. Press a line to see its output.', 'كل نود بتظهر هنا وهي شغالة. الضغط على السطر يعرض الناتج.') }));

/* ---------- workflow map ---------- */
const pos = {};
for (const k of ['w1', 'w2']) {
  const ys = [...new Set(DATA[k].nodes.map(n => n.position[1]))].sort((a, b) => a - b);
  let y = 22; const at = {}; ys.forEach((v, i) => { if (i) y += Math.max(34, Math.min(96, (v - ys[i - 1]) * .62)); at[v] = y; });
  for (const n of DATA[k].nodes) pos[k + n.name] = [n.position[0] / 224 * 176 + 20, at[n.position[1]]];
}
const node = name => $(`.n[data-n="${CSS.escape(name)}"]`);
function drawMap(k = wfTab) {
  if (k !== wfTab) picked = null;
  wfTab = k; tabs('#wfTabs', Object.keys(WF).map(x => [x, WF[x][0]]), k, x => { drawMap(x); $('#map').scrollTo(0, 0); });
  const ns = DATA[k].nodes, wires = Object.entries(DATA[k].connections).flatMap(([a, { main }]) => main.flat().map(c => [a, c.node]));
  const W = Math.max(...ns.map(n => pos[k + n.name][0])) + 170, H = Math.max(...ns.map(n => pos[k + n.name][1])) + 80, NS = 'http://www.w3.org/2000/svg';
  const c = el('div', { id: 'canvas' }), s = document.createElementNS(NS, 'svg'); c.style.cssText = `width:${W}px;height:${H}px`; s.setAttribute('width', W); s.setAttribute('height', H);
  for (const [a, b] of wires) {
    const [x1, y1] = pos[k + a], [x2, y2] = pos[k + b], p = document.createElementNS(NS, 'path'), m = Math.max(14, (x2 - x1 - 146) / 2);
    p.setAttribute('d', `M${x1 + 146} ${y1 + 26}C${x1 + 146 + m} ${y1 + 26} ${x2 - m} ${y2 + 26} ${x2} ${y2 + 26}`); p.dataset.e = a + '>' + b; s.append(p);
  }
  c.append(s, ...ns.map(n => { const b = el('button', { type: 'button', className: 'n', onclick: () => pick(n.name) }, n.name, el('small', { textContent: kind(n) })), [x, y] = pos[k + n.name]; b.style.cssText = `left:${x}px;top:${y}px`; b.dataset.n = n.name; return b; }));
  $('#map').replaceChildren(c); $('#wfCount').textContent = `${ns.length} nodes · ${wires.length} connections`; $('#wfFile').href = 'workflows/' + WF[k][1];
  for (const name in runs[k]) light(k, name);
  pick(picked);
}
function pick(name) {
  picked = name; $$('.n.pick').forEach(n => n.classList.remove('pick'));
  if (!name) return $('#wfText').replaceChildren(WF[wfTab][lang === 'ar' ? 3 : 2]);
  node(name)?.classList.add('pick'); $('#wfText').replaceChildren(el('b', { textContent: name }), ' · ' + t(...INFO[name]));
}
function light(k, name) {
  if (k !== wfTab) return; const e = runs[k][name]; node(name).classList.add(e.error ? 'err' : 'lit');
  for (const n of e.next) $(`path[data-e="${CSS.escape(name + '>' + n)}"]`)?.classList.add('lit');
}

/* ---------- playing a run ---------- */
function apply(e) {
  for (const f of e.fx) {
    if (f.kind === 'write') { shown[f.tab] = f.rows; hit = { tab: f.tab, row: f.row }; drawSheet(f.tab); drawPills(); }
    if (f.kind === 'whatsapp') { $('.typing')?.remove(); bubble('bot', f.text); }
    if (f.kind === 'telegram') tgCard(f);
    if (f.kind === 'edit') { const c = $(`.card[data-id="${f.id}"]`); if (c) { c.replaceChildren(el('p', { textContent: f.text })); $('#tg').scrollTop = 1e6; } }
    if (f.kind === 'toast') toast(f.text);
    if (f.kind === 'mail') put('#mail', el('p', { textContent: '✉️ ' + f.subject }));
  }
}
async function animate(trace, id) {
  runs = { w1: {}, w2: {} }; picked = null; $('#log').replaceChildren(); drawState('run'); drawMap(trace[0].wf);
  for (const e of trace) {
    if (id !== token) return;
    if (e.wf !== wfTab) { $('#log').append(el('li', { className: 'wf', textContent: '→ ' + WF[e.wf][0] })); drawMap(e.wf); }
    runs[e.wf][e.node] = e; logLine(e); light(e.wf, e.node); apply(e);
    await sleep(e.node === 'AI Read Request' ? 520 : e.fx.some(f => f.kind !== 'read') ? 400 : 170, id);
  }
  if (id !== token) return;
  $('.typing')?.remove(); const bad = trace.some(e => e.error && e.wf === 'w1' && !e.next.length);
  drawState(bad ? 'no' : 'ok'); if (bad) bubble('sys bad', t('The confirmation was not delivered', 'رسالة التأكيد ماوصلتش'));
}
async function act(st, id) {
  Object.assign(world, st.set); if (st.wait) { world.now += st.wait * D.HOUR; bubble('sys', t('Time passes…', 'الوقت بيعدّي…')); }
  snapshot(); $('#toast').hidden = true;
  let trace;
  if (st.text || st.photo) {
    st.text ? bubble('me', st.text) : prescription(st.photo); await sleep(400, id); if (id !== token) return;
    bubble('bot typing', '•••'); trace = await (st.text ? D.text(world, st.text) : D.photo(world, st.photo));
  } else if (st.receipt) { bubble('sys', t('WhatsApp reports: message read', 'واتساب بيبلّغ: الرسالة اتقرت')); trace = await D.receipt(world); }
  else if (st.press || st.data) { const c = st.card || card; trace = await D.press(world, c, st.data || c.buttons.find(b => b.data.includes(st.press)).data); }
  else trace = await (st.expiry ? D.expiry(world) : D.reorder(world));
  await animate(trace, id);
}
function drawCaption() {
  const c = $('#caption');
  if (!playing) return c.replaceChildren(t('Free play: order anything, then answer as the pharmacist.', 'تجربة حرة: اطلب أي دواء، وبعدها رد كأنك الصيدلي.'));
  c.replaceChildren(L(playing.about), el('span', { dir: 'ltr', textContent: `${stepNo} / ${playing.steps.length}` }));
}
function fresh() {
  world = D.createWorld(); runs = { w1: {}, w2: {} }; hit = null; picked = null; skip = false; card = null;
  hints(); logHint(); snapshot(); $('#toast').hidden = true; drawState('idle'); drawSheet('Catalog'); drawMap('w1');
}
async function play(s, still = false) {
  const id = ++token; playing = s; stepNo = 0; delete document.body.dataset.done; $('#scenario').value = s.id; fresh(); skip = still;
  for (const st of s.steps) {
    stepNo++; drawCaption(); await sleep(stepNo > 1 ? 2000 : 600, id); if (id !== token) return;
    await act(st, id); if (id !== token) return; snapshot();
  }
  document.body.dataset.done = s.id;
}
async function freely(st) {
  const id = ++token; playing = null; skip = false; $('.typing')?.remove(); $('#scenario').value = ''; snapshot(); drawSheet(); drawCaption();
  await act(st, id); if (id === token) snapshot();
}

/* ---------- language and theme ---------- */
for (const n of $$('[data-ar]')) n.dataset.en = n.textContent;
$('#msg').dataset.enPh = $('#msg').placeholder;
function setLang(l) {
  lang = l; document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  for (const n of $$('[data-ar]')) n.textContent = n.dataset[l];
  $('#msg').placeholder = $('#msg').dataset[l + 'Ph']; $('#lang').textContent = l === 'ar' ? 'English' : 'العربية'; $('#lang').lang = l === 'ar' ? 'en' : 'ar';
  $('#scenario').replaceChildren(el('option', { value: '', textContent: t('Free play', 'تجربة حرة') }), ...GROUPS.map(g => { const o = el('optgroup', { label: L(g.group) }); o.append(...g.items.map(s => el('option', { value: s.id, textContent: L(s.title) }))); return o; }));
  $('#scenario').value = playing?.id || '';
  $('#chips').replaceChildren(...[['clear', t('📷 Prescription', '📷 روشتة')], ['blurry', t('📷 Blurry one', '📷 روشتة مش واضحة')]].map(([p, x]) => el('button', { type: 'button', textContent: x, onclick: () => freely({ photo: p }) })), ...CHIPS.map(c => el('button', { type: 'button', dir: 'auto', textContent: c, onclick: () => freely({ text: c }) })));
  for (const h of $$('[data-hint]')) h.textContent = t(...JSON.parse(h.dataset.hint));
  drawState(); drawCaption(); drawPills(); drawSheet(); drawMap(); if ($('#log .hint')) logHint();
}
const root = document.documentElement, saved = (() => { try { return localStorage.getItem('dawaa-theme'); } catch { return null; } })();
root.dataset.theme = query.get('theme') || saved || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
$('#theme').onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('dawaa-theme', root.dataset.theme); } catch {} };

/* ---------- wiring ---------- */
for (const a of $$('.repo')) a.href = REPO;
$('#guide').href = REPO + '/blob/main/docs/SETUP.md';
$('#lang').onclick = () => setLang(lang === 'ar' ? 'en' : 'ar');
$('#composer').onsubmit = e => { e.preventDefault(); const v = $('#msg').value.trim(); if (v) { $('#msg').value = ''; freely({ text: v }); } };
const reset = () => { ++token; playing = null; $('#scenario').value = ''; fresh(); drawCaption(); };
$('#reset').onclick = reset;
$('#scenario').onchange = e => { const s = ALL.find(x => x.id === e.target.value); s ? play(s) : reset(); };
$('#play').onclick = () => play(playing || ALL[0]);
$('#next').onclick = () => play(ALL[(ALL.indexOf(playing) + 1) % ALL.length]);
$('#later').onclick = () => freely({ wait: 2.25, expiry: true });
$('#reorder').onclick = () => freely({ reorder: true });

fresh(); setLang(query.get('lang') || (navigator.language.startsWith('ar') ? 'ar' : 'en'));
/* the first scenario starts once the demo is on screen */
const first = ALL.find(s => s.id === query.get('scenario')) || ALL.find(s => s.id === 'typo');
const start = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { start.disconnect(); if (!playing && state === 'idle') play(first, query.has('still')); } }, { threshold: .2 });
start.observe($('.stage'));
}
