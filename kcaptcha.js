/* kcaptcha.js — sariling slide-puzzle CAPTCHA (walang third-party). Gamitin: if (!(await kcaptcha.require())) return;
   Ang larawan ay random bawat beses; kailangang i-slide ang piraso sa butas. Sinusuri rin ang galaw (bilis, dami ng hakbang)
   para hindi basta ma-script. Limitado: ito ay client-side — pampigil sa bot at spam sa form, hindi kapalit ng mahigpit na rules. */
(function () {
  var W = 300, H = 150, S = 42, K = 9, FAILS = 'k_cap_fail', busy = null;
  function rnd(n) { var a = new Uint32Array(1); (window.crypto || window.msCrypto).getRandomValues(a); return a[0] / 4294967296 * n; }
  function ri(a, b) { return Math.floor(a + rnd(b - a + 1)); }
  function shape(c, x, y) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + S / 2 - K, y); c.arc(x + S / 2, y, K, Math.PI, 0, false); c.lineTo(x + S, y); c.lineTo(x + S, y + S / 2 - K); c.arc(x + S, y + S / 2, K, -Math.PI / 2, Math.PI / 2, false); c.lineTo(x + S, y + S); c.lineTo(x, y + S); c.closePath(); }
  function scene(c) {
    var g = c.createLinearGradient(0, 0, W, H), h = ri(0, 360); g.addColorStop(0, 'hsl(' + h + ',70%,55%)'); g.addColorStop(1, 'hsl(' + (h + ri(60, 140)) + ',70%,40%)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (var i = 0; i < 26; i++) { c.fillStyle = 'hsla(' + ri(0, 360) + ',75%,' + ri(30, 80) + '%,' + (0.35 + rnd(0.45)) + ')'; c.beginPath(); if (i % 3) c.arc(rnd(W), rnd(H), ri(8, 30), 0, 7); else c.rect(rnd(W), rnd(H), ri(14, 50), ri(14, 50)); c.fill(); }
    c.lineWidth = 2; for (var j = 0; j < 8; j++) { c.strokeStyle = 'hsla(' + ri(0, 360) + ',60%,85%,.6)'; c.beginPath(); c.moveTo(rnd(W), rnd(H)); c.bezierCurveTo(rnd(W), rnd(H), rnd(W), rnd(H), rnd(W), rnd(H)); c.stroke(); }
  }
  function fails() { try { var f = JSON.parse(localStorage.getItem(FAILS) || '{}'); return f.until > Date.now() ? f : { n: f.until ? 0 : f.n || 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } }
  function setFails(f) { try { localStorage.setItem(FAILS, JSON.stringify(f)); } catch (e) {} }
  function require(why) {
    if (busy) return busy;
    busy = new Promise(function (res) {
      var f = fails(); if (f.until > Date.now()) { alert('Masyadong maraming maling subok. Subukan ulit pagkalipas ng ' + Math.ceil((f.until - Date.now()) / 1000) + ' segundo.'); busy = null; return res(false); }
      var o = document.createElement('div'); o.id = 'kcap'; o.style.cssText = 'position:fixed;inset:0;background:#000a;z-index:10300;display:flex;align-items:center;justify-content:center;padding:10px;touch-action:none;-webkit-user-select:none;user-select:none';
      o.innerHTML = '<div style="background:#fff;color:#0f172a;border-radius:12px;padding:.9rem;width:min(340px,100%);box-shadow:0 10px 40px #0007"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem"><b>🧩 Patunayang tao ka</b><button type="button" class="btn btn-secondary btn-sm" id="kc-x">✖ Isara</button></div><div id="kc-msg" style="font-size:.82rem;color:#475569;margin-bottom:.4rem">I-slide ang piraso papunta sa butas ng larawan.</div><div id="kc-box" style="position:relative;width:' + W + 'px;height:' + H + 'px;max-width:100%;margin:0 auto;border-radius:8px;overflow:hidden"><canvas id="kc-bg" width="' + W + '" height="' + H + '" style="display:block"></canvas><canvas id="kc-pc" width="' + (S + K * 2) + '" height="' + (S + K * 2) + '" style="position:absolute;left:0;top:0"></canvas></div><div id="kc-track" style="position:relative;width:' + W + 'px;max-width:100%;height:44px;margin:.6rem auto 0;background:#e2e8f0;border-radius:22px;touch-action:none"><div id="kc-lbl" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:.8rem;color:#64748b;pointer-events:none">Hilahin pakanan ➜</div><div id="kc-h" style="position:absolute;left:0;top:0;width:44px;height:44px;border-radius:50%;background:#1e3a32;color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.2rem;cursor:grab;touch-action:none">➜</div></div></div>';
      document.body.appendChild(o);
      var bg = o.querySelector('#kc-bg'), pc = o.querySelector('#kc-pc'), h = o.querySelector('#kc-h'), track = o.querySelector('#kc-track'), msg = o.querySelector('#kc-msg'), tx, ty, base, done = false, drag = null, pos = 0;
      function fin(v) { if (done) return; done = true; o.remove(); busy = null; res(v); }
      function draw() {
        var c = bg.getContext('2d'); scene(c); tx = ri(110, W - S - K - 6); ty = ri(K + 8, H - S - 8); base = document.createElement('canvas'); base.width = W; base.height = H; base.getContext('2d').drawImage(bg, 0, 0);
        var p = pc.getContext('2d'); p.clearRect(0, 0, pc.width, pc.height); p.save(); shape(p, K, K); p.clip(); p.drawImage(base, -(tx - K), -(ty - K)); p.restore(); shape(p, K, K); p.lineWidth = 2; p.strokeStyle = 'rgba(255,255,255,.95)'; p.stroke();
        c.save(); shape(c, tx, ty); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); c.restore();
        pos = 0; place(0); pc.style.top = (ty - K) + 'px'; if (location.hash === '#captchatest' && /^(localhost|127\.0\.0\.1|)$/.test(location.hostname)) window.__kcapT = tx;
      }
      function lim() { return Math.min(track.clientWidth, W) - 44; }
      function place(x) { pos = Math.max(0, Math.min(lim(), x)); h.style.left = pos + 'px'; pc.style.left = (sxOf(pos) - K) + 'px'; }
      function sxOf(p) { return p * (W - S - K) / Math.max(1, lim()); }
      function ptr(e) { return e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX; }
      function down(e) { if (done) return; e.preventDefault(); drag = { x0: ptr(e), p0: pos, t0: Date.now(), n: 0, ys: [] }; h.style.cursor = 'grabbing'; }
      function move(e) { if (!drag) return; e.preventDefault(); drag.n++; drag.ys.push(Date.now() - drag.t0); place(drag.p0 + ptr(e) - drag.x0); }
      function up() {
        if (!drag) return; var d = drag; drag = null; h.style.cursor = 'grab'; var el = Date.now() - d.t0, px = sxOf(pos), human = el >= 350 && d.n >= 6 && new Set(d.ys.map(function (t) { return Math.floor(t / 8); })).size >= 4;
        if (Math.abs(px - tx) <= 5 && human) { var ff = { n: 0, until: 0 }; setFails(ff); msg.textContent = '✅ Tama!'; msg.style.color = '#16a34a'; window.__kcapOk = Date.now(); setTimeout(function () { fin(true); }, 250); return; }
        var f2 = fails(); f2.n = (f2.n || 0) + 1; if (f2.n >= 6) { f2.until = Date.now() + 60000; f2.n = 0; setFails(f2); alert('Masyadong maraming maling subok. Subukan ulit pagkalipas ng 1 minuto.'); fin(false); return; } setFails(f2);
        msg.textContent = '❌ Hindi tumama — subukan ulit.'; msg.style.color = '#dc2626'; o.firstChild.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 220 }); draw();
      }
      h.addEventListener('mousedown', down); h.addEventListener('touchstart', down, { passive: false });
      window.addEventListener('mousemove', move); window.addEventListener('mouseup', up); window.addEventListener('touchmove', move, { passive: false }); window.addEventListener('touchend', up);
      var oldFin = fin; fin = function (v) { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); window.removeEventListener('touchmove', move); window.removeEventListener('touchend', up); oldFin(v); };
      o.querySelector('#kc-x').onclick = function () { fin(false); }; draw();
    });
    return busy;
  }
  /* Adaptive: hindi laging may puzzle. Walang puzzle kung napatunayan na ang email na ito sa device na ito sa nakaraang 24 oras
     at wala pang sunod-sunod na pagkabigo. May puzzle kung bago/expired, o kung 3+ maling login sa loob ng 10 minuto,
     o 8+ subok sa loob ng 10 minuto. Ang register ay may puzzle simula sa ika-3 subok sa loob ng 24 oras sa device na iyon. (Bilang ng subok ay bawat device/browser.) */
  var RG = 'k_cap_reg', TR = 'k_cap_trust', AT = 'k_cap_att', DAY = 86400000, WIN = 600000;
  function jget(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function att() { var n = Date.now(); return jget(AT, []).filter(function (a) { return n - a.t < WIN; }); }
  function need(kind, email) {
    var rg = jget(RG, []).filter(function (t) { return Date.now() - t < DAY; }); if (kind === 'register') return rg.length >= 2 || att().length >= 8; var a = att(), bad = a.filter(function (x) { return !x.ok; }).length;
    if (bad >= 3 || a.length >= 8) return true; var t = jget(TR, {})[String(email || '').toLowerCase()]; return !(t && Date.now() - t < DAY);
  }
  function note(ok) { var a = att(); a.push({ t: Date.now(), ok: !!ok }); jset(AT, a.slice(-20)); }
  async function gate(kind, email) { var n = need(kind, email); if (kind === 'register') { var rg = jget(RG, []).filter(function (t) { return Date.now() - t < DAY; }); rg.push(Date.now()); jset(RG, rg.slice(-20)); } if (!n) return true; return require(kind); }
  function fail() { note(false); }
  function success(email) { var t = jget(TR, {}), n = Date.now(); Object.keys(t).forEach(function (k) { if (n - t[k] > DAY) delete t[k]; }); t[String(email || '').toLowerCase()] = n; jset(TR, t); jset(AT, []); }
  window.kcaptcha = { require: require, gate: gate, need: need, fail: fail, success: success };
})();
