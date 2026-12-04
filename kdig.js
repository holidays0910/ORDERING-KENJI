/* kdig.js — Daily Summary (isang pindot na buod ng araw para sa owner; kopyahin/ibahagi sa Messenger). */
const PX_DG = { date: '' };
{ const o = pxTabs; pxTabs = function () { const t = o.apply(this, arguments); if (pxMgr()) { const i = t.findIndex(x => x[0] === 'sales'); t.splice(i < 0 ? t.length : i + 1, 0, ['dig', '📰 Daily Summary']); } return t; }; }
{ const o = pxBody; pxBody = async function () { if (PX.tab === 'dig') { const b = document.getElementById('px-body'); if (!b) return; try { const h = await pxDgView(); if (PX.tab === 'dig' && typeof h === 'string') b.innerHTML = h; } catch (e) { b.innerHTML = '<div style="color:#dc2626;">Error: ' + pxE(e.message) + '</div>'; } return; } return o.apply(this, arguments); }; }
async function pxDgData(date) {
  const L = await pxLoadSales(date), R = []; try { (await db.collection('pos_refunds').where('site', '==', PX.site).where('date', '==', date).get()).forEach(d => R.push(d.data())); } catch (e) {}
  const ok = L.filter(s => s.status !== 'void' && s.status !== 'open'), Z = pxZCalc(L.filter(s => s.status !== 'open'), R), items = {}, ch = {};
  ok.forEach(s => { (s.items || []).forEach(l => { if (l._s || !l.name) return; const k = l.name; items[k] = items[k] || { q: 0, a: 0 }; items[k].q += +l.qty || 0; items[k].a += (+l.qty || 0) * (+l.price || 0); }); const c = s.chName || (s.channel && PX_CHN[s.channel]) || 'Dine-in'; ch[c] = pxR2((ch[c] || 0) + (+s.total || 0)); });
  const top = Object.entries(items).sort((a, b) => b[1].q - a[1].q).slice(0, 5);
  let fb = null; try { const f = []; (await db.collection('pos_feedback').where('site', '==', PX.site).where('date', '==', date).get()).forEach(d => f.push(d.data())); if (f.length) fb = { n: f.length, avg: f.reduce((a, x) => a + (+x.all || 0), 0) / f.length, low: f.filter(x => x.all <= 2).length }; } catch (e) {}
  return { Z, n: ok.length, avgTicket: ok.length ? pxR2(Z.total / ok.length) : 0, top, ch, fb };
}
function pxDgText(date, D, W) {
  const m = pxM, s = pxSite().name || '', diff = W && W.Z.total > 0 ? Math.round((D.Z.total - W.Z.total) / W.Z.total * 100) : null, z = D.Z;
  const L = [`📰 ${s} — ${date}`, `💰 Benta: ₱${m(z.total)} (${D.n} resibo, avg ₱${m(D.avgTicket)})`];
  if (diff != null) L.push(`${diff >= 0 ? '📈' : '📉'} ${diff >= 0 ? '+' : ''}${diff}% vs nakaraang linggo (₱${m(W.Z.total)})`);
  if (z.refAmt > 0 || z.voidN) L.push(`↩️ Refund: ₱${m(z.refAmt)} (${z.refN}) · ❌ Void: ${z.voidN} (₱${m(z.voidAmt)})`);
  L.push(`💵 Net matapos refund: ₱${m(z.net)}`, `🧾 Service charge: ₱${m(z.svc)} · VAT: ₱${m(z.vatAmt)}`);
  const modes = Object.entries(z.modes || {}).filter(x => +x[1] > 0); if (modes.length) L.push('💳 ' + modes.map(([k, v]) => `${(PX_MODES[k] || k).replace(/^\S+\s/, '')} ₱${m(v)}`).join(' · '));
  const ch = Object.entries(D.ch); if (ch.length > 1) L.push('🛵 ' + ch.map(([k, v]) => `${k} ₱${m(v)}`).join(' · '));
  if (D.top.length) L.push('🏆 Top: ' + D.top.map(([k, v]) => `${k} ×${v.q}`).join(', '));
  if (D.fb) L.push(`⭐ Feedback: ${D.fb.avg.toFixed(1)}/5 (${D.fb.n} sagot${D.fb.low ? ', ' + D.fb.low + ' mababa' : ''})`);
  return L.join('\n');
}
async function pxDgView() {
  if (!PX_DG.date) PX_DG.date = pxBiz(); const d = new Date(PX_DG.date + 'T12:00:00'); d.setDate(d.getDate() - 7);
  const D = await pxDgData(PX_DG.date), W = await pxDgData(pxISO(d)), text = pxDgText(PX_DG.date, D, W); PX_DG.text = text;
  return `<div style="display:flex;gap:.4rem;align-items:center;flex-wrap:wrap;margin-bottom:.4rem;"><input type="date" value="${PX_DG.date}" onchange="PX_DG.date=this.value;pxBody()"><button class="btn btn-secondary btn-sm" onclick="PX_DG.date=pxBiz();pxBody()">Ngayon</button></div>
  ${pxHint('📖 Isang pindot na buod ng araw. Kopyahin o ibahagi sa Messenger/Viber ng may-ari. (Ang awtomatikong pagpapadala tuwing gabi ay nangangailangan ng server — hindi pa kasama sa libreng plano.)')}
  <pre id="dg-t" style="white-space:pre-wrap;background:#f8fafc;border:1px solid #e2e8f0;border-radius:.5rem;padding:.7rem;font-family:inherit;font-size:.95rem;">${pxE(text)}</pre>
  <div style="display:flex;gap:.4rem;flex-wrap:wrap;"><button class="btn btn-primary" onclick="pxDgCopy()">📋 Kopyahin</button>${navigator.share ? '<button class="btn btn-secondary" onclick="pxDgShare()">📤 Ibahagi</button>' : ''}</div>`;
}
async function pxDgCopy() { try { await navigator.clipboard.writeText(PX_DG.text); pxToast('Nakopya na'); } catch (e) { const t = document.getElementById('dg-t'); if (t) { const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } pxToast('Piliin at kopyahin (Ctrl/Cmd+C)'); } }
function pxDgShare() { try { navigator.share({ text: PX_DG.text }); } catch (e) {} }
