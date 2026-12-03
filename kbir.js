/* kbir.js — BIR compliance layer ng KusinaERP POS. Naka-load pagkatapos ng kpos.js.
   Hindi ito kapalit ng rehistrasyon sa BIR: ang negosyo pa rin ang magpaparehistro (RDO) at responsable sa pagsunod. */
const pxBir = () => (PX.cfg && PX.cfg.bir) || {};
const pxBirOn = () => !!pxBir().on;
const pxBirTitle = () => pxBir().title === 'OR' ? 'OFFICIAL RECEIPT' : 'SALES INVOICE';
const pxBirDoc = s => !s.stmt && pxBirOn();
function pxBirHead(s) { return pxBirDoc(s) ? { t: pxBirTitle(), sub: '', no: 'Invoice No: ' } : { t: s.stmt ? 'BILLING STATEMENT' : 'ORDER SLIP / BILLING STATEMENT', sub: '(Hindi opisyal na resibo)', no: 'Slip No: ' }; }
const pxBirRe = r => r ? ' (REPRINT ' + new Date().toLocaleString('en-PH') + ')' : '';
function pxBirFoot(s, inf) {
  if (!pxBirDoc(s)) return []; const b = pxBir(), L = [], nonV = (inf && inf.vstat === 'NON-VAT') || (PX.cfg && PX.cfg.vat && PX.cfg.vat.on === false);
  if (s.buyer && (s.buyer.name || s.buyer.tin || s.buyer.address)) { L.push('Buyer: ' + (s.buyer.name || '')); if (s.buyer.tin) L.push('TIN: ' + s.buyer.tin); if (s.buyer.address) L.push('Address: ' + s.buyer.address); }
  if (b.min) L.push('MIN: ' + b.min); if (b.ackNo) L.push('BIR Acknowledgement Cert. No.: ' + b.ackNo + (b.ackDate ? ' (' + b.ackDate + ')' : ''));
  if (b.supName) L.push('POS Provider: ' + b.supName + (b.supTin ? ' TIN ' + b.supTin : '')); if (b.supAddr) L.push(b.supAddr); if (b.supAccr) L.push('Accreditation No.: ' + b.supAccr);
  if (nonV) L.push('THIS DOCUMENT IS NOT VALID FOR CLAIM OF INPUT TAX.'); return L;
}
/* ---------- Audit trail ---------- */
async function pxAudit(act, ref, d) { try { const u = pxMe(); await db.collection('pos_audit').add({ company: pxCo(), site: PX.site || '', act, ref: String(ref || ''), d: d || {}, by: String(u.email || u.name || ''), role: String(u.role || ''), term: typeof pxTerm === 'function' ? pxTerm() : 1, at: new Date().toISOString(), atMs: Date.now() }); } catch (e) {} }
/* ---------- Z / X reading ---------- */
async function pxShiftRefunds(shiftId) { const a = []; try { const s = await db.collection('pos_refunds').where('shiftId', '==', shiftId).get(); s.forEach(d => a.push(d.data())); } catch (e) {} return a; }
function pxZCalc(sales, refunds) {
  const T = pxSum(sales), R = refunds || [], z = { n: T.n, gross: pxR2(T.gross), sc: pxR2(T.sc), pwd: pxR2(T.pwd), disc: pxR2(T.disc), comp: pxR2(T.comp), svc: pxR2(T.svc), total: pxR2(T.total), modes: T.modes, vatable: 0, vatAmt: 0, exempt: pxR2(T.exm), nvat: 0, zero: 0, voidN: 0, voidAmt: 0, voidNos: [], refN: R.length, refAmt: 0, refVat: 0, refCash: 0, refNos: R.map(r => r.no), begNo: '', endNo: '' };
  let lo = Infinity, hi = -Infinity; sales.forEach(s => { const k = +s.siNo; if (k) { if (k < lo) { lo = k; z.begNo = s.no; } if (k > hi) { hi = k; z.endNo = s.no; } } if (s.status === 'void') { z.voidN++; z.voidAmt += s.total || 0; z.voidNos.push(s.no); return; } const p = s.pc || {}; z.vatable += p.vat || 0; z.vatAmt += s.vatAmt || 0; z.nvat += p.nvat || 0; });
  R.forEach(r => { z.refAmt += r.total || 0; z.refVat += r.vat || 0; if (r.method === 'cash') z.refCash += r.total || 0; });
  ['vatable', 'vatAmt', 'nvat', 'voidAmt', 'refAmt', 'refVat', 'refCash'].forEach(k => { z[k] = pxR2(z[k]); }); z.net = pxR2(z.total - z.refAmt); return z;
}
function pxZLines(Z, kind, cols) {
  cols = cols || 48; const inf = pxInfo(), L = [], dash = '-'.repeat(cols), ctr = (t, b) => L.push({ t: String(t), c: true, b: !!b }), ln = t => L.push(String(t)), lr = (a, b) => ln(pxPad(a, b, cols)), m = x => pxM(x);
  ctr(inf.legal || '', true); if (inf.trade && inf.trade !== inf.legal) ctr(inf.trade); if (inf.address) ctr(inf.address); if (inf.tin) ctr((inf.vstat === 'NON-VAT' ? 'NON-VAT Reg. TIN: ' : 'VAT Reg. TIN: ') + inf.tin); const b = pxBir(); if (b.min) ctr('MIN: ' + b.min);
  ln(dash); ctr(kind === 'Z' ? 'Z-READING' : 'X-READING', true); ln(dash);
  ln('Date/Time: ' + new Date(Z.closedAt || Date.now()).toLocaleString('en-PH')); ln('Cashier: ' + (Z.cashier || '')); ln('Terminal: ' + (Z.term || 1)); ln('Shift date: ' + (Z.date || ''));
  if (kind === 'Z') { lr('Z-Counter', String(Z.zNo)); lr('Reset Counter', String(Z.resetNo || 0)); }
  lr('Beginning Invoice No.', Z.begNo || '-'); lr('Ending Invoice No.', Z.endNo || '-'); ln(dash);
  lr('Gross Sales', m(Z.gross)); lr('Less: Senior Citizen', '-' + m(Z.sc)); lr('Less: PWD', '-' + m(Z.pwd)); lr('Less: Other Discounts', '-' + m(Z.disc)); lr('Less: Complimentary', '-' + m(Z.comp)); lr('Service Charge', m(Z.svc)); lr('NET SALES (TOTAL)', m(Z.total)); ln(dash);
  lr('VATable Sales', m(Z.vatable)); lr('VAT Amount', m(Z.vatAmt)); lr('VAT-Exempt Sales', m(Z.exempt)); lr('Zero-Rated Sales', m(Z.zero)); lr('Non-VAT Sales', m(Z.nvat)); ln(dash);
  lr('Transactions', String(Z.n)); lr('Voids (' + Z.voidN + ')', m(Z.voidAmt)); lr('Refunds/Returns (' + Z.refN + ')', m(Z.refAmt)); lr('NET OF REFUNDS', m(Z.net)); ln(dash);
  Object.keys(Z.modes || {}).forEach(k => lr((PX_MODES[k] || k).replace(/^\S+\s/, ''), m(Z.modes[k])));
  if (Z.voidNos && Z.voidNos.length) { ln(dash); ln('Void invoice no(s):'); Z.voidNos.slice(0, 20).forEach(x => ln('  ' + x)); }
  if (kind === 'Z') { ln(dash); lr('Previous Accum. Grand Total', m(Z.grandPrev)); lr('Present Accum. Grand Total', m(Z.grandNow)); ln(dash); if (Z.expectedCash != null) { lr('Cash expected', m(Z.expectedCash)); lr('Cash counted', m(Z.closeCash)); lr(Z.over >= 0 ? 'Over' : 'Short', m(Math.abs(Z.over))); } }
  else ln('(X-reading: hindi nagre-reset, hindi nagbabago ang grand total)');
  return L;
}
const pxZRows = (Z, kind) => pxZLines(Z, kind, 48).filter(x => typeof x === 'string' || !x.c).map(x => typeof x === 'string' ? x : x.t).filter(x => !/^-+$/.test(x));
function pxZHtml(Z, kind) { return `<div style="font-family:monospace;font-size:.78rem;white-space:pre-wrap;background:#f8fafc;border:1px solid #e2e8f0;border-radius:.5rem;padding:.5rem;max-height:55vh;overflow:auto;">${pxE(pxZLines(Z, kind, 48).map(x => typeof x === 'string' ? x : x.t).join('\n'))}</div>`; }
let PX_ZL = null;
function pxZPrint(kind) { if (PX_ZL) pxPrint(pxLinesHtml(pxZLines(PX_ZL, kind, 48), 48, { print: true })); }
async function pxXRead() {
  const sales = await pxShiftSales(), ref = await pxShiftRefunds(PX.shift.id), Z = Object.assign(pxZCalc(sales, ref), { cashier: PX.shift.cashier, date: PX.shift.date, term: pxTerm(), closedAt: Date.now() }); PX_ZL = Z; pxAudit('X_READ', PX.shift.id, { total: Z.total });
  const cashIn = (Z.modes.cash || 0) + (PX.shift.openCash || 0) - Z.refCash;
  pxModal(`<h3 style="margin-top:0;">📄 X-read — ${pxE(PX.shift.cashier)}</h3>${pxZHtml(Z, 'X')}<p><b>Dapat na cash sa drawer: ${pxM(cashIn)}</b></p><button class="btn btn-secondary" onclick="pxZPrint('X')">🖨️ I-print</button>`, 560);
}
async function pxShiftClose() {
  if (await pxEodBlock()) return;
  const sales = await pxShiftSales(), ref = await pxShiftRefunds(PX.shift.id), Z0 = pxZCalc(sales, ref), exp = pxR2((Z0.modes.cash || 0) + (PX.shift.openCash || 0) - Z0.refCash);
  const cnt = await pxPrompt('🔒 Z-read — bilang ng cash', { hint: 'Dapat na cash sa drawer: <b>₱' + pxM(exp) + '</b>. Bilangin ang cash at ilagay ang aktwal na halaga.', type: 'number', ph: 'aktwal na cash', ok: 'Isara ang shift' }); if (cnt === null) return; const c = pxNum(cnt);
  const cr = db.collection('pos_counters').doc(PX.site + '__Z'), sref = db.collection('pos_shifts').doc(PX.shift.id), now = new Date(); let Z;
  try {
    await db.runTransaction(async tx => {
      const d = await tx.get(cr), x = d.exists ? d.data() : { z: 0, gt: 0, reset: 0 }, zNo = (+x.z || 0) + 1, prev = pxR2(+x.gt || 0), cur = pxR2(prev + Z0.total);
      Z = Object.assign({}, Z0, { company: pxCo(), site: PX.site, siteName: (pxSite() || {}).name || '', zNo, resetNo: +x.reset || 0, grandPrev: prev, grandNow: cur, shiftId: PX.shift.id, date: PX.shift.date, cashier: PX.shift.cashier, term: pxTerm(), openedAt: PX.shift.openAt || '', closedAt: now.getTime(), at: now.toISOString(), openCash: PX.shift.openCash || 0, expectedCash: exp, closeCash: c, over: pxR2(c - exp) });
      tx.set(cr, { z: zNo, gt: cur, reset: +x.reset || 0, site: PX.site, company: pxCo() }); tx.set(db.collection('pos_zreads').doc(PX.site + '__Z' + String(zNo).padStart(6, '0')), Z);
      tx.update(sref, { status: 'closed', closeAt: now.toISOString(), closeCash: c, expectedCash: exp, over: pxR2(c - exp), zNo, summary: { n: Z0.n, gross: Z0.gross, total: Z0.total, svc: Z0.svc, modes: Z0.modes } });
    });
  } catch (e) { pxAlert('Hindi nai-Z-read: ' + e.message + '\nKailangan ng internet para sa Z-read (grand total at Z-counter). Subukan ulit.'); return; }
  PX_ZL = Z; pxAudit('Z_READ', 'Z' + Z.zNo, { total: Z.total, grandNow: Z.grandNow }); PX.shift = null; pxRender();
  pxModal(`<h3 style="margin-top:0;">🔒 Z-read #${Z.zNo} — ${pxE(Z.cashier)}</h3>${pxZHtml(Z, 'Z')}<button class="btn btn-primary" onclick="pxZPrint('Z')">🖨️ I-print ang Z-read</button>`, 560);
}
/* ---------- Void (may sariling serye) ---------- */
async function pxVoid(i) {
  const s = PX.sl[i]; if (!await pxPin('Kailangan ng PIN ng manager/admin para i-void ang transaksyon.')) return;
  const why = await pxVoidWhy('Bakit ibi-void ang ' + s.no + '?'); if (!why) return; let vn = '';
  try { const cr = db.collection('pos_counters').doc(PX.site + '__VD'); const n = await db.runTransaction(async tx => { const d = await tx.get(cr), v = (d.exists ? +d.data().n : 0) + 1; tx.set(cr, { n: v, site: PX.site }); return v; }); vn = 'VD-' + String(n).padStart(6, '0'); } catch (e) { vn = ''; }
  try { await db.collection('pos_sales').doc(s.id).update({ status: 'void', void: { by: String(pxMe().email || ''), reason: why, at: new Date().toISOString(), no: vn } }); try { await pxVchRelease(s); } catch (e) {} try { await pxGcRelease(s); await pxLoyReverse(s); } catch (e) {} try { await logSystemAction('POS_VOID', `${s.no}: ${why}`); } catch (e) {} pxAudit('VOID', s.no, { voidNo: vn, reason: why, total: s.total }); pxBody(); } catch (e) { pxAlert('Error: ' + e.message); }
}
/* ---------- Refund / Credit Memo (hiwalay na serye, may reference sa orihinal) ---------- */
async function pxRefund(i) {
  const s = PX.sl[i]; if (!s || s.status === 'void') return; if (!await pxPin('Kailangan ng PIN ng manager/admin para sa refund.')) return;
  let prev = {}; try { const q = await db.collection('pos_refunds').where('saleId', '==', s.id).get(); q.forEach(d => (d.data().items || []).forEach(l => { prev[l.id + '|' + l.price] = (prev[l.id + '|' + l.price] || 0) + l.qty; })); } catch (e) {}
  const L = (s.items || []).map((l, k) => ({ k, l, max: +(+l.qty - (prev[l.id + '|' + l.price] || 0)).toFixed(3) })).filter(x => x.max > 0); if (!L.length) { pxAlert('Na-refund na ang lahat ng item ng transaksyong ito.'); return; }
  PX_RF = { i, L }; pxModal(`<h3 style="margin-top:0;">↩️ Refund — ${pxE(s.no)}</h3>${pxHint('📖 Pumili ng item at dami na ibabalik. Bagong <b>Credit Memo (CM)</b> ang ilalabas; hindi binubura ang orihinal na invoice.')}${L.map(x => `<div style="display:flex;gap:.5rem;align-items:center;margin:.3rem 0;"><div style="flex:1;">${pxE(x.l.name)} <small>(₱${pxM(x.l.price)} × ${x.max})</small></div><input type="number" min="0" max="${x.max}" step="any" value="0" id="rf-${x.k}" style="width:80px;"></div>`).join('')}<div style="display:flex;gap:.4rem;margin-top:.6rem;"><button class="btn btn-secondary" style="flex:1;" onclick="pxClose()">Isara</button><button class="btn btn-danger" style="flex:2;" onclick="pxRefundGo()">Ituloy ang refund</button></div>`, 520);
}
let PX_RF = null;
async function pxRefundGo() {
  const R = PX_RF; if (!R) return; const s = PX.sl[R.i], items = []; let sub = 0;
  R.L.forEach(x => { const q = Math.min(x.max, Math.max(0, pxNum((document.getElementById('rf-' + x.k) || {}).value))); if (q > 0) { items.push({ id: x.l.id, name: x.l.name, price: x.l.price, qty: q }); sub += q * x.l.price; } });
  if (!items.length) { pxAlert('Maglagay ng dami na ibabalik.'); return; } pxClose();
  const why = await pxVoidWhy('Dahilan ng refund'); if (!why) return; const k = await pxChoice('Paano ibabalik ang bayad?', [{ k: 'cash', label: '💵 Cash' }, { k: 'other', label: '↩️ Sa orihinal na payment' }], { cols: 2 }); if (!k) return;
  const f = s.gross > 0 ? s.total / s.gross : 1, total = pxR2(sub * f), vat = s.total > 0 ? pxR2((s.vatAmt || 0) * total / s.total) : 0; let no = '';
  try { const cr = db.collection('pos_counters').doc(PX.site + '__CM'); const n = await db.runTransaction(async tx => { const d = await tx.get(cr), v = (d.exists ? +d.data().n : 0) + 1; tx.set(cr, { n: v, site: PX.site }); return v; }); no = 'CM-' + String(n).padStart(6, '0'); } catch (e) { pxAlert('Hindi makakuha ng CM number (kailangan ng internet): ' + e.message); return; }
  const doc = { no, saleId: s.id, saleNo: s.no, company: pxCo(), site: PX.site, shiftId: PX.shift ? PX.shift.id : '', date: pxToday(), at: new Date().toISOString(), atMs: Date.now(), by: String(pxMe().email || ''), cashier: PX.shift ? PX.shift.cashier : '', reason: why, method: k, items, gross: pxR2(sub), total, vat, term: pxTerm() };
  try { await db.collection('pos_refunds').doc(PX.site + '__' + no).set(doc); } catch (e) { pxAlert('Error: ' + e.message); return; }
  pxAudit('REFUND', no, { saleNo: s.no, total, reason: why }); pxToast('✅ ' + no + ' — ₱' + pxM(total));
  const inf = s.info || pxInfo(), lines = [{ t: inf.legal || '', c: true, b: true }, { t: 'CREDIT MEMO / REFUND', c: true, b: true }, 'No: ' + no, 'Ref. Invoice: ' + s.no, 'Date: ' + new Date().toLocaleString('en-PH'), 'Reason: ' + why].concat(items.map(l => l.qty + ' x ' + l.name + '  ' + pxM(l.qty * l.price)), [pxPad('REFUND TOTAL', pxM(total), 48), 'Method: ' + (k === 'cash' ? 'Cash' : 'Original payment'), '', 'Pirma ng customer: ______________________']);
  pxPrint(pxLinesHtml(lines, 48, { print: true }));
}
/* ---------- Buyer info (name / TIN / address) ---------- */
async function pxBuyer(i) {
  const s = PX.sl[i]; if (!s) return; const b = s.buyer || {}; const n = await pxPrompt('👤 Pangalan ng bumili', { ph: 'Pangalan / Company', ok: 'Susunod' }); if (n === null) return; const t = await pxPrompt('TIN ng bumili', { ph: '000-000-000-00000 (opsyonal)', ok: 'Susunod' }); if (t === null) return; const a = await pxPrompt('Address ng bumili', { ph: 'Opsyonal', ok: 'I-save' }); if (a === null) return;
  const buyer = { name: String(n).trim().slice(0, 80), tin: String(t).trim().slice(0, 20), address: String(a).trim().slice(0, 120) };
  try { await db.collection('pos_sales').doc(s.id).update({ buyer }); s.buyer = buyer; pxAudit('BUYER_INFO', s.no, buyer); pxToast('✅ Na-save ang buyer info'); } catch (e) { pxAlert('Error: ' + e.message); }
}
/* ---------- BIR Compliance panel ---------- */
let PX_BT = 'prof';
function pxBirView(t) {
  PX_BT = t || PX_BT; const b = pxBir(), T = [['prof', '⚙️ Profile'], ['z', '📊 Z-reads'], ['ser', '🔎 Serye'], ['aud', '🧾 Audit'], ['eis', '📤 EIS'], ['chk', '✅ Checklist']];
  pxModal(`<h3 style="margin-top:0;">🏛️ BIR Compliance</h3><div style="display:flex;gap:.3rem;flex-wrap:wrap;margin-bottom:.5rem;">${T.map(x => `<button class="btn ${x[0] === PX_BT ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="pxBirView('${x[0]}')">${x[1]}</button>`).join('')}</div><div id="bir-body"><small>Nilo-load…</small></div>`, 700);
  ({ prof: pxBirProf, z: pxBirZ, ser: pxBirSer, aud: pxBirAud, eis: pxBirEis, chk: pxBirChk }[PX_BT])();
}
const pxBirEl = () => document.getElementById('bir-body');
const pxBv = id => (document.getElementById(id) || {}).value || '';
async function pxBirProf() {
  const b = pxBir(); let locked = false; try { locked = (await db.collection('pos_birlock').doc(PX.site).get()).exists; } catch (e) {}
  const f = (id, l, v, ph) => `<label style="display:block;margin-top:.3rem;font-size:.82rem;">${l}<input id="${id}" value="${pxE(v || '')}" placeholder="${pxE(ph || '')}" style="width:100%;box-sizing:border-box;"></label>`;
  pxBirEl().innerHTML = pxHint('📖 Ilagay lang ang <b>BIR mode</b> pagkatapos mong makapag-register sa RDO at makuha ang Acknowledgement Certificate. Habang naka-OFF, "Order Slip / Billing Statement" pa rin ang labas ng resibo.') +
    `<label><input type="checkbox" id="bi-on" ${b.on ? 'checked' : ''}> <b>BIR mode ON</b> (Sales Invoice / Official Receipt ang title ng resibo)</label>
    <label style="display:block;margin-top:.3rem;">Title <select id="bi-title"><option value="SI" ${b.title !== 'OR' ? 'selected' : ''}>SALES INVOICE</option><option value="OR" ${b.title === 'OR' ? 'selected' : ''}>OFFICIAL RECEIPT</option></select></label>
    ${f('bi-min', 'Machine Identification Number (MIN)', b.min)}${f('bi-ack', 'Acknowledgement Certificate No.', b.ackNo)}${f('bi-ackd', 'Petsa ng AC', b.ackDate, 'YYYY-MM-DD')}${f('bi-rdo', 'RDO code', b.rdo)}
    <b style="display:block;margin-top:.6rem;">Software provider (sa resibo)</b>${f('bi-sn', 'Pangalan', b.supName)}${f('bi-sa', 'Address', b.supAddr)}${f('bi-st', 'TIN', b.supTin)}${f('bi-sc', 'Accreditation No. (kung mayroon)', b.supAccr)}
    <label style="display:block;margin-top:.5rem;"><input type="checkbox" id="bi-eis" ${b.eis ? 'checked' : ''}> Saklaw ng EIS (e-invoicing) ang negosyo ko</label>
    <button class="btn btn-primary" style="margin-top:.6rem;" onclick="pxBirSave()">💾 I-save</button>
    <hr><b>🔒 Retention lock (10 taon)</b><br><small>${locked ? 'NAKA-LOCK: hindi na mabubura ng admin ang benta, shift, Z-read, refund, audit at counter ng branch na ito.' : 'Hindi pa naka-lock. I-lock bago ang opisyal na operasyon (pagkatapos ng test data). Hindi na ito mababawi ng regular admin.'}</small><br>
    ${locked ? '' : '<button class="btn btn-danger btn-sm" onclick="pxBirLock()">🔒 I-lock ang records ng branch</button> <button class="btn btn-secondary btn-sm" onclick="pxBirReset()">♻️ I-reset ang grand total (go-live)</button>'}`;
}
async function pxBirSave() {
  const b = { on: document.getElementById('bi-on').checked, title: pxBv('bi-title'), min: pxBv('bi-min').trim(), ackNo: pxBv('bi-ack').trim(), ackDate: pxBv('bi-ackd').trim(), rdo: pxBv('bi-rdo').trim(), supName: pxBv('bi-sn').trim(), supAddr: pxBv('bi-sa').trim(), supTin: pxBv('bi-st').trim(), supAccr: pxBv('bi-sc').trim(), eis: document.getElementById('bi-eis').checked };
  if (b.on && !b.ackNo && !await pxConfirm('Wala pang Acknowledgement Certificate No. Sigurado ka bang i-ON ang BIR mode?', { ok: 'Oo, i-ON' })) return;
  try { await pxStnPersist({ bir: b }); pxAudit('BIR_CONFIG', '', b); pxToast('✅ Na-save'); pxBirView('prof'); } catch (e) { pxAlert('Error: ' + e.message); }
}
async function pxBirLock() { if (!await pxPin('PIN para i-lock ang records.')) return; if (!await pxConfirm('I-lock ang records ng branch na ito? Hindi na mabubura ng admin ang benta, Z-read, atbp. Hindi ito mababawi ng regular admin.', { ok: 'I-lock', danger: true })) return; try { await db.collection('pos_birlock').doc(PX.site).set({ site: PX.site, company: pxCo(), by: String(pxMe().email || ''), at: new Date().toISOString() }); pxAudit('BIR_LOCK', PX.site, {}); pxBirView('prof'); } catch (e) { pxAlert('Error: ' + e.message); } }
async function pxBirReset() { if (!await pxPin('PIN para i-reset ang grand total.')) return; if (!await pxConfirm('I-reset ang accumulated grand total sa 0 at dagdagan ang Reset Counter? Gamitin lang bago mag-go-live pagkatapos ng test.', { ok: 'I-reset', danger: true })) return; try { const cr = db.collection('pos_counters').doc(PX.site + '__Z'); await db.runTransaction(async tx => { const d = await tx.get(cr), x = d.exists ? d.data() : { z: 0, reset: 0 }; tx.set(cr, { z: +x.z || 0, gt: 0, reset: (+x.reset || 0) + 1, site: PX.site, company: pxCo() }); }); pxAudit('GT_RESET', PX.site, {}); pxToast('✅ Na-reset ang grand total'); } catch (e) { pxAlert('Error: ' + e.message); } }
async function pxBirZ() {
  try { const q = await db.collection('pos_zreads').where('site', '==', PX.site).get(), a = []; q.forEach(d => a.push(Object.assign({ id: d.id }, d.data()))); a.sort((x, y) => y.zNo - x.zNo); PX_ZA = a;
    pxBirEl().innerHTML = a.length ? `<table class="table" style="font-size:.82rem;"><tr><th>Z#</th><th>Petsa</th><th>Cashier</th><th style="text-align:right;">Total</th><th style="text-align:right;">Grand total</th><th></th></tr>${a.slice(0, 60).map((z, k) => `<tr><td>${z.zNo}</td><td>${pxE(z.date)}</td><td>${pxE(z.cashier)}</td><td style="text-align:right;">${pxM(z.total)}</td><td style="text-align:right;">${pxM(z.grandNow)}</td><td><button class="btn btn-secondary btn-sm" onclick="pxBirZShow(${k})">Buksan</button></td></tr>`).join('')}</table>` : '<small>Wala pang Z-read.</small>'; } catch (e) { pxBirEl().innerHTML = 'Error: ' + pxE(e.message); }
}
let PX_ZA = [];
function pxBirZShow(k) { const z = PX_ZA[k]; if (!z) return; PX_ZL = z; pxModal(`<h3 style="margin-top:0;">🔒 Z-read #${z.zNo}</h3>${pxZHtml(z, 'Z')}<button class="btn btn-primary" onclick="pxAudit('Z_REPRINT','Z${z.zNo}',{});pxZPrint('Z')">🖨️ I-print muli (REPRINT)</button> <button class="btn btn-secondary" onclick="pxBirView('z')">← Balik</button>`, 560); }
const pxBirMonth = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return [d.getFullYear() + '-' + p(d.getMonth() + 1) + '-01', d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())]; };
const pxBirRange = () => `<div style="display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;">Mula <input type="date" id="bi-f" value="${pxBirMonth()[0]}"> hanggang <input type="date" id="bi-t" value="${pxBirMonth()[1]}"></div>`;
async function pxBirSales() { const f = pxBv('bi-f'), t = pxBv('bi-t'), q = await db.collection('pos_sales').where('site', '==', PX.site).get(), a = []; q.forEach(d => { const s = d.data(); if ((!f || s.date >= f) && (!t || s.date <= t)) a.push(Object.assign({ id: d.id }, s)); }); return a; }
function pxBirSer() { pxBirEl().innerHTML = pxHint('📖 Hinahanap ang <b>nawawala o doble</b> na invoice number at ang mga araw na may benta pero walang Z-read. <b>Magbabasa ito ng lahat ng benta ng branch</b> (kasama sa Firestore reads).') + pxBirRange() + '<button class="btn btn-primary btn-sm" onclick="pxBirSerGo()">🔎 I-check</button><div id="bi-res"></div>'; }
async function pxBirSerGo() {
  const el = document.getElementById('bi-res'); el.innerHTML = '<small>Nagbabasa…</small>';
  try { const S = await pxBirSales(), zq = await db.collection('pos_zreads').where('site', '==', PX.site).get(), zd = {}; zq.forEach(d => { zd[d.data().date] = 1; });
    const nums = S.filter(s => +s.siNo).map(s => +s.siNo).sort((a, b) => a - b), seen = {}, dup = [], miss = []; nums.forEach(n => { if (seen[n]) dup.push(n); seen[n] = 1; }); if (nums.length) for (let n = nums[0]; n <= nums[nums.length - 1]; n++) if (!seen[n]) miss.push(n);
    const temp = S.filter(s => !+s.siNo).map(s => s.no), days = [...new Set(S.map(s => s.date))].filter(d => !zd[d] && d < pxToday()).sort(), pre = (PX.cfg.siPrefix || 'SI').toUpperCase(), pad = +PX.cfg.siPad || 6, fmt = n => pre + '-' + String(n).padStart(pad, '0');
    el.innerHTML = `<p>${S.length} transaksyon · ${nums.length ? fmt(nums[0]) + ' → ' + fmt(nums[nums.length - 1]) : 'walang numero'}</p>
    <p>${miss.length ? '⚠️ <b>Nawawalang numero (' + miss.length + '):</b> ' + pxE(miss.slice(0, 40).map(fmt).join(', ')) + (miss.length > 40 ? ' …' : '') + '<br><small>Ipaliwanag sa accounting (hal. nabigong transaksyon). Huwag basta i-reuse.</small>' : '✅ Walang nawawalang numero.'}</p>
    <p>${dup.length ? '⚠️ <b>Doble:</b> ' + pxE(dup.map(fmt).join(', ')) : '✅ Walang doble.'}</p>
    <p>${temp.length ? '⚠️ <b>Walang sequential no. (offline/fallback):</b> ' + pxE(temp.slice(0, 20).join(', ')) : '✅ Lahat ay may sequential no.'}</p>
    <p>${days.length ? '⚠️ <b>May benta pero walang Z-read:</b> ' + pxE(days.join(', ')) : '✅ May Z-read ang bawat araw na may benta.'}</p>`; } catch (e) { el.innerHTML = 'Error: ' + pxE(e.message); }
}
async function pxBirAud() {
  try { const q = await db.collection('pos_audit').where('site', '==', PX.site).get(), a = []; q.forEach(d => a.push(d.data())); a.sort((x, y) => y.atMs - x.atMs); PX_AU = a;
    const acts = [...new Set(a.map(x => x.act))];
    pxBirEl().innerHTML = `<div style="display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;"><select id="bi-act" onchange="pxBirAudDraw()"><option value="">Lahat</option>${acts.map(x => `<option>${pxE(x)}</option>`).join('')}</select><button class="btn btn-secondary btn-sm" onclick="pxBirAudCsv()">⬇️ CSV</button><small>${a.length} record</small></div><div id="bi-au"></div>`; pxBirAudDraw(); } catch (e) { pxBirEl().innerHTML = 'Error: ' + pxE(e.message); }
}
let PX_AU = [];
function pxBirAudDraw() { const f = pxBv('bi-act'), a = PX_AU.filter(x => !f || x.act === f).slice(0, 150); document.getElementById('bi-au').innerHTML = `<table class="table" style="font-size:.78rem;"><tr><th>Oras</th><th>User</th><th>Aksyon</th><th>Ref</th><th>Detalye</th></tr>${a.map(x => `<tr><td>${pxE(new Date(x.atMs).toLocaleString('en-PH'))}</td><td>${pxE(x.by)}</td><td><b>${pxE(x.act)}</b></td><td>${pxE(x.ref)}</td><td>${pxE(JSON.stringify(x.d || {}).slice(0, 90))}</td></tr>`).join('')}</table>`; }
function pxBirAudCsv() { const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"', rows = [['at', 'user', 'role', 'terminal', 'action', 'ref', 'details']].concat(PX_AU.map(x => [x.at, x.by, x.role, x.term, x.act, x.ref, JSON.stringify(x.d || {})])); pxBirDl('audit_' + PX.site + '.csv', rows.map(r => r.map(q).join(',')).join('\n'), 'text/csv'); pxAudit('EXPORT', 'audit', { n: PX_AU.length }); }
function pxBirDl(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function pxBirEis() { pxBirEl().innerHTML = pxHint('📖 <b>Draft</b> ng structured e-invoice JSON. <b>Hindi pa ito pirmado (JWS) at hindi pa naipapadala sa BIR EIS</b>: kailangan ng opisyal na schema, susi at API access mula sa BIR. Ito ay para maihanda ang data. Ang EIS ay kailangang maipadala sa loob ng <b>3 araw</b> ng transaksyon (kung saklaw).') + pxBirRange() + '<button class="btn btn-primary btn-sm" onclick="pxBirEisGo()">📤 I-download ang JSON</button><div id="bi-res"></div>'; }
async function pxBirEisGo() {
  const el = document.getElementById('bi-res'); el.innerHTML = '<small>Nagbabasa…</small>';
  try { const S = (await pxBirSales()).sort((a, b) => (a.siNo || 0) - (b.siNo || 0)), inf = pxInfo(), out = S.map(s => { const p = s.pc || {}, i2 = s.info || inf; return { documentType: 'SALES_INVOICE', invoiceNo: s.no, status: s.status === 'void' ? 'VOID' : 'ISSUED', voidNo: (s.void || {}).no || null, issueDateTime: s.at, dueTransmitBy: new Date((s.atMs || 0) + 3 * 864e5).toISOString(), seller: { name: i2.legal, tradeName: i2.trade, tin: i2.tin, vatStatus: i2.vstat, address: i2.address }, buyer: s.buyer || null, lines: (s.items || []).map(l => ({ description: l.name, quantity: l.qty, unitPrice: l.price, amount: pxR2(l.qty * l.price) })), totals: { gross: s.gross, seniorDiscount: p.sc || 0, pwdDiscount: p.pwd || 0, otherDiscount: p.disc || 0, complimentary: p.comp || 0, serviceCharge: s.svc || 0, vatableSales: p.vat || 0, vatAmount: s.vatAmt || 0, vatExemptSales: p.exm || 0, zeroRatedSales: 0, nonVatSales: p.nvat || 0, totalAmountDue: s.total }, payments: (s.pays || []).map(x => ({ mode: x.mode, amount: x.amount, ref: x.ref || '' })) }; });
    pxBirDl('einvoice_draft_' + PX.site + '_' + pxBv('bi-f') + '_' + pxBv('bi-t') + '.json', JSON.stringify({ schema: 'KusinaERP-draft-1', unsigned: true, generatedAt: new Date().toISOString(), count: out.length, documents: out }, null, 1), 'application/json'); pxAudit('EXPORT', 'eis-json', { n: out.length });
    el.innerHTML = '✅ ' + out.length + ' dokumento ang na-export (draft, hindi pirmado).'; } catch (e) { el.innerHTML = 'Error: ' + pxE(e.message); }
}
async function pxBirChk() {
  const b = pxBir(), inf = pxInfo(); let locked = false, zc = 0, gt = 0; try { locked = (await db.collection('pos_birlock').doc(PX.site).get()).exists; const c = await db.collection('pos_counters').doc(PX.site + '__Z').get(); if (c.exists) { zc = c.data().z; gt = c.data().gt; } } catch (e) {}
  const it = (ok, t, h) => `<div style="padding:.3rem 0;border-bottom:1px solid #e2e8f0;">${ok ? '✅' : '⬜'} <b>${t}</b>${h ? '<br><small style="color:#64748b;">' + h + '</small>' : ''}</div>`;
  pxBirEl().innerHTML = pxHint('📖 Gabay lang ito mula sa research (RMC 5-2021, RMO 9-2021, RR 11-2025). <b>Kumpirmahin sa RDO o sa accountant</b> ang kasalukuyang requirements bago umasa.') +
    '<b>Nasa system na</b>' + it(!!(inf.legal && inf.tin), 'Pangalan, address at TIN ng negosyo', 'Setup → Info ng branch') + it(true, 'Sunod-sunod na Invoice No. (transaction counter)', 'Gamitin ang 🔎 Serye para i-check ang gaps') + it(zc > 0, 'Z-read na may Z-counter, reset counter at accumulated grand total', zc ? 'Z-counter ' + zc + ' · grand total ₱' + pxM(gt) : 'Wala pang Z-read') + it(true, 'Void at Refund na may sariling serye (VD / CM) at reference sa orihinal') + it(true, 'Audit trail (void, refund, reprint, X/Z-read, settings, export)') + it(true, 'Reprint na may "REPRINT" at petsa/oras') + it(locked, 'Retention lock (10 taon)', 'I-lock sa ⚙️ Profile')
    + '<b style="display:block;margin-top:.6rem;">Gagawin mo (labas ng system)</b>' + it(!!b.ackNo, 'Magparehistro ng system sa RDO → makuha ang Acknowledgement Certificate', 'Walang PTU na kailangan (RMC 5-2021); AC sa loob ng ~3 working days kung kumpleto ang papeles') + it(!!b.min, 'MIN (Machine Identification Number)', 'Ilagay sa Profile') + it(!!b.on, 'I-ON ang BIR mode pagkatapos makuha ang AC') + it(!!(b.supName), 'Detalye ng software provider sa resibo', 'Pangalan, address, TIN, accreditation no.') + it(!!b.eis, 'Alamin kung saklaw ng EIS (e-invoicing)', 'Unang wave: deadline 31 Dis 2026 ayon sa RR 26-2025; kailangan ng signed JSON + API ng BIR — wala pa sa system')
    + '<b style="display:block;margin-top:.6rem;">Hindi pa kaya ng system</b><small>• Pirmadong (JWS) JSON at pagpapadala sa BIR EIS (kailangan ng BIR credentials/schema)<br>• Opisyal na BIR accreditation ng software (hiwalay na proseso)<br>• Login/logout audit (walang login sa POS na ito)</small>';
}
