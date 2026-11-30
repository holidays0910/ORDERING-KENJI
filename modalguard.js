/* modalguard.js — pare-parehong asal ng lahat ng pop-up (modal) sa KusinaERP, para sa touchscreen:
   1) laging may "Isara" na button (idinadagdag kung wala);
   2) i-tap ang madilim/blurred na labas ng modal, o pindutin ang BACK (Android/browser) → magsasara;
   3) kung may binago ang user sa loob ng modal (nag-type, pumili, nag-upload), magtatanong muna:
      "May binago ka na hindi pa na-save. I-discard?" bago isara;
   4) walang double-tap zoom sa mga pindutan at input.
   Hindi ginagalaw ang mga alert/confirm/PIN dialog (may sarili silang mga button).
   Idagdag sa bawat page:  <script src="modalguard.js" defer></script>  */
(function () {
  if (window.__modalGuard) return; window.__modalGuard = true;
  var SEL = '.modal-overlay,.km-ov,#px-modal,[id^="px-"]';
  var SKIP = /^px-d[a-z]?$|^px-dlg|^px-brchip/;            // dialogs (alert/confirm/prompt/PIN) — may sariling button
  var CANCEL = /^(✕|✖|×|x|isara|close|kanselahin|cancel|back|bumalik|hindi|ipagpatuloy|tapos na)$/i;
  var st = new Map();                                       // overlay -> {dirty, pushed}
  var stack = [];                                           // bukas na modal, ayon sa pagkakabukas

  try {
    var css = document.createElement('style');
    css.textContent = 'html,body,button,a,input,select,textarea,label,[onclick]{touch-action:manipulation}' +
      '.km-ov,#px-modal{-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}' +
      '.mg-bar{text-align:right;margin-top:.7rem;position:sticky;bottom:0;padding:.3rem 0;background:inherit}' +
      '.mg-bar button{min-height:44px;padding:.5rem 1.2rem;font-size:1rem;border-radius:.5rem;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;cursor:pointer}' +
      '#mg-cf{position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:1rem}' +
      '#mg-cf div.mg-b{background:#fff;color:#0f172a;border-radius:.8rem;padding:1.1rem;max-width:380px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.4);font-family:inherit}' +
      '#mg-cf button{min-height:46px;font-size:1rem;border-radius:.5rem;border:1px solid #cbd5e1;padding:.5rem .8rem;cursor:pointer;flex:1}';
    (document.head || document.documentElement).appendChild(css);
  } catch (e) {}

  function visible(el) {
    if (!el || !el.isConnected) return false;
    var cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  }
  function isOv(el) {
    if (!el || el.nodeType !== 1 || el.id === 'mg-cf') return false;
    if (el.id && SKIP.test(el.id)) return false;
    if (el.matches('.km-mod')) return false;
    var cs = getComputedStyle(el); if (cs.position !== 'fixed') return false; return el.offsetWidth >= innerWidth * 0.9 && el.offsetHeight >= innerHeight * 0.85;
  }
  function btns(el) { return Array.prototype.slice.call(el.querySelectorAll('button,a.btn,[role=button]')); }
  function findCancel(el) {
    var b = btns(el).filter(function (x) { return !x.closest('.mg-bar'); });
    for (var i = 0; i < b.length; i++) { var t = (b[i].textContent || '').trim().replace(/\s+/g, ' '); if (CANCEL.test(t) || /^(✕|✖|×)/.test(t)) return b[i]; }
    for (i = 0; i < b.length; i++) { var oc = b[i].getAttribute('onclick') || ''; if (/\bclose|\.remove\(\)|display\s*=\s*'none'|hide/i.test(oc) && !/save|ok\b/i.test(oc)) return b[i]; }
    return null;
  }
  function forceClose(el) {
    try {
      if (el.id === 'px-modal' && typeof window.pxClose === 'function') window.pxClose();
      else if (el.id && /^px-/.test(el.id) && typeof window.pxOvHide === 'function') window.pxOvHide(el.id);
      else { var c = findCancel(el); if (c) c.click(); }
    } catch (e) {}
    setTimeout(function () { try { if (visible(el)) { if (el.classList.contains('modal-overlay') || el.classList.contains('km-ov') || el.id === 'mg-x') el.remove(); else el.style.display = 'none'; } } catch (e) {} }, 60);
  }
  function confirmDiscard(cb) {
    if (document.getElementById('mg-cf')) return;
    var o = document.createElement('div'); o.id = 'mg-cf';
    o.innerHTML = '<div class="mg-b"><b style="font-size:1.05rem">⚠️ May binago ka na hindi pa na-save</b><div style="margin:.5rem 0 .9rem;font-size:.95rem">Gusto mo bang i-discard ang mga pagbabago at isara ito?</div><div style="display:flex;gap:.5rem"><button type="button" id="mg-keep" style="background:#2563eb;color:#fff;border-color:#2563eb">Ituloy ang pag-edit</button><button type="button" id="mg-drop" style="background:#fee2e2;color:#b91c1c;border-color:#fecaca">I-discard</button></div></div>';
    document.body.appendChild(o);
    o.querySelector('#mg-keep').onclick = function () { o.remove(); cb(false); };
    o.querySelector('#mg-drop').onclick = function () { o.remove(); cb(true); };
    o.addEventListener('click', function (e) { if (e.target === o) { o.remove(); cb(false); } });
  }
  function attempt(el, fromPop) {
    var s = st.get(el); if (!s) return;
    if (el.dataset && el.dataset.mgBusy) { try { var tt = document.createElement('div'); tt.textContent = '⏳ Sandali lang — ginagawa pa ito…'; tt.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#0f172a;color:#fff;padding:.5rem .9rem;border-radius:.6rem;z-index:2147483001;font-size:14px'; document.body.appendChild(tt); setTimeout(function () { tt.remove(); }, 1800); } catch (e) {} return; }
    var go = function () { forceClose(el); };
    if (s.dirty) confirmDiscard(function (yes) { if (yes) { s.dirty = false; go(); } });
    else go();
  }
  function opened(el) {
    var s = { dirty: false, down: false }; st.set(el, s); stack.push(el);
    el.addEventListener('input', mark, true); el.addEventListener('change', mark, true);
    el.addEventListener('mousedown', function (e) { s.down = e.target === el; }, true);
    el.addEventListener('touchstart', function (e) { s.down = e.target === el; }, { capture: true, passive: true });
    el.addEventListener('click', function (e) { if (e.target === el && s.down) { s.down = false; attempt(el, false); } }, false);
    function mark(e) {
      var t = e.target; if (!t || !t.matches) return;
      if (t.type === 'search' || /hanapin|search|🔎|filter/i.test((t.placeholder || '') + ' ' + (t.id || '') + ' ' + (t.className || ''))) return;
      if (t.matches('input,select,textarea')) s.dirty = true;
    }
  }
  function closed(el) {
    st.delete(el); var i = stack.indexOf(el); if (i >= 0) stack.splice(i, 1);
  }
  function addBar(el) {
    if (el.querySelector('.mg-bar')) return;
    var b = btns(el); for (var i = 0; i < b.length; i++) { var t = (b[i].textContent || '').trim().replace(/\s+/g, ' '); if (CANCEL.test(t) || /^(✕|✖|×)/.test(t)) return; }
    var box = el.firstElementChild || el; if (box.tagName === 'BUTTON') return;
    var bar = document.createElement('div'); bar.className = 'mg-bar'; bar.innerHTML = '<button type="button">Isara</button>';
    bar.firstChild.addEventListener('click', function () { attempt(el, false); });
    box.appendChild(bar);
  }
  function tick() {
    var found = new Set();
    document.querySelectorAll(SEL).forEach(function (el) { if (isOv(el) && visible(el)) found.add(el); });
    found.forEach(function (el) { if (!st.has(el)) opened(el); addBar(el); });
    Array.from(st.keys()).forEach(function (el) { if (!found.has(el)) closed(el); });
  }
  /* BACK (Android/browser): HINDI gumagamit ng sariling history entry (nagkakagulo ito sa "Gusto mo bang mag-logout?" ng app).
     Sa halip, sumasabit sa kmBackTop() na tinatawag muna ng app sa bawat Back: kung may bukas na modal, ito ang isasara at hindi na lalabas ang logout prompt. */
  function hook() {
    var f = window.kmBackTop;
    if (f && f.__mg) return;
    var prev = typeof f === 'function' ? f : null;
    var g = function () {
      if (document.getElementById('mg-cf')) return true;
      var top = stack[stack.length - 1];
      if (top && visible(top)) { attempt(top, true); return true; }
      return prev ? prev.apply(this, arguments) : false;
    };
    g.__mg = true; window.kmBackTop = g;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var top = stack[stack.length - 1]; if (top && !document.getElementById('mg-cf')) attempt(top, false); } });
  setInterval(function () { tick(); hook(); }, 300); hook();
  window.__mgTick = tick;
})();
