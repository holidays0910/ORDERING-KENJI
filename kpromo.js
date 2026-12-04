/* kpromo.js — Promo engine (happy hour, % o ₱ off, kada araw/oras/kategorya). Gumagamit ng manual-discount math ng POS kaya tama pa rin ang VAT/BIR. */
const PX_DAYS = ['Lin', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab'];
function pxPromos() { return (PX.cfg && PX.cfg.promos) || []; }
function pxPromoNow() { const d = new Date(Date.now() + 8 * 3600000); return { day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes(), date: d.toISOString().slice(0, 10) }; }
const pxTm = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '')); return m ? +m[1] * 60 + +m[2] : null; };
function pxPromoOn(p, now) {
  now = now || pxPromoNow(); if (p.active === false) return false;
  if (p.days && p.days.length && !p.days.includes(now.day)) return false;
  if (p.dFrom && now.date < p.dFrom) return false; if (p.dTo && now.date > p.dTo) return false;
  const a = pxTm(p.tFrom), b = pxTm(p.tTo); if (a != null && b != null) { if (a <= b ? !(now.min >= a && now.min < b) : !(now.min >= a || now.min < b)) return false; }
  if (p.sites && p.sites.length && !p.sites.includes(PX.site)) return false; return true;
}
/* halaga ng discount para sa cart (hindi kasama ang item na noDisc) */
function pxPromoAmt(p, cart) {
  const el = cart.filter(l => { const m = l.nd != null ? { noDisc: !!l.nd } : ((PX.menu || []).find(x => x.id === l.id) || {}); if (m.noDisc) return false; if (!p.cats || !p.cats.length) return true; const mm = (PX.menu || []).find(x => x.id === l.id) || {}; return p.cats.includes(mm.category || ''); });
  const g = pxR2(el.reduce((s, l) => s + (+l.price || 0) * (+l.qty || 0), 0)), all = pxR2(cart.reduce((s, l) => s + (+l.price || 0) * (+l.qty || 0), 0)); if (!g || all < (+p.min || 0)) return 0;
  return Math.min(g, p.kind === 'amt' ? pxR2(+p.val || 0) : pxR2(g * Math.min(100, +p.val || 0) / 100));
}
{ const o = pxCalc; pxCalc = function (cart, disc, cfg) { let pm = null; if (disc && disc.promo) { pm = pxPromos().find(x => x.id === disc.promo); disc = Object.assign({}, disc, { type: pm && pxPromoOn(pm) ? 'manual' : 'none', pct: '', amt: pm ? pxPromoAmt(pm, cart) : 0 }); } const R = o.call(this, cart, disc, cfg); if (pm && R.disc > 0) R.label = '🎉 ' + pm.name; return R; }; }
function pxPromoBtns() {
  if (PX.disc.type !== 'none' && !PX.disc.promo) return ''; const P = pxPromos().filter(p => pxPromoOn(p) && pxPromoAmt(p, PX.cart) > 0); if (!P.length && !PX.disc.promo) return '';
  return `<div style="display:flex;gap:.3rem;flex-wrap:wrap;margin-top:.3rem;">${P.map(p => `<button class="btn ${PX.disc.promo === p.id ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="pxPromoUse('${pxE(p.id)}')">🎉 ${pxE(p.name)} (−₱${pxM(pxPromoAmt(p, PX.cart))})</button>`).join('')}</div>`;
}
function pxPromoUse(id) { if (PX.disc.promo === id) { PX.disc = { type: 'none', elig: '', pct: '', amt: '', id: '', name: '' }; } else { const p = pxPromos().find(x => x.id === id); if (!p) return; PX.disc = { type: 'manual', elig: '', pct: '', amt: '', id: '', name: p.name, promo: id }; } PX.pays = []; pxBody(); }
/* ---------- Setup ---------- */
function pxPromoView() {
  const P = pxPromos(), now = pxPromoNow();
  pxModal(`<h3 style="margin-top:0;">🎉 Promos</h3>${pxHint('📖 Lalabas sa cashier ang promo bilang button sa discount kapag tama ang araw/oras at may kwalipikadong item. Hindi ito puwedeng isabay sa Senior/PWD/iba pang discount. Hindi sakop ang item na 🚫 noDisc.')}
  ${P.length ? P.map(p => `<div class="card" style="margin:.3rem 0;${p.active === false ? 'opacity:.55;' : ''}"><b>${pxE(p.name)}</b> ${pxPromoOn(p, now) ? '<span style="color:#16a34a;">● Ngayon</span>' : ''}<br><small>${p.kind === 'amt' ? '₱' + pxM(p.val) : p.val + '%'} off${p.cats && p.cats.length ? ' · ' + pxE(p.cats.join(', ')) : ' · lahat ng item'}${p.min ? ' · min ₱' + pxM(p.min) : ''}${p.days && p.days.length ? ' · ' + p.days.map(d => PX_DAYS[d]).join(' ') : ''}${p.tFrom && p.tTo ? ' · ' + p.tFrom + '–' + p.tTo : ''}${p.dFrom || p.dTo ? ' · ' + (p.dFrom || '…') + ' → ' + (p.dTo || '…') : ''}</small><div style="display:flex;gap:.3rem;margin-top:.3rem;"><button class="btn btn-secondary btn-sm" onclick="pxPromoEdit('${pxE(p.id)}')">✏️</button><button class="btn btn-secondary btn-sm" onclick="pxPromoTog('${pxE(p.id)}')">${p.active === false ? '▶ I-on' : '⏸ I-off'}</button><button class="btn btn-secondary btn-sm" onclick="pxPromoDel('${pxE(p.id)}')">🗑️</button></div></div>`).join('') : '<div style="color:#64748b;">Wala pang promo.</div>'}
  <div style="display:flex;gap:.4rem;margin-top:.5rem;"><button class="btn btn-secondary" style="flex:1;" onclick="pxClose()">Isara</button><button class="btn btn-primary" style="flex:2;" onclick="pxPromoEdit('')">➕ Bagong promo</button></div>`);
}
function pxPromoEdit(id) {
  const p = pxPromos().find(x => x.id === id) || { kind: 'pct', val: 10, days: [], cats: [] }, cats = [...new Set((PX.menu || []).map(m => m.category || '').filter(Boolean))].sort();
  pxModal(`<h3 style="margin-top:0;">${id ? '✏️' : '➕'} Promo</h3>${pxLbl('Pangalan', 'hal. Happy Hour 20%')}<input id="pm-n" value="${pxE(p.name || '')}" style="width:100%;">
  <div style="display:flex;gap:.4rem;"><div style="flex:1;">${pxLbl('Uri', '')}<select id="pm-k" style="width:100%;"><option value="pct" ${p.kind !== 'amt' ? 'selected' : ''}>% off</option><option value="amt" ${p.kind === 'amt' ? 'selected' : ''}>₱ off</option></select></div><div style="flex:1;">${pxLbl('Halaga', '')}<input id="pm-v" type="number" min="0" step="any" value="${p.val || ''}" style="width:100%;"></div><div style="flex:1;">${pxLbl('Min. gastos ₱', '')}<input id="pm-m" type="number" min="0" value="${p.min || ''}" style="width:100%;"></div></div>
  ${pxLbl('Araw', 'Walang tick = araw-araw')}<div style="display:flex;gap:.3rem;flex-wrap:wrap;">${PX_DAYS.map((d, i) => `<label style="border:1px solid #cbd5e1;border-radius:.4rem;padding:.3rem .5rem;"><input type="checkbox" class="pm-d" value="${i}" ${(p.days || []).includes(i) ? 'checked' : ''}> ${d}</label>`).join('')}</div>
  <div style="display:flex;gap:.4rem;"><div style="flex:1;">${pxLbl('Oras mula', 'Walang laman = buong araw')}<input id="pm-tf" type="time" value="${pxE(p.tFrom || '')}" style="width:100%;"></div><div style="flex:1;">${pxLbl('Hanggang', '')}<input id="pm-tt" type="time" value="${pxE(p.tTo || '')}" style="width:100%;"></div></div>
  <div style="display:flex;gap:.4rem;"><div style="flex:1;">${pxLbl('Petsa mula', '')}<input id="pm-df" type="date" value="${pxE(p.dFrom || '')}" style="width:100%;"></div><div style="flex:1;">${pxLbl('Hanggang', '')}<input id="pm-dt" type="date" value="${pxE(p.dTo || '')}" style="width:100%;"></div></div>
  ${pxLbl('Kategorya', 'Walang tick = lahat ng item')}<div style="display:flex;gap:.3rem;flex-wrap:wrap;">${cats.map(c => `<label style="border:1px solid #cbd5e1;border-radius:.4rem;padding:.3rem .5rem;"><input type="checkbox" class="pm-c" value="${pxE(c)}" ${(p.cats || []).includes(c) ? 'checked' : ''}> ${pxE(c)}</label>`).join('') || '<small>Walang kategorya sa menu.</small>'}</div>
  <div style="display:flex;gap:.4rem;margin-top:.6rem;"><button class="btn btn-secondary" style="flex:1;" onclick="pxPromoView()">Isara</button><button class="btn btn-primary" style="flex:2;" onclick="pxPromoSave('${pxE(id)}')">💾 I-save</button></div>`);
}
async function pxPromoSave(id) {
  const g = x => document.getElementById(x).value, n = g('pm-n').trim(), v = +g('pm-v'); if (!n || !(v > 0)) { pxToast('Ilagay ang pangalan at halaga.'); return; } if (g('pm-k') === 'pct' && v > 100) { pxToast('Hindi puwedeng lampas 100%.'); return; }
  const o = { id: id || pxId('PM'), name: n, kind: g('pm-k'), val: v, min: +g('pm-m') || 0, days: [...document.querySelectorAll('.pm-d:checked')].map(x => +x.value), cats: [...document.querySelectorAll('.pm-c:checked')].map(x => x.value), tFrom: g('pm-tf'), tTo: g('pm-tt'), dFrom: g('pm-df'), dTo: g('pm-dt'), active: true };
  if ((o.tFrom && !o.tTo) || (!o.tFrom && o.tTo)) { pxToast('Ilagay ang parehong oras (mula at hanggang).'); return; }
  const L = pxPromos().filter(x => x.id !== o.id), old = pxPromos().find(x => x.id === o.id); if (old) o.active = old.active; L.push(o);
  try { await pxStnPersist({ promos: L }); if (typeof pxAudit === 'function') pxAudit('PROMO_SAVE', o.id, { name: n, kind: o.kind, val: v }); } catch (e) { pxAlert(e.message); return; } pxPromoView();
}
async function pxPromoTog(id) { const L = pxPromos().map(x => x.id === id ? Object.assign({}, x, { active: x.active === false }) : x); try { await pxStnPersist({ promos: L }); } catch (e) { pxAlert(e.message); return; } pxPromoView(); }
async function pxPromoDel(id) { if (!await pxConfirm('Burahin ang promo na ito?', { ok: 'Burahin' })) return; try { await pxStnPersist({ promos: pxPromos().filter(x => x.id !== id) }); } catch (e) { pxAlert(e.message); return; } pxPromoView(); }
