// Runs the real workflow files through the demo engine.  node --test tests/scenarios.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../assets/data.js';
import '../assets/engine.js';
import '../assets/scenarios.js';
const D = globalThis.Dawaa, all = globalThis.DAWAA_SCENARIOS.flatMap(g => g.items);
const played = new Set();

async function play(steps, id) {
  if (id) played.add(id);
  const world = D.createWorld(), out = [];
  let card;
  for (const st of steps) {
    Object.assign(world, st.set); world.now += (st.wait || 0) * D.HOUR;
    const trace = st.text ? await D.text(world, st.text) : st.photo ? await D.photo(world, st.photo) : st.receipt ? await D.receipt(world)
      : st.press ? await D.press(world, card, card.buttons.find(b => b.data.includes(st.press)).data) : st.expiry ? await D.expiry(world) : await D.reorder(world);
    const fx = trace.flatMap(t => t.fx), of = k => fx.filter(f => f.kind === k);
    card = of('telegram').find(f => f.buttons.length) || card;
    out.push({ nodes: trace.map(t => t.node), wa: of('whatsapp').map(f => f.text), to: of('whatsapp').map(f => f.to), tg: of('telegram'), toast: of('toast')[0]?.text, edits: of('edit'), mail: of('mail'),
      rows: structuredClone(world.tables.Reservations), errors: structuredClone(world.tables.Errors), stock: Object.fromEntries(world.tables.Catalog.map(c => [c.name, c.stock])) });
  }
  return out;
}
const scenario = id => play(all.find(s => s.id === id).steps, id);
const statuses = r => r.rows.map(x => x.status);
const START = Object.fromEntries(globalThis.DAWAA_DATA.catalog.map(c => [c.name, c.stock]));

