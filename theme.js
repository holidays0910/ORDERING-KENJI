/* theme.js — user-controlled na kulay ng ERP (Light / Dark / Custom na may color picker). Naka-save sa browser ng user. */
(function () {
  var KEY = 'k_theme', root = document.documentElement;
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || { mode: 'light' }; } catch (e) { return { mode: 'light' }; } }
  function save(t) { try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) {} }
  function hex2rgb(h) { h = String(h || '').replace('#', ''); if (h.length === 3) h = h.replace(/(.)/g, '$1$1'); var n = parseInt(h, 16); return isNaN(n) || h.length !== 6 ? [255, 255, 255] : [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgb2hex(r) { return '#' + r.map(function (x) { return Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0'); }).join(''); }
  function mix(a, b, t) { var A = hex2rgb(a), B = hex2rgb(b); return rgb2hex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); }
  function lum(h) { var c = hex2rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  function hsv2hex(h, s, v) { var f = function (n) { var k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return rgb2hex([f(5) * 255, f(3) * 255, f(1) * 255]); }
  function hex2hsv(hx) { var c = hex2rgb(hx).map(function (x) { return x / 255; }), mx = Math.max.apply(0, c), mn = Math.min.apply(0, c), d = mx - mn, h = 0; if (d) { if (mx === c[0]) h = ((c[1] - c[2]) / d) % 6; else if (mx === c[1]) h = (c[2] - c[0]) / d + 2; else h = (c[0] - c[1]) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, mx ? d / mx : 0, mx]; }
  function palette(t) {
    var bg = t.mode === 'dark' ? '#0f172a' : t.bg || '#eaeee9', dark = lum(bg) < .3, text = dark ? '#e5e7eb' : '#0f172a', card = dark ? mix(bg, '#ffffff', .07) : (lum(bg) > .9 ? '#ffffff' : mix(bg, '#ffffff', .55)), accent = t.accent || (dark ? '#d9a42b' : '#1e3a32');
    return { bg: bg, dark: dark, text: text, mut: mix(text, bg, .38), card: card, card2: mix(card, text, .07), bd: mix(bg, text, dark ? .22 : .14), accent: accent, accentH: mix(accent, '#000000', .18) };
  }
  var PALE = ['eff6ff', 'fef3c7', 'fef9c3', 'dcfce7', 'fee2e2', 'ffedd5', 'ede9fe', 'dbeafe', 'f0fdf4', 'fffbeb', 'fef2f2', 'e0f2fe', 'fce7f3', 'fde68a', 'bbf7d0', 'fecaca', 'bfdbfe', 'ecfdf5', 'f5f3ff', 'fdf2f8'];
  var WHITE = ['#fff', '#ffffff', 'white', '#f8fafc', '#f9fafb', '#fafafa'], GREY = ['#f1f5f9', '#f3f4f6', '#e2e8f0', '#f5f5f5', '#eee', '#e5e7eb', '#e9ecef'];
  function sel(list, pre) { var o = []; list.forEach(function (c) { o.push('html.k-th ' + (pre || '') + '[style*="background:' + c + '"]', 'html.k-th ' + (pre || '') + '[style*="background: ' + c + '"]'); }); return o.join(','); }
  function css(P) {
    return 'html.k-th{color-scheme:' + (P.dark ? 'dark' : 'light') + ';--bg-color:' + P.bg + ';--card-bg:' + P.card + ';--sidebar-bg:' + P.card + ';--text-main:' + P.text + ';--text-muted:' + P.mut + ';--border-color:' + P.bd + ';--primary:' + P.accent + ';--primary-hover:' + P.accentH + ';--secondary-hover:' + P.text + '}' +
      'html.k-th body{background:' + P.bg + '!important;color:' + P.text + '!important}' +
      'html.k-th .modal-content,html.k-th .card,html.k-th .sidebar,html.k-th .container,html.k-th #px-modal>div,html.k-th [id^="px-d"]>div,html.k-th [id^="px-"]>div[style*="border-radius"]{background:' + P.card + '!important;color:' + P.text + '!important}' +
      'html.k-th input,html.k-th select,html.k-th textarea{background:' + P.card + '!important;color:' + P.text + '!important;border-color:' + P.bd + '!important}' +
      'html.k-th .btn-secondary{background:' + P.card2 + '!important;color:' + P.text + '!important;border-color:' + P.bd + '!important}' +
      'html.k-th table,html.k-th td,html.k-th th{border-color:' + P.bd + '!important}html.k-th th{background:' + P.card2 + '!important;color:' + P.text + '!important}html.k-th td{color:' + P.text + '}' +
      'html.k-th hr{border-color:' + P.bd + '!important}html.k-th small{color:' + P.mut + '}' +
      sel(WHITE) + '{background:' + P.card + '!important;color:' + P.text + '!important}' +
      sel(GREY) + '{background:' + P.card2 + '!important;color:' + P.text + '!important}' +
      sel(PALE.map(function (x) { return '#' + x; })) + '{color:#0f172a!important}' +
      'html.k-th [style*="border:1px solid #e2e8f0"],html.k-th [style*="border: 1px solid #e2e8f0"]{border-color:' + P.bd + '!important}' +
      'html.k-th [style*="color:#64748b"],html.k-th [style*="color: #64748b"]{color:' + P.mut + '!important}' +
      'html.k-th [style*="color:#0f172a"],html.k-th [style*="color:#334155"],html.k-th [style*="color:#1e293b"]{color:' + P.text + '!important}' +
      'html.k-th img,html.k-th canvas,html.k-th video,html.k-th svg{filter:none}';
  }
  function apply(t) {
    t = t || load(); var st = document.getElementById('k-theme-css');
    if (t.mode === 'light') { root.classList.remove('k-th'); if (st) st.remove(); return; }
    if (!st) { st = document.createElement('style'); st.id = 'k-theme-css'; (document.head || root).appendChild(st); }
    root.classList.add('k-th'); st.textContent = css(palette(t));
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', palette(t).bg);
  }
  apply();
  /* ---------- UI ---------- */
  var T = null, H = [0, 0, 1], which = 'bg';
  function draw() {
    var sv = document.getElementById('kt-sv'), hu = document.getElementById('kt-hue'); if (!sv) return;
    var c = sv.getContext('2d'), w = sv.width, h = sv.height, g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, hsv2hex(H[0], 1, 1)); c.fillStyle = g; c.fillRect(0, 0, w, h); g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.beginPath(); c.arc(H[1] * w, (1 - H[2]) * h, 8, 0, 7); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 1; c.strokeStyle = '#000'; c.stroke();
    var c2 = hu.getContext('2d'), g2 = c2.createLinearGradient(0, 0, hu.width, 0); for (var i = 0; i <= 6; i++) g2.addColorStop(i / 6, hsv2hex(i * 60, 1, 1)); c2.fillStyle = g2; c2.fillRect(0, 0, hu.width, hu.height); c2.fillStyle = '#fff'; c2.strokeStyle = '#000'; var x = H[0] / 360 * hu.width; c2.fillRect(x - 3, 0, 6, hu.height); c2.strokeRect(x - 3, 0, 6, hu.height);
  }
  function setColor(hx) { T[which] = hx; T.mode = 'custom'; save(T); apply(T); var i = document.getElementById('kt-hex'); if (i && document.activeElement !== i) i.value = hx; var s = document.getElementById('kt-sw-' + which); if (s) s.style.background = hx; }
  function drag(el, fn) { var on = false; function go(e) { var r = el.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; fn(Math.max(0, Math.min(1, (p.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (p.clientY - r.top) / r.height))); e.preventDefault(); } el.addEventListener('pointerdown', function (e) { on = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} go(e); }); el.addEventListener('pointermove', function (e) { if (on) go(e); }); el.addEventListener('pointerup', function () { on = false; }); el.addEventListener('pointercancel', function () { on = false; }); }
  function body() {
    var P = palette(T), cur = T[which] || (which === 'bg' ? P.bg : P.accent);
    return '<div style="display:flex;gap:.4rem;margin-bottom:.6rem;">' + [['light', '☀️ Light'], ['dark', '🌙 Dark'], ['custom', '🎨 Custom']].map(function (m) { return '<button class="btn ' + (T.mode === m[0] ? 'btn-primary' : 'btn-secondary') + '" style="flex:1;" onclick="kThemeMode(\'' + m[0] + '\')">' + m[1] + '</button>'; }).join('') + '</div>' +
      (T.mode === 'custom' ? '<div style="display:flex;gap:.4rem;margin-bottom:.4rem;"><button class="btn ' + (which === 'bg' ? 'btn-primary' : 'btn-secondary') + ' btn-sm" style="flex:1;" onclick="kThemeWhich(\'bg\')"><span id="kt-sw-bg" style="display:inline-block;width:1rem;height:1rem;border-radius:50%;border:1px solid #888;background:' + (T.bg || P.bg) + ';"></span> Background</button><button class="btn ' + (which === 'accent' ? 'btn-primary' : 'btn-secondary') + ' btn-sm" style="flex:1;" onclick="kThemeWhich(\'accent\')"><span id="kt-sw-accent" style="display:inline-block;width:1rem;height:1rem;border-radius:50%;border:1px solid #888;background:' + (T.accent || P.accent) + ';"></span> Accent (buttons)</button></div>' +
        '<canvas id="kt-sv" width="300" height="170" style="width:100%;height:170px;border-radius:.5rem;touch-action:none;display:block;"></canvas><canvas id="kt-hue" width="300" height="22" style="width:100%;height:22px;border-radius:.4rem;margin-top:.5rem;touch-action:none;display:block;"></canvas>' +
        '<div style="display:flex;gap:.4rem;margin-top:.5rem;align-items:center;"><input id="kt-hex" value="' + cur + '" maxlength="7" style="flex:1;" oninput="kThemeHex(this.value)"><button class="btn btn-secondary btn-sm" onclick="kThemeMode(\'light\')">↺ Reset</button></div>' +
        '<div style="display:flex;gap:.3rem;flex-wrap:wrap;margin-top:.5rem;">' + (which === 'bg' ? ['#eaeee9', '#f8fafc', '#fef3c7', '#e0f2fe', '#dcfce7', '#1e293b', '#0f172a', '#111827', '#1c1917', '#000000'] : ['#1e3a32', '#2563eb', '#16a34a', '#dc2626', '#7c3aed', '#ea580c', '#0891b2', '#db2777']).map(function (c) { return '<button onclick="kThemeHex(\'' + c + '\',1)" style="width:2rem;height:2rem;border-radius:50%;border:2px solid #888;background:' + c + ';"></button>'; }).join('') + '</div>' : '<p style="margin:.4rem 0;color:var(--text-muted);font-size:.85rem;">' + (T.mode === 'dark' ? 'Madilim na tema na magaan sa mata.' : 'Karaniwang maliwanag na tema.') + ' Piliin ang 🎨 Custom para ikaw ang pumili ng kulay.</p>') +
      '<p style="margin-top:.6rem;font-size:.78rem;color:var(--text-muted);">Naka-save ito sa browser/device na ito.</p>';
  }
  function render() { var b = document.getElementById('kt-body'); if (!b) return; b.innerHTML = body(); if (T.mode === 'custom') { var sv = document.getElementById('kt-sv'), hu = document.getElementById('kt-hue'); H = hex2hsv(T[which] || (which === 'bg' ? palette(T).bg : palette(T).accent)); draw(); drag(sv, function (x, y) { H[1] = x; H[2] = 1 - y; setColor(hsv2hex(H[0], H[1], H[2])); draw(); }); drag(hu, function (x) { H[0] = x * 360; setColor(hsv2hex(H[0], H[1], H[2])); draw(); }); } }
  window.kThemeMode = function (m) { T.mode = m; if (m === 'light') { T = { mode: 'light' }; which = 'bg'; } else if (m === 'custom') { T.bg = T.bg || '#eaeee9'; } save(T); apply(T); render(); };
  window.kThemeWhich = function (w) { which = w; render(); };
  window.kThemeHex = function (v, fix) { v = String(v).trim(); if (v[0] !== '#') v = '#' + v; if (/^#[0-9a-fA-F]{6}$/.test(v)) { setColor(v.toLowerCase()); H = hex2hsv(v); draw(); if (fix) render(); } };
  window.kThemeOpen = function () {
    T = load(); which = 'bg'; var o = document.getElementById('kt-ov'); if (o) o.remove(); o = document.createElement('div'); o.id = 'kt-ov';
    o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:1rem;';
    o.innerHTML = '<div class="modal-content" style="background:#fff;color:#0f172a;border-radius:1rem;padding:1.2rem;width:100%;max-width:420px;max-height:92vh;overflow:auto;"><h3 style="margin-top:0;">🎨 Kulay ng ERP</h3><div id="kt-body"></div><button class="btn btn-secondary" style="width:100%;margin-top:.8rem;" onclick="document.getElementById(\'kt-ov\').remove()">Isara</button></div>';
    document.body.appendChild(o); render();
  };
  window.kThemeApply = apply;
  /* maliit na 🎨 button sa mga page na hindi POS (ang POS ay may button sa Setup) */
  function fab() {
    if (/branch|commissary|order|table/.test(location.pathname) || document.getElementById('kt-fab')) return;
    var b = document.createElement('button'); b.id = 'kt-fab'; b.textContent = '🎨'; b.title = 'Kulay ng ERP'; b.setAttribute('aria-label', 'Kulay ng ERP');
    b.style.cssText = 'position:fixed;right:.6rem;bottom:.6rem;z-index:9990;width:2.4rem;height:2.4rem;border-radius:50%;border:1px solid #94a3b8;background:rgba(255,255,255,.85);cursor:pointer;opacity:.7;font-size:1.1rem;'; b.onclick = window.kThemeOpen; document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fab); else fab();
})();
