/* usage.js — Firebase Usage (Super Admin lang): totoong Firestore reads/writes/deletes ngayong araw (mula sa Google Cloud Monitoring via Apps Script).
   Config: system_settings/usage_config {url, secret} (Super Admin lang ang nakakabasa/nakakasulat). Setup: tingnan ang Usage_Apps_Script.gs */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var isSA = function () { try { return typeof superAdminIsMe === 'function' && superAdminIsMe(); } catch (e) { return false; } };
  var N = function (n) { return (+n || 0).toLocaleString('en-US'); };
  var col = function (p) { return p >= 90 ? '#dc2626' : p >= 70 ? '#ea580c' : '#16a34a'; };
  var LBL = { reads: 'Reads', writes: 'Writes', deletes: 'Deletes' };
  function manila(iso) { try { return new Date(iso).toLocaleString('en-PH', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', month: 'short', day: 'numeric' }); } catch (e) { return iso; } }
  function close() { var o = $('kus-ov'); if (o) o.remove(); }
  async function cfg() { try { var d = await db.collection('system_settings').doc('usage_config').get(); return d.exists ? d.data() : {}; } catch (e) { return { _err: e.message }; } }
  function shell(inner) {
    var o = $('kus-ov'); if (!o) { o = document.createElement('div'); o.id = 'kus-ov'; o.style.cssText = 'position:fixed;inset:0;z-index:10040;background:rgba(15,23,42,.6);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:1rem;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)'; o.addEventListener('click', function (e) { if (e.target === o) close(); }); document.body.appendChild(o); }
    o.innerHTML = '<div style="background:#fff;color:#0f172a;border-radius:.8rem;padding:1rem;max-width:560px;width:100%;margin:auto;font:14px/1.45 system-ui,sans-serif"><div style="display:flex;align-items:center;gap:.5rem"><b style="flex:1;font-size:1.1rem">📈 Firebase Usage (Firestore)</b><button type="button" id="kus-r" style="min-height:40px;padding:.3rem .7rem">🔄</button></div>' + inner + '<div style="text-align:right;margin-top:.8rem"><button type="button" id="kus-x" style="min-height:44px;padding:.5rem 1.2rem;font-size:1rem;border-radius:.5rem;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;cursor:pointer">Isara</button></div></div>';
    $('kus-x').onclick = close; $('kus-r').onclick = function () { open(true); };
  }
  function setup(c, err) {
    shell((err ? '<div style="background:#fee2e2;color:#991b1b;padding:.5rem;border-radius:.4rem;margin:.6rem 0">⚠️ ' + E(err) + '</div>' : '') + '<p style="color:#475569">Ilagay ang Web app URL at Secret ng <b>Usage_Apps_Script.gs</b> (tingnan ang setup steps sa taas ng file).</p><label>Web app URL</label><input id="kus-u" value="' + E(c.url || '') + '" style="width:100%;font-size:16px"><label>Secret</label><input id="kus-s" type="password" value="' + E(c.secret || '') + '" style="width:100%;font-size:16px"><div style="margin-top:.6rem"><button type="button" id="kus-sv" style="min-height:44px;padding:.4rem 1rem;background:#2563eb;color:#fff;border:0;border-radius:.5rem">💾 I-save at subukan</button></div>');
    $('kus-sv').onclick = async function () { var u = $('kus-u').value.trim(), s = $('kus-s').value.trim(); if (!/^https:\/\/script\.google\.com\//.test(u) || !s) return setup({ url: u, secret: s }, 'Ang URL ay dapat nagsisimula sa https://script.google.com/ at kailangan ang secret.'); try { await db.collection('system_settings').doc('usage_config').set({ url: u, secret: s }); } catch (e) { return setup({ url: u, secret: s }, 'Hindi na-save: ' + e.message); } open(true); };
  }
  async function open(fresh) {
    if (!isSA()) return alert('Super Admin lang.');
    shell('<p>Kinukuha…</p>'); var c = await cfg();
    if (c._err) return setup({}, 'Hindi mabasa ang config: ' + c._err + ' (na-publish ba ang bagong firestore.rules?)');
    if (!c.url || !c.secret) return setup(c);
    var j; try { var r = await fetch(c.url + (c.url.indexOf('?') < 0 ? '?' : '&') + 'secret=' + encodeURIComponent(c.secret) + (fresh ? '&fresh=1' : ''), { method: 'GET', redirect: 'follow' }); j = await r.json(); } catch (e) { return setup(c, 'Hindi maabot ang script: ' + e.message + '. Tiyaking "Anyone" ang access ng deployment.'); }
    if (!j || !j.ok) return setup(c, 'Error mula sa script: ' + ((j && j.error) || 'walang sagot'));
    var L = j.limits, bars = ['reads', 'writes', 'deletes'].map(function (k) { var v = j.today[k] || 0, p = Math.min(100, Math.round(v / L[k] * 100)); return '<div style="margin:.7rem 0"><div style="display:flex"><b style="flex:1">' + LBL[k] + '</b><span><b style="color:' + col(p) + '">' + N(v) + '</b> / ' + N(L[k]) + ' (' + p + '%)</span></div><div style="background:#e2e8f0;border-radius:6px;height:14px;overflow:hidden"><div style="width:' + p + '%;background:' + col(p) + ';height:14px"></div></div></div>'; }).join('');
    var hist = Object.keys(j.history).sort().reverse(), over = 0, peak = 0; hist.forEach(function (d) { var p = Math.round((j.history[d].reads || 0) / L.reads * 100); if (p >= 80) over++; if (p > peak) peak = p; });
    var top = Math.max(Math.round((j.today.reads || 0) / L.reads * 100), Math.round((j.today.writes || 0) / L.writes * 100));
    var msg = top >= 90 ? '🔴 Malapit na sa limit ngayong araw. Kapag lumampas, titigil ang pagbabasa/pagsusulat hanggang sa reset.' : top >= 70 ? '🟠 Mataas na ang gamit ngayong araw.' : '🟢 Ligtas pa ngayong araw.';
    shell('<div style="margin:.5rem 0;padding:.5rem;border-radius:.5rem;background:#f1f5f9">' + msg + '</div>' + bars +
      '<div style="font-size:.82rem;color:#64748b">Araw (Pacific): ' + E(j.ptDate) + ' · Reset: <b>' + E(manila(j.resetAt)) + '</b> (oras ng Maynila) · Na-update: ' + E(manila(j.asOf)) + '<br>May ilang minutong delay ang Google sa mga numero.</div>' +
      '<h4 style="margin:.9rem 0 .3rem">Nakaraang 6 na araw (Reads)</h4><table style="width:100%;border-collapse:collapse"><tbody>' + hist.map(function (d) { var h = j.history[d], p = Math.round((h.reads || 0) / L.reads * 100); return '<tr style="border-top:1px solid #e2e8f0"><td style="padding:.25rem 0">' + E(d) + '</td><td style="text-align:right">' + N(h.reads) + ' reads</td><td style="text-align:right;color:' + col(p) + '"><b>' + p + '%</b></td><td style="text-align:right;color:#64748b">' + N(h.writes) + ' writes</td></tr>'; }).join('') + '</tbody></table>' +
      '<div style="margin-top:.6rem;padding:.5rem;border-radius:.5rem;background:#eff6ff;color:#1e3a8a;font-size:.85rem">📖 Sa nakaraang 6 na araw: <b>' + over + '</b> araw na ≥80% ng reads (pinakamataas: ' + peak + '%). Kung madalas ≥80% o may araw na umabot ng 100%, panahon nang pag-isipan ang pag-upgrade (Blaze) o bawasan ang reads.</div>' +
      '<div style="margin-top:.5rem"><button type="button" id="kus-c" style="min-height:40px;padding:.3rem .8rem">⚙️ Palitan ang URL / Secret</button></div>');
    $('kus-c').onclick = function () { setup(c); };
  }
  function mount() {
    if ($('kus-menu') || !isSA()) return; var pos = document.querySelector('.menu-item[data-module="pos"]'); if (!pos) return;
    var m = document.createElement('a'); m.id = 'kus-menu'; m.href = 'javascript:void(0)'; m.className = pos.className; m.innerHTML = '<i>📈</i> Firebase Usage (Super Admin)'; m.onclick = function () { open(false); };
    var an = $('menu-syshealth') || $('kerr-menu'); if (an) an.insertAdjacentElement('afterend', m); else pos.parentNode.appendChild(m);
  }
  window.kUsage = { open: open };
  var boot = function () { setInterval(function () { try { mount(); } catch (e) {} }, 3000); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