test('auto: reserved, stock taken, real values in the message', async () => {
  const [r] = await scenario('auto');
  assert.deepEqual(statuses(r), ['reserved']); assert.equal(r.stock.Panadol, 30); assert.equal(r.tg.length, 0);
  assert.equal(r.wa.length, 1); assert.match(r.wa[0], /RES-\d+-0000/); assert.match(r.wa[0], /2 x Panadol = 90 EGP/); assert.match(r.wa[0], /Total 90 EGP/);
  assert.equal(r.rows[0].expires_at, '2026-11-21 16:30:00');
});
test('two: two rows, one message', async () => {
  const [r] = await scenario('two');
  assert.deepEqual(statuses(r), ['reserved', 'reserved']); assert.equal(r.wa.length, 1); assert.match(r.wa[0], /Total 105 EGP/);
  assert.equal(r.stock.Antinal, 48); assert.equal(r.stock.Panadol, 31);
});
test('photo: read and reserved', async () => {
  const [r] = await scenario('photo');
  assert.ok(r.nodes.includes('Fetch Photo')); assert.deepEqual(r.rows.map(x => x.name), ['Augmentin', 'Brufen']); assert.match(r.wa[0], /Total 247 EGP/);
});
test('typo: waits for approval, then takes stock', async () => {
  const [a, b] = await scenario('typo');
  assert.deepEqual(statuses(a), ['pending_pharmacist']); assert.deepEqual(a.stock, START); assert.equal(a.tg.length, 1); assert.match(a.tg[0].text, /Pandol.*Panadol/);
  assert.deepEqual(statuses(b), ['reserved']); assert.equal(b.rows[0].pharmacist, 'Dr. Sara'); assert.equal(b.stock.Panadol, 31); assert.equal(b.toast, 'Approved');
  assert.match(b.edits[0].text, /تمت الموافقة/); assert.match(b.wa[0], /Total 45 EGP/);
});
test('controlled: rejected, stock untouched', async () => {
  const [a, b] = await scenario('controlled');
  assert.match(a.tg[0].text, /controlled/); assert.deepEqual(statuses(b), ['rejected']); assert.deepEqual(b.stock, START); assert.match(b.wa[0], /could not approve/); assert.match(b.edits[0].text, /تم الرفض/);
});
test('strength: another dose is never reserved silently', async () => {
  const [a] = await scenario('strength');
  assert.deepEqual(statuses(a), ['pending_pharmacist']); assert.match(a.tg[0].text, /1000.*500 mg/);
});
test('the same dose written another way is accepted', async () => {
  for (const t of ['Augmentin 1000', 'Augmentin 1g', 'Augmentin 1000mg', 'Panadol 0.5g']) assert.deepEqual(statuses((await play([{ text: t }]))[0]), ['reserved'], t);
});
test('sold-out: alternatives shown, approval refused, still rejectable', async () => {
  const [a, b, c] = await scenario('sold-out');
  assert.match(a.tg[0].text, /Glucophage/);
  assert.match(b.toast, /Not enough stock/); assert.equal(b.edits.length, 0); assert.equal(b.wa.length, 0); assert.deepEqual(statuses(b), ['pending_pharmacist']);
  assert.deepEqual(statuses(c), ['rejected']);
});
test('too-many: goes to the pharmacist', async () => {
  const [r] = await scenario('too-many');
  assert.deepEqual(statuses(r), ['pending_pharmacist']); assert.match(r.tg[0].text, /المطلوب 20 والمتاح 8/); assert.deepEqual(r.stock, START);
});
test('one medicine split over two lines counts as one quantity', async () => {
  const [r] = await play([{ text: 'Brufen 5 and Brufen 5' }]);
  assert.deepEqual(statuses(r), ['pending_pharmacist', 'pending_pharmacist']); assert.deepEqual(r.errors, []);
});
test('mixed: one card, both rows decided together', async () => {
  const [a, b] = await scenario('mixed');
  assert.deepEqual(statuses(a), ['pending_pharmacist', 'pending_pharmacist']); assert.equal(a.tg.length, 1); assert.equal(a.wa.length, 1);
  assert.deepEqual(statuses(b), ['reserved', 'reserved']); assert.equal(b.stock.Panadol, 30); assert.equal(b.stock.Xanax, 4); assert.equal(b.wa.length, 1);
});
test('blurry: an unreadable name is not guessed', async () => {
  const [r] = await scenario('blurry');
  assert.equal(r.rows[1].name, '(غير مقروء)'); assert.deepEqual(statuses(r), ['pending_pharmacist', 'pending_pharmacist']);
});
test('a line outside the catalog cannot be approved', async () => {
  const [a, b] = await play([{ photo: 'blurry' }, { press: 'approve' }]);
  assert.match(b.toast, /Not in the catalog/); assert.deepEqual(b.rows, a.rows); assert.deepEqual(b.stock, START);
});
test('twice: stock is taken once', async () => {
  const [, b, c] = await scenario('twice');
  assert.equal(b.stock.Panadol, 29); assert.equal(c.stock.Panadol, 29); assert.match(c.toast, /Already decided/); assert.equal(c.wa.length, 0);
});
test('hello: asks for a name, writes nothing', async () => {
  const [r] = await scenario('hello');
  assert.match(r.wa[0], /name of medicine/); assert.deepEqual(r.to, ['201000000000']); assert.equal(r.rows.length, 0);
});
test('receipt: ignored', async () => assert.deepEqual((await scenario('receipt'))[0].nodes, ['WhatsApp Trigger', 'Normalize Message']));
test('expiry: every row expires, stock returns exactly once', async () => {
  const [a, b, c] = await scenario('expiry');
  assert.equal(a.stock.Antinal, 47); assert.deepEqual(statuses(b), ['expired', 'expired']); assert.deepEqual(b.stock, START);
  assert.equal(b.wa.length, 2); assert.match(b.wa[0], /Panadol/); assert.match(b.wa[1], /Antinal/); assert.doesNotMatch(b.wa.join(), /undefined/);
  assert.deepEqual(c.stock, START); assert.equal(c.wa.length, 0);
});
test('a reservation that is still valid is left alone', async () => {
  const [a, b] = await play([{ text: 'Panadol 2' }, { wait: 1, expiry: true }]);
  assert.deepEqual(b.rows, a.rows); assert.deepEqual(b.stock, a.stock); assert.equal(b.wa.length, 0);
});
test('reorder: Telegram and email', async () => {
  const [r] = await scenario('reorder');
  assert.match(r.tg[0].text, /Brufen/); assert.match(r.tg[0].text, /Cidophage/); assert.doesNotMatch(r.tg[0].text, /Panadol/); assert.match(r.mail[0].subject, /2026-11-21/);
});
test('ai-down: pharmacist alerted, customer answered', async () => {
  const [r] = await scenario('ai-down');
  assert.match(r.tg[0].text, /محتاجة كونكور 5/); assert.equal(r.wa.length, 1); assert.equal(r.rows.length, 0);
});
test('token: logged, alerted and emailed', async () => {
  const [r] = await scenario('token');
  assert.equal(r.errors[0].type, 'auth'); assert.equal(r.errors[0].node, 'Confirm Reservation'); assert.match(r.tg[0].text, /🚨/); assert.match(r.mail[0].subject, /CRITICAL/);
});
test('no message ever contains undefined or NaN', async () => {
  for (const s of all) for (const r of await play(s.steps)) assert.doesNotMatch(JSON.stringify([r.wa, r.tg, r.edits, r.toast, r.mail, r.rows, r.stock]), /undefined|NaN/, s.id);
});
test('workflow files hold no private data', () => {
  for (const f of ['dawaa-main.json', 'dawaa-errors-and-schedules.json']) {
    const s = fs.readFileSync(new URL('../workflows/' + f, import.meta.url), 'utf8');
    assert.doesNotMatch(s, /[\w.+-]+@[\w-]+\.\w+|ngrok|docs\.google\.com|AIza|gsk_|"credentials"|"webhookId"|"\d{6,}"/);
  }
});
test('every scenario on the page is tested', () => assert.deepEqual(all.map(s => s.id).filter(id => !played.has(id)), []));
