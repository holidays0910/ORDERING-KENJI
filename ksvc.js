/* ksvc.js — Hatian ng Service Charge sa staff (RA 11360). Load pagkatapos ng kpos.js. */
const PX_SV = { from: '', to: '', mode: 'equal', w: {}, ex: {}, cache: {}, ros: [], pool: 0, days: [], loaded: '' };
function pxSvDefault() { const t = pxBiz(), d = new Date(t + 'T12:00:00'), y = d.getFullYear(), m = d.getMonth(), p = n => String(n).padStart(2, '0'), last = new Date(y, m + 1, 0).getDate(); return d.getDate() <= 15 ? [y + '-' + p(m + 1) + '-01', y + '-' + p(m + 1) + '-15'] : [y + '-' + p(m + 1) + '-16', y + '-' + p(m + 1) + '-' + p(last)]; }
{ const o = pxTabs; pxTabs = function () { const t = o.apply(this, arguments); if (pxMgr()) { const i = t.findIndex(x => x[0] === 'inc'); t.splice(i < 0 ? t.length : i + 1, 0, ['svc', '💰 Service Charge']); } return t; }; }
{ const o = pxBody; pxBody = async function () { if (PX.tab === 'svc') { const b = document.getElementById('px-body'); if (!b) return; try { const h = await pxSvView(); if (PX.tab === 'svc' && typeof h === 'string') b.innerHTML = h; } catch (e) { b.innerHTML = '<div style="color:#dc2626;">Error: ' + pxE(e.message) + '</div>'; } return; } return o.apply(this, arguments); }; }
/* hatian: centavo-exact (largest remainder) */
function pxSvSplit(pool, ws) {
  const tot = ws.reduce((a, b) => a + b, 0), c = Math.round(pool * 100); if (!(tot > 0) || !(c > 0)) return ws.map(() => 0);
  const raw = ws.map(w => c * w / tot), fl = raw.map(Math.floor); let rem = c - fl.reduce((a, b) => a + b, 0);
  raw.map((r, i) => [r - fl[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (rem > 0) { fl[i]++; rem--; } });
  return fl.map(x => x / 100);
}
async function pxSvLoad() {
  const key = PX.site + '|' + PX_SV.from + '|' + PX_SV.to; if (PX_SV.loaded === key) return;
  const today = pxBiz(); let pool = 0; const days = []; const d = new Date(PX_SV.from + 'T12:00:00');
  for (let i = 0; i < 62; i++) { const k = pxISO(d); if (k > PX_SV.to) break; if (k <= today) { const ck = PX.site + k; let L = PX_SV.cache[ck]; if (!L || k >= today) { try { L = await pxLoadSales(k); } catch (e) { L = []; } if (k < today) PX_SV.cache[ck] = L; } let s = 0; L.forEach(x => { if (x.status !== 'void' && x.status !== 'open') s += +x.svc || 0; }); s = pxR2(s); pool += s; days.push([k, s]); } d.setDate(d.getDate() + 1); }
  PX_SV.pool = pxR2(pool); PX_SV.days = days; PX_SV.ros = await pxRosterNames(); PX_SV.loaded = key;
}
const pxSvMgrLike = p => /manager|owner|supervisor|director|\bgm\b|chef de/i.test(String(p || ''));
function pxSvRows() {
  const rs = PX_SV.ros.map(r => { const ex = PX_SV.ex[r.id] != null ? PX_SV.ex[r.id] : pxSvMgrLike(r.position); return { id: r.id, name: r.name, position: r.position || '', ex, w: PX_SV.mode === 'equal' ? 1 : (+PX_SV.w[r.id] >= 0 && PX_SV.w[r.id] !== undefined && PX_SV.w[r.id] !== '' ? +PX_SV.w[r.id] : 1) }; });
  const inc = rs.filter(r => !r.ex), sh = pxSvSplit(PX_SV.pool, inc.map(r => r.w)); inc.forEach((r, i) => { r.amt = sh[i]; }); rs.forEach(r => { if (r.ex) r.amt = 0; }); return rs;
}
async function pxSvView() {
  if (!PX_SV.from) [PX_SV.from, PX_SV.to] = pxSvDefault(); await pxSvLoad();
  const rows = pxSvRows(), id = PX.site + '__' + PX_SV.from + '__' + PX_SV.to; let ex = null, hist = [];
  try { const g = await db.collection('pos_svcruns').doc(id).get(); if (g.exists) ex = g.data(); } catch (e) {}
  try { (await db.collection('pos_svcruns').where('site', '==', PX.site).get()).forEach(d => hist.push(Object.assign({ id: d.id }, d.data()))); hist.sort((a, b) => String(b.from).localeCompare(String(a.from))); } catch (e) {}
  const inc = rows.filter(r => !r.ex), eq = PX_SV.mode === 'equal';
  return `<div style="display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;margin-bottom:.4rem;"><label>Mula</label><input type="date" value="${PX_SV.from}" onchange="pxSvSet('from',this.value)"><label>Hanggang</label><input type="date" value="${PX_SV.to}" onchange="pxSvSet('to',this.value)">
  <button class="btn btn-secondary btn-sm" onclick="pxSvHalf(0)">◀ Nakaraang 15 araw</button><button class="btn btn-secondary btn-sm" onclick="pxSvHalf(1)">Susunod ▶</button></div>
  ${pxHint('📖 Ayon sa <b>RA 11360</b>, ang <b>100%</b> ng service charge ay mapupunta sa mga empleyado (hindi kasama ang managerial) at dapat ibigay <b>kada 2 linggo o dalawang beses sa isang buwan</b> (hindi lalampas 16 araw ang pagitan). Bilang default ay <b>pantay-pantay</b>; puwede ring ayon sa araw/puntos kung nakasulat na napagkasunduan ninyo. Ang lalabas dito ay gabay para sa payroll — i-verify sa DOLE/accountant mo.')}
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.4rem;margin:.4rem 0;"><div class="card"><small>Service charge pool</small><br><b style="font-size:1.3rem;">₱${pxM(PX_SV.pool)}</b></div><div class="card"><small>Kasali</small><br><b style="font-size:1.3rem;">${inc.length}</b></div><div class="card"><small>Bawat isa (average)</small><br><b style="font-size:1.3rem;">₱${pxM(inc.length ? PX_SV.pool / inc.length : 0)}</b></div></div>
  <div style="display:flex;gap:.4rem;margin-bottom:.4rem;"><button class="btn ${eq ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="pxSvSet('mode','equal')">⚖️ Pantay-pantay</button><button class="btn ${eq ? 'btn-secondary' : 'btn-primary'} btn-sm" onclick="pxSvSet('mode','pts')">📊 Ayon sa araw/puntos</button></div>
  ${PX_SV.ros.length ? `<div style="overflow:auto;"><table class="table" style="font-size:.85rem;"><tr><th>Kasali</th><th>Pangalan</th><th>Posisyon</th>${eq ? '' : '<th>Araw/puntos</th>'}<th style="text-align:right;">Share</th></tr>${rows.map(r => `<tr style="${r.ex ? 'opacity:.5;' : ''}"><td><input type="checkbox" ${r.ex ? '' : 'checked'} onchange="pxSvEx('${pxE(r.id)}',!this.checked)" style="width:1.4rem;height:1.4rem;"></td><td>${pxE(r.name)}</td><td>${pxE(r.position)}</td>${eq ? '' : `<td><input type="number" min="0" step="any" value="${r.w}" style="width:5rem;" onchange="pxSvW('${pxE(r.id)}',this.value)"></td>`}<td style="text-align:right;"><b>₱${pxM(r.amt)}</b></td></tr>`).join('')}<tr style="font-weight:700;"><td colspan="${eq ? 3 : 4}">Kabuuan</td><td style="text-align:right;">₱${pxM(rows.reduce((a, r) => a + r.amt, 0))}</td></tr></table></div>` : '<div style="color:#64748b;">Walang laman ang 👥 Roster ng branch na ito. Idagdag muna ang mga empleyado sa Roster tab.</div>'}
  ${ex ? `<div class="card" style="border:1px solid #16a34a;">✅ Na-distribute na ang period na ito (₱${pxM(ex.pool)}, ${pxE(String(ex.at).slice(0, 10))} ni ${pxE(ex.by)}). Hindi na puwedeng i-save ulit.</div>` : ''}
  <div style="display:flex;gap:.4rem;flex-wrap:wrap;margin:.4rem 0;">${ex ? '' : `<button class="btn btn-primary" onclick="pxSvSave()" ${inc.length && PX_SV.pool > 0 ? '' : 'disabled'}>💾 I-save ang distribution</button>`}<button class="btn btn-secondary" onclick="pxSvPrint()">🖨️ Print</button><button class="btn btn-secondary" onclick="pxSvCsv()">⬇️ CSV</button></div>
  <h4>📅 Kada araw</h4><div style="overflow:auto;"><table class="table" style="font-size:.82rem;"><tr><th>Petsa</th><th style="text-align:right;">Service charge</th></tr>${PX_SV.days.map(([k, v]) => `<tr><td>${k}</td><td style="text-align:right;">₱${pxM(v)}</td></tr>`).join('') || '<tr><td colspan="2">Wala pang benta.</td></tr>'}</table></div>
  <h4>🧾 Mga naibigay na</h4>${hist.length ? `<table class="table" style="font-size:.82rem;"><tr><th>Period</th><th style="text-align:right;">Pool</th><th>Kasali</th><th></th></tr>${hist.slice(0, 24).map(h => `<tr><td>${pxE(h.from)} → ${pxE(h.to)}</td><td style="text-align:right;">₱${pxM(h.pool)}</td><td>${(h.rows || []).length}</td><td><button class="btn btn-secondary btn-sm" onclick="pxSvOpen('${pxE(h.from)}','${pxE(h.to)}')">Buksan</button></td></tr>`).join('')}</table>` : '<div style="color:#64748b;">Wala pa.</div>'}`;
}
function pxSvSet(k, v) { if (k === 'mode') PX_SV.mode = v; else { PX_SV[k] = v; PX_SV.loaded = ''; } pxBody(); }
function pxSvOpen(a, b) { PX_SV.from = a; PX_SV.to = b; PX_SV.loaded = ''; pxBody(); }
function pxSvHalf(dir) { const d = new Date(PX_SV.from + 'T12:00:00'), p = n => String(n).padStart(2, '0'); let y = d.getFullYear(), m = d.getMonth(), first = d.getDate() <= 15; if (dir) { if (first) first = false; else { first = true; m++; } } else { if (first) { first = false; m--; } else first = true; } const dt = new Date(y, m, 1); y = dt.getFullYear(); m = dt.getMonth(); const last = new Date(y, m + 1, 0).getDate(); PX_SV.from = y + '-' + p(m + 1) + (first ? '-01' : '-16'); PX_SV.to = y + '-' + p(m + 1) + '-' + p(first ? 15 : last); PX_SV.loaded = ''; pxBody(); }
function pxSvEx(id, v) { PX_SV.ex[id] = v; pxBody(); }
function pxSvW(id, v) { PX_SV.w[id] = v; pxBody(); }
async function pxSvSave() {
  const rows = pxSvRows().filter(r => !r.ex); if (!rows.length || !(PX_SV.pool > 0)) return;
  if (!await pxConfirm('I-save ang distribution ng ₱' + pxM(PX_SV.pool) + ' sa ' + rows.length + ' empleyado (' + PX_SV.from + ' → ' + PX_SV.to + ')? Hindi na ito mababago.', { ok: 'I-save' })) return;
  const id = PX.site + '__' + PX_SV.from + '__' + PX_SV.to;
  try { await db.collection('pos_svcruns').doc(id).set({ company: pxCo(), site: PX.site, from: PX_SV.from, to: PX_SV.to, pool: PX_SV.pool, mode: PX_SV.mode, rows: rows.map(r => ({ id: r.id, name: r.name, position: r.position, w: r.w, amt: r.amt })), by: String(pxMe().email || ''), at: new Date().toISOString() }); } catch (e) { pxAlert('Hindi na-save: ' + e.message); return; }
  if (typeof pxAudit === 'function') pxAudit('SVC_DIST', id, { from: PX_SV.from, to: PX_SV.to, pool: PX_SV.pool, n: rows.length });
  pxToast('Na-save ang distribution'); pxBody();
}
function pxSvPrint() {
  const rows = pxSvRows().filter(r => !r.ex), info = pxSite().name || '';
  pxPrint(`<html><body style="font-family:sans-serif;font-size:13px;"><h3>Service Charge Distribution — ${pxE(info)}</h3><div>${PX_SV.from} → ${PX_SV.to} · Pool ₱${pxM(PX_SV.pool)} · ${PX_SV.mode === 'equal' ? 'Pantay-pantay' : 'Ayon sa araw/puntos'}</div><table style="width:100%;border-collapse:collapse;margin-top:8px;"><tr><th align="left">Pangalan</th><th align="left">Posisyon</th><th align="right">Share</th><th align="left" style="width:140px;">Pirma</th></tr>${rows.map(r => `<tr style="border-top:1px solid #999;"><td style="padding:8px 0;">${pxE(r.name)}</td><td>${pxE(r.position)}</td><td align="right">₱${pxM(r.amt)}</td><td></td></tr>`).join('')}<tr style="border-top:2px solid #000;font-weight:bold;"><td colspan="2">TOTAL</td><td align="right">₱${pxM(rows.reduce((a, r) => a + r.amt, 0))}</td><td></td></tr></table></body></html>`);
}
function pxSvCsv() { const rows = pxSvRows().filter(r => !r.ex); pxDownload('service-charge-' + PX_SV.from + '_' + PX_SV.to + '.csv', ['ID,Pangalan,Posisyon,Araw/Puntos,Share'].concat(rows.map(r => [r.id, r.name, r.position, r.w, r.amt.toFixed(2)].map(pxCsvCell).join(','))).concat([',,,TOTAL,' + PX_SV.pool.toFixed(2)]).join('\n')); }
