/* kportal.js — POS side ng Table Portal (table.html). Naka-load pagkatapos ng kpos.js.
   Itinutulak sa public docs ang status ng table, account ng bukas na table at member-lookup;
   tumatanggap ng reservation request at tawag ng customer (waiter/bill). */
const PT = { site: '', menu: null, on: false, rsvOn: true, sig: '', bills: {}, reqs: [], calls: [], off: [], poll: false, busy: false, seen: {} };
const pxPtCo = () => String(pxCo()).replace(/[\/\s]/g, '_');
const pxPtMk = mid => pxPtCo() + '__' + pxMidN(mid);
const pxPtUrl = tid => pxQrBase().replace(/order\.html$/, 'table.html') + '?p=' + encodeURIComponent(pxQrKey()) + '&k=' + encodeURIComponent(PX_QR.tok || '') + (tid ? '&t=' + encodeURIComponent(tid) : '');
async function pxPtSha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join(''); }
function pxPtFn(n) { const w = String(n || '').trim().split(/\s+/).filter(Boolean); return w.length > 1 ? w[0] + ' ' + w[w.length - 1][0].toUpperCase() + '.' : (w[0] || ''); }
(function () { if (document.getElementById('kp-css')) return; const s = document.createElement('style'); s.id = 'kp-css'; s.textContent = '@keyframes kpb{0%,100%{opacity:1}50%{opacity:.45}}.kp-call{animation:kpb 1s infinite}'; (document.head || document.documentElement).appendChild(s); })();
/* ---------- Floor: kulay ng table kapag may tawag ---------- */
const pxPtCallOf = tid => PT.calls.filter(c => c.tableId === tid);
function pxPtCol(tid) { const c = pxPtCallOf(tid); if (!c.length) return null; return c.some(x => x.kind === 'w') ? { c: '#fecaca', b: '#dc2626', t: '🔔 Waiter' } : { c: '#bfdbfe', b: '#2563eb', t: '🧾 Bill' }; }
/* ---------- Members → public lookup (ID lang, walang listahan) ---------- */
function pxPtMemDoc(m) { return { company: pxCo(), ok: !!(typeof pxMemActive === 'function' ? pxMemActive(m) : m.active !== false), fn: pxPtFn(m.name), at: new Date().toISOString() }; }
async function pxPtMemOne(m) { if (!m || !m.mid || !PT.on) return; try { await db.collection('pos_pubmem').doc(pxPtMk(m.mid)).set(pxPtMemDoc(m)); } catch (e) {} }
async function pxPtMemAll(step) { const ops = (PX.members || []).filter(m => m.mid).map(m => ({ t: 'set', col: 'pos_pubmem', id: pxPtMk(m.mid), d: pxPtMemDoc(m) })); await pxBatch(ops, step); return ops.length; }
/* ---------- Pagtutulak ng status at bill (kapag may nagbago lang) ---------- */
async function pxPtMenuLoad() {
  if (PT.site === PX.site && PT.menu !== null) return; PT.site = PX.site; PT.menu = false; PT.sig = ''; PT.bills = {}; PT.reqs = []; PT.calls = []; PT.off.forEach(f => { try { f(); } catch (e) {} }); PT.off = []; PT.poll = false;
  try { const m = await db.collection('pos_pubmenu').doc(pxQrKey()).get(); PT.menu = m.exists ? m.data() : false; const s = await db.collection('pos_pubstat').doc(pxQrKey()).get(); PT.rsvOn = !(s.exists && s.data().rsvOn === false); } catch (e) { PT.menu = false; }
  PT.on = !!PT.menu && PT.menu.portal !== false; if (PT.on) pxPtListen(); pxPtPill();
}
function pxPtListen() {
  const L = [['pos_pr', 'pending', 'reqs'], ['pos_pcalls', 'open', 'calls']];
  L.forEach(([col, st, key]) => { try { const q = db.collection(col).where('site', '==', PX.site).where('status', '==', st); if (typeof q.onSnapshot !== 'function') { PT.poll = true; return; }
    PT.off.push(q.onSnapshot(sn => { const a = []; sn.forEach(x => a.push(Object.assign({ id: x.id }, x.data()))); const fresh = a.some(x => !PT.seen[x.id]); a.forEach(x => { PT.seen[x.id] = 1; }); PT[key] = a; if (fresh) pxPtBeep(); pxPtPill(); if (typeof pxLiveRepaint === 'function') pxLiveRepaint(); }, () => {})); } catch (e) { PT.poll = true; } });
}
async function pxPtPollOnce() { for (const [col, st, key] of [['pos_pr', 'pending', 'reqs'], ['pos_pcalls', 'open', 'calls']]) { try { const s = await db.collection(col).where('site', '==', PX.site).where('status', '==', st).get(), a = []; s.forEach(x => a.push(Object.assign({ id: x.id }, x.data()))); const fresh = a.some(x => !PT.seen[x.id]); a.forEach(x => { PT.seen[x.id] = 1; }); PT[key] = a; if (fresh) pxPtBeep(); } catch (e) {} } pxPtPill(); if (typeof pxLiveRepaint === 'function') pxLiveRepaint(); }
function pxPtBeep() { try { const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(); o.connect(c.destination); o.frequency.value = 660; o.start(); setTimeout(() => o.stop(), 300); } catch (e) {} }
async function pxPtTick() {
  if (PT.busy || !PX.site || !PX.cfg) return; PT.busy = true;
  try {
    await pxPtMenuLoad(); if (!PT.on) return; if (PT.poll) await pxPtPollOnce();
    await pxQrTokLoad(); try { await pxRsvLoad(); } catch (e) {}
    const F = (PX.floor && PX.floor._site === PX.site ? PX.floor : null); if (!F) return;
    const lays = typeof pxLays === 'function' ? pxLays() : [], lname = id => ((lays.find(l => l.id === id) || {}).name || ''), tinfo = {}, occ = {};
    (F.tables || []).filter(t => !t.out).forEach(t => { tinfo[t.id] = { n: String(t.name || t.id), s: +t.seats || 0, z: lname(t.layout) }; });
    pxTabsOpen().forEach(t => { occ[t.tableId] = 1; });
    const now = Date.now(), rsv = []; (PX.rsvAct || []).forEach(r => { if ((+r.endMs || 0) > now) (r.tables || []).forEach(t => rsv.push({ t: t.id, s: +r.startMs, e: +r.endMs })); });
    const sig = JSON.stringify([tinfo, occ, rsv.slice(0, 300), PT.rsvOn]);
    if (sig !== PT.sig) { await db.collection('pos_pubstat').doc(pxQrKey()).set({ company: pxCo(), site: PX.site, tinfo, occ, rsv: rsv.slice(0, 300), rsvOn: PT.rsvOn, updatedAt: new Date().toISOString() }); PT.sig = sig; }
    const keep = {};
    for (const t of pxTabsOpen()) {
      const id = pxQrKey() + '__' + t.tableId + '__' + PX_QR.tok, L = pxTabLines(t), C = pxCalcDine(L, pxNoDisc()), mh = t.member && t.member.mid ? await pxPtSha(pxMidN(t.member.mid)) : '';
      const d = { company: pxCo(), site: PX.site, tableId: t.tableId, tableName: String(t.tableName || ''), pax: +t.pax || 0, items: L.map(l => ({ n: String(l.name || '').slice(0, 60), q: +l.qty || 0, p: +l.price || 0 })), sub: C.gross, svc: C.svc || 0, disc: 0, total: C.total, mh, open: true }, sg = JSON.stringify(d); keep[id] = sg;
      if (PT.bills[id] !== sg) { d.updatedAt = new Date().toISOString(); await db.collection('pos_pubbill').doc(id).set(d); PT.bills[id] = sg; }
    }
    for (const id of Object.keys(PT.bills)) if (!keep[id]) { try { await db.collection('pos_pubbill').doc(id).delete(); } catch (e) {} delete PT.bills[id]; }
  } catch (e) {} finally { PT.busy = false; }
}
/* ---------- Pill at inbox ---------- */
function pxPtPill() {
  let el = document.getElementById('kp-pill'); const r = PT.reqs.length, w = PT.calls.filter(c => c.kind === 'w').length, b = PT.calls.filter(c => c.kind === 'b').length;
  if (!PT.on || !(r || w || b)) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'kp-pill'; el.style.cssText = 'position:fixed;left:.5rem;bottom:.5rem;z-index:9998;background:#7c3aed;color:#fff;padding:.6rem 1rem;border-radius:2rem;font-weight:800;cursor:pointer;box-shadow:0 4px 14px #0006;'; el.onclick = pxPtInbox; document.body.appendChild(el); }
  el.className = w ? 'kp-call' : ''; el.textContent = (r ? '📅 ' + r + ' ' : '') + (w ? '🔔 ' + w + ' ' : '') + (b ? '🧾 ' + b : '') + ' — pindutin';
}
const pxPtAgo = ts => { const ms = ts && ts.toMillis ? ts.toMillis() : Date.parse(ts); if (!ms) return ''; const m = Math.max(0, Math.round((Date.now() - ms) / 60000)); return m < 1 ? 'ngayon lang' : m + ' min'; };
function pxPtInbox() {
  const C = PT.calls.slice().sort((a, b) => ((a.ts && a.ts.toMillis ? a.ts.toMillis() : 0) - (b.ts && b.ts.toMillis ? b.ts.toMillis() : 0))), R = PT.reqs.slice().sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  pxModal(`<h3 style="margin-top:0;">🌐 Table Portal</h3>
  ${C.length ? '<b>Mga tawag</b>' + C.map(c => `<div style="border:1px solid #e2e8f0;border-radius:.5rem;padding:.5rem;margin:.3rem 0;display:flex;gap:.4rem;align-items:center;flex-wrap:wrap;"><div style="flex:1;min-width:140px;"><b>${c.kind === 'w' ? '🔔 Waiter' : '🧾 Bill'} — ${pxE(c.tableName)}</b><br><small>${pxPtAgo(c.ts)}</small></div>${c.kind === 'b' ? `<button class="btn btn-secondary btn-sm" onclick="pxPtOpenTbl('${pxE(c.tableId)}')">🖨️ Buksan ang table</button>` : ''}<button class="btn btn-success btn-sm" onclick="pxPtAck('${pxE(c.id)}')">✅ ${c.kind === 'w' ? 'Pupunta na' : 'Dadalhin na'}</button></div>`).join('') : ''}
  ${R.length ? '<b>Reservation requests</b>' + R.map(r => { const n = String(r.it || '').split('|').filter(Boolean).length; return `<div style="border:1px solid #e2e8f0;border-radius:.5rem;padding:.5rem;margin:.3rem 0;"><b>${pxE(r.name)}</b> · 🪪 ${pxE(r.mid)} · ☎ ${pxE(r.phone)}<br>📅 ${pxE(r.date)} ${pxE(r.start)} (${+r.hours}h) · 👥 ${r.pax} · 🪑 ${pxE(r.tableName)}${n ? '<br>🍽️ Pre-order: ' + n + ' item' : ''}${r.notes ? '<br>📝 ' + pxE(r.notes) : ''}<div style="display:flex;gap:.4rem;margin-top:.4rem;"><button class="btn btn-success" style="flex:2;" onclick="pxPtAccept('${pxE(r.id)}')">✔ Tanggapin / i-review</button><button class="btn btn-danger" style="flex:1;" onclick="pxPtReject('${pxE(r.id)}')">✖ Tanggihan</button></div></div>`; }).join('') : ''}
  ${C.length || R.length ? '' : '<p style="color:#64748b;">Walang naghihintay.</p>'}`, 640);
}
async function pxPtAck(id) { try { await db.collection('pos_pcalls').doc(id).update({ status: 'done', byName: String(pxMe().name || ''), at: new Date().toISOString() }); PT.calls = PT.calls.filter(c => c.id !== id); pxPtPill(); if (typeof pxLiveRepaint === 'function') pxLiveRepaint(); if (PT.calls.length || PT.reqs.length) pxPtInbox(); else pxClose(); } catch (e) { pxAlert('Error: ' + e.message); } }
function pxPtOpenTbl(tid) { pxClose(); if (typeof pxTableTap === 'function') pxTableTap(tid); }
async function pxPtReject(id) { const r = PT.reqs.find(x => x.id === id); if (!r) return; const why = await pxPrompt('Dahilan (makikita ng customer)', { ph: 'hal. Puno na po sa oras na iyon', ok: 'Tanggihan' }); if (why === null) return; try { await db.collection('pos_pr').doc(id).update({ status: 'rejected', reason: String(why || '').slice(0, 120), byName: String(pxMe().name || ''), at: new Date().toISOString() }); PT.reqs = PT.reqs.filter(x => x.id !== id); pxPtPill(); PT.reqs.length || PT.calls.length ? pxPtInbox() : pxClose(); } catch (e) { pxAlert('Error: ' + e.message); } }
async function pxPtAccept(id) {
  const r = PT.reqs.find(x => x.id === id); if (!r) return; pxClose();
  try { if (!(PX.members || []).length && typeof pxMemReload === 'function') await pxMemReload(); } catch (e) {}
  const m = (PX.members || []).find(x => pxMidN(x.mid) === pxMidN(r.mid)), adv = pxQrParse({ it: r.it || '' }).items.map(l => ({ id: l.id, name: l.name, price: l.price, qty: l.qty, note: '' }));
  const ids = String(r.tableId || '').split(',').filter(x => (PX.floor.tables || []).some(t => t.id === x));
  if (typeof pxRsvLoad === 'function') await pxRsvLoad(true);
  pxRsvNew({ name: r.name, phone: r.phone, date: r.date, start: r.start, hours: +r.hours || 2, pax: +r.pax || 1, notes: r.notes || '', adv, tables: ids, member: m ? pxMemSnap(m) : null, _req: id });
}
async function pxPtDone(id, doc) { try { await db.collection('pos_pr').doc(id).update({ status: 'accepted', byName: String(pxMe().name || ''), at: new Date().toISOString(), finalTables: (doc.tables || []).map(t => t.name).join(', ').slice(0, 160), rsvDate: doc.date, rsvStart: doc.start }); PT.reqs = PT.reqs.filter(x => x.id !== id); pxPtPill(); } catch (e) {} }
/* ---------- Admin: Table Portal settings ---------- */
async function pxPtView() {
  try { PT.site = ''; PT.menu = null; await pxPtMenuLoad(); await pxQrTokLoad(); } catch (e) { pxAlert('Error: ' + e.message); return; }
  const nmem = (PX.members || []).filter(m => m.mid).length, base = pxPtUrl('');
  pxModal(`<h3 style="margin-top:0;">🌐 Table Portal</h3>${pxHint('📖 Customer na walang login: <b>mag-reserve</b> (Membership ID lang), <b>pre-order</b>, makita ang <b>account sa table</b>, <b>tumawag ng waiter</b> at <b>humingi ng bill</b>. Ang cashier/staff ang tumatanggap ng reservation at tawag. Kailangan munang <b>i-sync ang QR menu</b> (📲 QR Self-ordering).')}
  ${PT.menu ? '' : '<div style="color:#b91c1c;margin:.4rem 0;">⚠️ Wala pang QR menu. Mag-<b>🔄 I-sync ang QR menu</b> muna.</div>'}
  <div style="display:flex;gap:.4rem;flex-wrap:wrap;margin:.4rem 0;"><button class="btn ${PT.on ? 'btn-success' : 'btn-secondary'}" onclick="pxPtDo('portal')">${PT.on ? '✅ BUKAS ang portal — i-close' : '⛔ SARADO — i-open'}</button><button class="btn ${PT.rsvOn ? 'btn-success' : 'btn-secondary'}" onclick="pxPtDo('rsv')">${PT.rsvOn ? '📅 Tumatanggap ng reservation' : '📅 Hindi tumatanggap'}</button></div>
  <div style="font-size:.85rem;margin:.4rem 0;"><b>Link ng reservation</b> (ilagay sa social/entrance):<br><input readonly value="${pxE(base)}" onclick="this.select()" style="width:100%;box-sizing:border-box;"></div>
  <div style="display:flex;gap:.4rem;flex-wrap:wrap;margin:.4rem 0;"><button class="btn btn-primary" onclick="pxPtDo('members')">🪪 I-sync ang members (${nmem})</button><button class="btn btn-secondary" onclick="pxPtSheet()">🖨️ I-print: QR reservation + QR bawat table</button></div>
  <small style="color:#64748b;">Ang member lookup ay per-ID lang (walang listahan/search) at pangalan + initial lang ang lumalabas. I-sync ulit pagkatapos mag-import o magdagdag ng maraming member (ang isa-isang edit ay auto).</small>`, 640);
}
async function pxPtDo(a) {
  try {
    if (a === 'portal') { const cur = (await db.collection('pos_pubmenu').doc(pxQrKey()).get()).data(); if (!cur) { await pxAlert('Mag-sync muna ng QR menu.'); return; } await db.collection('pos_pubmenu').doc(pxQrKey()).update({ portal: !PT.on }); PT.menu = null; await pxPtMenuLoad(); if (PT.on) { PT.sig = ''; pxPtTick(); } pxPtView(); }
    else if (a === 'rsv') { PT.rsvOn = !PT.rsvOn; PT.sig = ''; await pxPtTick(); pxPtView(); }
    else if (a === 'members') { pxToast('Sini-sync ang members…'); try { await pxMemReload(); } catch (e) {} const n = await pxPtMemAll(); pxToast('✅ ' + n + ' member na-sync'); }
  } catch (e) { pxAlert('Error: ' + e.message); }
}
async function pxPtSheet() {
  try { await pxQrTokLoad(); } catch (e) { pxAlert('Error: ' + e.message); return; }
  const T = ((PX.floor || {}).tables || []).filter(t => !t.out), w = window.open('', '_blank'); if (!w) { pxAlert('Na-block ang popup.'); return; }
  const U = [pxPtUrl('')].concat(T.map(t => pxPtUrl(t.id))), N = ['📅 Mag-reserve'].concat(T.map(t => t.name || t.id));
  w.document.write(`<html><head><meta charset="utf-8"><title>QR Portal</title><style>body{font-family:sans-serif}.c{display:inline-block;width:6cm;text-align:center;margin:.4cm;padding:.3cm;border:1px dashed #999;page-break-inside:avoid}.c b{font-size:20px;display:block}</style></head><body>${N.map((n, i) => `<div class="c"><b>${pxE(n)}</b><div id="q${i}"></div><small>${i ? 'Order · Tawag waiter · Bill' : 'I-scan para mag-reserve'}</small></div>`).join('')}<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"><\/script><script>var U=${JSON.stringify(U).replace(/</g, '\\u003c')};U.forEach(function(u,i){new QRCode(document.getElementById('q'+i),{text:u,width:180,height:180})});setTimeout(function(){window.print()},900)<\/script></body></html>`); w.document.close();
}
setInterval(() => { try { pxPtTick(); } catch (e) {} }, 15000);
setTimeout(() => { try { pxPtTick(); } catch (e) {} }, 4000);
