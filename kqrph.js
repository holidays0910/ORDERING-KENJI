/* kqrph.js — QR Ph na may halaga: kinukuha ang SARILING merchant QR Ph ng negosyo (galing bangko/GCash/Maya Business), nilalagyan ng eksaktong halaga ng bill, at ipinapakita sa customer.
   Walang server/gateway/bayad. HINDI nito nakukumpirma ang bayad — ang cashier pa rin ang magkukumpirma sa app/SMS at maglalagay ng reference no. */
function pxCrc16(s) { let c = 0xFFFF; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let b = 0; b < 8; b++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
function pxEmvParse(s) { s = String(s || '').trim(); const out = []; let i = 0; while (i < s.length) { const t = s.substr(i, 2), l = parseInt(s.substr(i + 2, 2), 10); if (!/^\d{2}$/.test(t) || !(l >= 0) || i + 4 + l > s.length) return null; out.push([t, s.substr(i + 4, l)]); i += 4 + l; } return out; }
function pxEmvCheck(s) { s = String(s || '').trim(); const T = pxEmvParse(s); if (!T || T[0][0] !== '00' || T[T.length - 1][0] !== '63' || s.slice(-8, -4) !== '6304') return 'Hindi mukhang QR Ph/EMV na code (dapat nagsisimula sa 000201 at may CRC sa dulo).'; if (pxCrc16(s.slice(0, -4)) !== s.slice(-4).toUpperCase()) return 'Sira ang CRC ng code — kopyahin ulit nang buo.'; if (!T.some(x => +x[0] >= 26 && +x[0] <= 51)) return 'Walang merchant account info sa code.'; return ''; }
function pxEmvAmount(payload, amount) {
  const T = pxEmvParse(payload).filter(x => x[0] !== '63' && x[0] !== '54' && x[0] !== '01'); T.push(['01', '12'], ['54', (+amount).toFixed(2)]); T.sort((a, b) => a[0].localeCompare(b[0]));
  const s = T.map(([t, v]) => t + String(v.length).padStart(2, '0') + v).join('') + '6304'; return s + pxCrc16(s);
}
function pxQrphCfg() { return (PX.cfg && PX.cfg.qrph) || {}; }
function pxQrphGet() { const c = pxQrphCfg(); return c[PX.site] || c._ || ''; }
function pxQrphLib() { return new Promise(ok => { if (window.QRCode) return ok(true); const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; sc.onload = () => ok(!!window.QRCode); sc.onerror = () => ok(false); document.head.appendChild(sc); setTimeout(() => ok(!!window.QRCode), 6000); }); }
{ const o = pxPayForm; pxPayForm = function () { const r = o.apply(this, arguments); try { if (PX_PD && PX_PD.mode === 'qrph' && pxQrphGet()) { const a = document.getElementById('pd-amt'); if (a && !document.getElementById('pd-qrb')) a.insertAdjacentHTML('afterend', '<button id="pd-qrb" type="button" class="btn btn-primary" style="width:100%;margin:.4rem 0;padding:.7rem;" onclick="pxQrphShow()">🔳 Ipakita ang QR sa customer</button>'); } } catch (e) {} return r; }; }
async function pxQrphShow() {
  const a = document.getElementById('pd-amt'), amt = pxR2(+(a && a.value) || 0), P = pxQrphGet(); if (!(amt > 0)) { pxToast('Ilagay muna ang halaga.'); return; }
  const code = pxEmvAmount(P, amt);
  pxOv('px-qrph', `<div style="text-align:center;"><h3 style="margin:0 0 .3rem;">🔳 QR Ph</h3><div style="font-size:2rem;font-weight:800;">₱${pxM(amt)}</div><div id="qrph-img" style="display:inline-block;background:#fff;padding:12px;margin:.5rem 0;border-radius:.5rem;min-width:240px;min-height:240px;"></div><div style="font-size:.85rem;color:#64748b;">I-scan gamit ang GCash, Maya o app ng bangko. Hintayin ang <b>"Payment received"</b> sa inyong app/SMS bago ituloy.</div><button class="btn btn-secondary" style="width:100%;margin-top:.6rem;padding:.7rem;" onclick="pxOvHide('px-qrph')">Isara</button></div>`, 10400);
  const ok = await pxQrphLib(), box = document.getElementById('qrph-img'); if (!box) return; if (ok) { box.innerHTML = ''; new QRCode(box, { text: code, width: 240, height: 240, correctLevel: QRCode.CorrectLevel.M }); } else box.innerHTML = '<div style="color:#dc2626;padding:1rem;">Hindi ma-load ang QR library (kailangan ng internet). Subukan ulit.</div>';
}
/* ---------- Setup ---------- */
function pxQrphView() {
  const c = pxQrphCfg(), cur = c[PX.site] || '', def = c._ || '';
  pxModal(`<h3 style="margin-top:0;">🔳 QR Ph (sariling QR)</h3>${pxHint('📖 I-paste dito ang <b>laman</b> ng static QR Ph ng negosyo (galing bangko, GCash Business o Maya Business). Para makuha: i-scan ang QR gamit ang kahit anong QR scanner app at kopyahin ang text na nagsisimula sa <b>000201</b>. Ilalagay ng POS ang eksaktong halaga ng bill sa QR. <b>Hindi nito nakukumpirma ang bayad</b> — tingnan pa rin ang app/SMS at ilagay ang reference no.')}
  ${pxLbl('Para sa branch na ito (' + pxE(pxSite().name || '') + ')', 'Kung blangko, gagamitin ang default sa ibaba.')}<textarea id="qp-s" rows="3" style="width:100%;box-sizing:border-box;font-family:monospace;font-size:.75rem;">${pxE(cur)}</textarea>
  ${pxLbl('Default (lahat ng branch)', '')}<textarea id="qp-d" rows="3" style="width:100%;box-sizing:border-box;font-family:monospace;font-size:.75rem;">${pxE(def)}</textarea>
  ${'BarcodeDetector' in window ? '<label class="btn btn-secondary btn-sm" style="margin-top:.3rem;">📷 I-scan mula sa larawan<input type="file" accept="image/*" style="display:none;" onchange="pxQrphImg(this)"></label>' : ''}
  <div id="qp-e" style="color:#dc2626;font-weight:700;margin-top:.3rem;"></div>
  <div style="display:flex;gap:.4rem;margin-top:.5rem;"><button class="btn btn-secondary" style="flex:1;" onclick="pxClose()">Isara</button><button class="btn btn-primary" style="flex:2;" onclick="pxQrphSave()">💾 I-save</button></div>`);
}
async function pxQrphImg(inp) { try { const f = inp.files[0]; if (!f) return; const bm = await createImageBitmap(f), r = await new BarcodeDetector({ formats: ['qr_code'] }).detect(bm); if (r[0]) { document.getElementById('qp-s').value = r[0].rawValue; document.getElementById('qp-e').textContent = ''; } else document.getElementById('qp-e').textContent = 'Walang nakitang QR sa larawan.'; } catch (e) { document.getElementById('qp-e').textContent = 'Hindi mabasa ang larawan.'; } }
async function pxQrphSave() {
  const s = document.getElementById('qp-s').value.trim(), d = document.getElementById('qp-d').value.trim(), er = document.getElementById('qp-e');
  for (const v of [s, d]) if (v) { const m = pxEmvCheck(v); if (m) { er.textContent = m; return; } }
  const c = Object.assign({}, pxQrphCfg()); if (s) c[PX.site] = s; else delete c[PX.site]; if (d) c._ = d; else delete c._;
  try { await pxStnPersist({ qrph: c }); if (typeof pxAudit === 'function') pxAudit('QRPH_SAVE', PX.site, {}); } catch (e) { er.textContent = e.message; return; } pxClose(); pxToast('Na-save ang QR Ph');
}
