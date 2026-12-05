/* tkmedia.js — Larawan at video sa Ticket (walang limit sa dami; video hanggang 30 segundo).
   Naka-save sa Firestore (collection tk_media) dahil walang bayad na Storage sa Spark plan.
   Larawan: kino-compress sa browser. Video: nire-record sa loob ng app (mababang bitrate) at hinahati sa chunks. */
const TKM = { pend: [], max: 30, rec: null };
const tkmId = () => 'M' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const tkmE = s => (typeof tkE === 'function' ? tkE(s) : String(s == null ? '' : s));
function tkmFileImg(file) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { try { let w = im.naturalWidth, h = im.naturalHeight; const k = Math.min(1, 1280 / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); let q = 0.72, d = c.toDataURL('image/jpeg', q); while (d.length > 690000 && q > 0.3) { q -= 0.1; d = c.toDataURL('image/jpeg', q); } URL.revokeObjectURL(u); d.length > 690000 ? rej(new Error('Masyadong malaki ang larawan.')) : res(d); } catch (e) { rej(e); } };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('Hindi mabasa ang larawan (HEIC?). Subukan ang camera button.')); };
    im.src = u;
  });
}
function tkmBlobB64(blob) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(new Error('Hindi mabasa ang video.')); r.readAsDataURL(blob); }); }
async function tkmAddFiles(inp) {
  const fs = Array.from(inp.files || []); inp.value = '';
  for (const f of fs) {
    try {
      if (/^image\//.test(f.type)) TKM.pend.push({ kind: 'img', mime: 'image/jpeg', parts: [(await tkmFileImg(f)).split(',')[1]] });
      else if (/^video\//.test(f.type)) { if (f.size > 3.5e6) { await tkmAlert('Masyadong malaki ang video (' + (f.size / 1048576).toFixed(1) + ' MB). Gamitin ang 🎥 Mag-record (30s) para maliit ang file.'); continue; } TKM.pend.push(await tkmPackVideo(f, f.type)); }
    } catch (e) { await tkmAlert(e.message); }
  }
  tkmRedraw();
}
async function tkmPackVideo(blob, mime) { const b64 = await tkmBlobB64(blob), parts = []; for (let i = 0; i < b64.length; i += 680000) parts.push(b64.slice(i, i + 680000)); return { kind: 'vid', mime: mime || 'video/webm', parts }; }
const tkmAlert = m => (typeof tkAlert === 'function' ? tkAlert(m) : alert(m));
function tkmBox() {
  return `<div id="tkm-box" style="border:1px dashed #94a3b8;border-radius:8px;padding:.5rem"><label style="font-size:.8rem;font-weight:600">📎 Larawan / Video <small style="font-weight:400;color:#64748b">(kasing dami ng kailangan; video hanggang 30 segundo)</small></label><div id="tkm-pend" style="display:flex;gap:.4rem;flex-wrap:wrap;margin:.4rem 0"></div>${tkmBtns()}</div>`;
}
function tkmBtns() {
  return `<div style="display:flex;gap:.4rem;flex-wrap:wrap"><label class="btn btn-secondary btn-sm" style="cursor:pointer;margin:0">➕ 📷 Kuhanan<input type="file" accept="image/*" capture="environment" style="display:none" onchange="tkmAddFiles(this)"></label><label class="btn btn-secondary btn-sm" style="cursor:pointer;margin:0">➕ 🖼️ Pumili<input type="file" accept="image/*,video/*" multiple style="display:none" onchange="tkmAddFiles(this)"></label><button type="button" class="btn btn-secondary btn-sm" onclick="tkmRecord()">➕ 🎥 Mag-record (30s)</button></div>`;
}
function tkmThumb(m, i) {
  const x = m.kind === 'img' ? `<img src="data:image/jpeg;base64,${m.parts[0]}" style="width:64px;height:64px;object-fit:cover;border-radius:6px">` : `<div style="width:64px;height:64px;border-radius:6px;background:#1e293b;color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.4rem">🎥</div>`;
  return `<div style="position:relative">${x}<button type="button" onclick="tkmRm(${i})" style="position:absolute;top:-6px;right:-6px;border:0;border-radius:50%;width:22px;height:22px;background:#dc2626;color:#fff;cursor:pointer">×</button></div>`;
}
function tkmRedraw() { const e = document.getElementById('tkm-pend'); if (e) e.innerHTML = TKM.pend.map(tkmThumb).join('') || '<small style="color:#94a3b8">Wala pang naka-attach.</small>'; }
function tkmRm(i) { TKM.pend.splice(i, 1); tkmRedraw(); }
function tkmReset() { TKM.pend = []; }
async function tkmFlush(ticketId) {
  const me = (typeof tkMe === 'function' ? tkMe() : {}).email || '', base = Date.now();
  for (let i = 0; i < TKM.pend.length; i++) { const m = TKM.pend[i]; await db.collection('tk_media').doc(tkmId()).set({ ticket: ticketId, by: me, at: new Date().toISOString(), seq: base + i, kind: m.kind, mime: m.mime, parts: m.parts.length, i: 0, d: m.parts[0] }); for (let k = 1; k < m.parts.length; k++) await db.collection('tk_media').doc(tkmId()).set({ ticket: ticketId, by: me, at: new Date().toISOString(), seq: base + i, kind: m.kind, mime: m.mime, parts: m.parts.length, i: k, d: m.parts[k] }); }
  const n = TKM.pend.length; TKM.pend = []; return n;
}
/* ---- pagre-record ng video sa loob ng app ---- */
async function tkmRecord() {
  if (!navigator.mediaDevices || !window.MediaRecorder) { await tkmAlert('Hindi sinusuportahan ng browser na ito ang pag-record. Gamitin ang 🖼️ Pumili.'); return; }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }, audio: true }); } catch (e) { try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch (e2) { await tkmAlert('Hindi mabuksan ang camera: ' + e2.message + '\nPayagan ang camera sa browser.'); return; } }
  const o = document.createElement('div'); o.id = 'tkm-rec'; o.style.cssText = 'position:fixed;inset:0;background:#000d;z-index:10100;display:flex;align-items:center;justify-content:center;padding:8px';
  o.innerHTML = `<div style="background:#fff;border-radius:12px;padding:.8rem;width:min(520px,100%)"><div style="display:flex;justify-content:space-between;align-items:center"><b>🎥 Mag-record (hanggang ${TKM.max} segundo)</b><button class="btn btn-secondary btn-sm" id="tkm-x">✖ Isara</button></div><video id="tkm-v" autoplay muted playsinline style="width:100%;border-radius:8px;background:#000;margin:.5rem 0;max-height:60vh"></video><div style="display:flex;gap:.5rem;align-items:center"><button class="btn btn-danger" id="tkm-go" style="flex:1;padding:.7rem">⏺ Simulan</button><b id="tkm-t" style="min-width:56px;text-align:right">0 / ${TKM.max}s</b></div></div>`;
  document.body.appendChild(o); const v = o.querySelector('#tkm-v'); v.srcObject = stream;
  const types = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'], mt = types.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  let rec = null, chunks = [], tm = null, sec = 0, saved = false;
  const stopTracks = () => { try { stream.getTracks().forEach(t => t.stop()); } catch (e) {} };
  const closeAll = () => { clearInterval(tm); stopTracks(); o.remove(); };
  const finish = async () => { clearInterval(tm); const blob = new Blob(chunks, { type: (rec && rec.mimeType) || mt || 'video/webm' }); stopTracks(); saved = true; o.remove(); if (blob.size > 3.5e6) { await tkmAlert('Masyadong malaki ang na-record (' + (blob.size / 1048576).toFixed(1) + ' MB). Paikliin o ulitin.'); return; } try { TKM.pend.push(await tkmPackVideo(blob, blob.type)); tkmRedraw(); } catch (e) { await tkmAlert(e.message); } };
  o.querySelector('#tkm-x').onclick = async () => { if (rec && rec.state === 'recording') { if (!(typeof tkOk === 'function' ? await tkOk('Itigil at itapon ang kasalukuyang record?') : confirm('Itapon ang record?'))) return; rec.onstop = null; try { rec.stop(); } catch (e) {} } closeAll(); };
  o.querySelector('#tkm-go').onclick = () => {
    const b = o.querySelector('#tkm-go');
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    try { rec = new MediaRecorder(stream, Object.assign({ videoBitsPerSecond: 350000, audioBitsPerSecond: 32000 }, mt ? { mimeType: mt } : {})); } catch (e) { tkmAlert('Hindi masimulan ang record: ' + e.message); return; }
    chunks = []; sec = 0; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); }; rec.onstop = finish; rec.start(1000); b.textContent = '⏹ Itigil at gamitin';
    tm = setInterval(() => { sec++; const t = o.querySelector('#tkm-t'); if (t) t.textContent = sec + ' / ' + TKM.max + 's'; if (sec >= TKM.max && rec.state === 'recording') rec.stop(); }, 1000);
  };
}
/* ---- pagtingin sa detalye ng ticket ---- */
async function tkmView(ticketId, canAdd) {
  const host = document.getElementById('tkm-view'); if (!host) return;
  host.innerHTML = '<small style="color:#94a3b8">Kinukuha ang mga larawan/video…</small>';
  let docs = []; try { (await db.collection('tk_media').where('ticket', '==', ticketId).get()).forEach(d => docs.push(d.data())); } catch (e) { host.innerHTML = '<small style="color:#dc2626">Hindi ma-load ang media: ' + tkmE(e.message) + '</small>'; return; }
  const G = {}; docs.forEach(d => { (G[d.seq] = G[d.seq] || []).push(d); });
  const items = Object.keys(G).map(Number).sort((a, b) => a - b).map(sq => { const p = G[sq].sort((a, b) => a.i - b.i); return { kind: p[0].kind, mime: p[0].mime, ok: p.length === p[0].parts, data: p.map(x => x.d).join(''), by: p[0].by }; });
  window.__tkmItems = items;
  host.innerHTML = `<b style="font-size:.85rem">📎 Larawan / Video (${items.length})</b><div style="display:flex;gap:.4rem;flex-wrap:wrap;margin:.3rem 0">${items.map((m, i) => !m.ok ? '<div style="width:72px;height:72px;border-radius:6px;background:#fee2e2;font-size:.65rem;padding:.2rem">Kulang ang data</div>' : m.kind === 'img' ? `<img src="data:${m.mime};base64,${m.data}" onclick="tkmShow(${i})" style="width:72px;height:72px;object-fit:cover;border-radius:6px;cursor:pointer">` : `<div onclick="tkmShow(${i})" style="width:72px;height:72px;border-radius:6px;background:#1e293b;color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.6rem;cursor:pointer">▶</div>`).join('') || '<small style="color:#94a3b8">Wala pa.</small>'}</div>${canAdd ? tkmAddUi(ticketId) : ''}`;
}
function tkmAddUi(id) { return `<div id="tkm-box">${'<div id="tkm-pend" style="display:flex;gap:.4rem;flex-wrap:wrap;margin:.3rem 0"></div>'}${tkmBtns()}<button class="btn btn-primary btn-sm" style="margin-top:.4rem;display:none" id="tkm-up" onclick="tkmUpload('${id}')">⬆️ I-upload</button></div>`; }
async function tkmUpload(id) { const b = document.getElementById('tkm-up'); if (b) { b.disabled = true; b.textContent = 'Ina-upload…'; } try { const n = await tkmFlush(id); if (typeof tkToast === 'function') tkToast('✅ ' + n + ' file ang naidagdag'); } catch (e) { await tkmAlert('Hindi na-upload: ' + e.message); if (b) { b.disabled = false; b.textContent = '⬆️ I-upload'; } return; } tkmView(id, true); }
const _tkmRedraw = tkmRedraw;
tkmRedraw = function () { _tkmRedraw(); const b = document.getElementById('tkm-up'); if (b) b.style.display = TKM.pend.length ? '' : 'none'; };
function tkmShow(i) {
  const m = (window.__tkmItems || [])[i]; if (!m) return; const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;background:#000e;z-index:10120;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px'; let url = '';
  if (m.kind === 'vid') { const bin = atob(m.data), a = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k); url = URL.createObjectURL(new Blob([a], { type: m.mime })); }
  o.innerHTML = `<button class="btn btn-secondary" style="margin-bottom:.5rem">✖ Isara</button>${m.kind === 'img' ? `<img src="data:${m.mime};base64,${m.data}" style="max-width:100%;max-height:85vh">` : `<video src="${url}" controls autoplay playsinline style="max-width:100%;max-height:85vh"></video>`}`;
  o.querySelector('button').onclick = () => { if (url) URL.revokeObjectURL(url); o.remove(); }; document.body.appendChild(o);
}
