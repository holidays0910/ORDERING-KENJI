/* footer.js — Footer ng KusinaERP: copyright, developer credit, bersyon, at contact links ng developer.
   PAANO MAGLAGAY NG CONTACT: punan ang `u` (link) ng bawat isa sa SOCIALS sa ibaba. Walang link = hindi lalabas.
     Instagram: https://instagram.com/USERNAME        Facebook: https://facebook.com/USERNAME o https://m.me/USERNAME
     X: https://x.com/USERNAME                         Telegram: https://t.me/USERNAME
     Viber: viber://chat?number=639XXXXXXXXX (walang +)   YouTube: https://youtube.com/@CHANNEL
   LOGO: ilagay ang icon file ng bawat isa sa folder `icons/` na may pangalang kapareho ng `k` (hal. icons/instagram.svg
   o .png). Kapag walang file, pangalan na lang ng platform ang lalabas bilang button. */
(function () {
  var DEV = 'Renz Aldrin Gomez', START = 2026;
  var SOCIALS = window.KUSINA_SOCIALS || [
    { k: 'instagram', n: 'Instagram', u: '' },
    { k: 'facebook', n: 'Facebook', u: '' },
    { k: 'x', n: 'X', u: '' },
    { k: 'telegram', n: 'Telegram', u: '' },
    { k: 'viber', n: 'Viber', u: '' },
    { k: 'youtube', n: 'YouTube', u: '' }
  ];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safe(u) { return /^(https?:\/\/|viber:\/\/|tel:|mailto:)/i.test(u) ? u : ''; }
  function build() {
    var y = new Date().getFullYear(), yr = y > START ? START + '–' + y : String(START), v = window.KUSINA_VERSION ? ' · v' + esc(window.KUSINA_VERSION) : '';
    var f = document.querySelector('footer.app-footer') || document.getElementById('kfooter');
    if (!f) { f = document.createElement('footer'); f.id = 'kfooter'; f.className = 'app-footer'; document.body.appendChild(f); }
    f.innerHTML = '<div><b>© ' + yr + ' KusinaERP</b> · Developed by <b>' + esc(DEV) + '</b>' + v + '</div><div id="kf-soc" style="display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap;margin-top:.5rem"></div>';
    var box = f.querySelector('#kf-soc'), any = false;
    SOCIALS.forEach(function (s) {
      var u = safe(String(s.u || '').trim()); if (!u) return; any = true;
      var a = document.createElement('a'); a.href = u; a.title = s.n; a.setAttribute('aria-label', s.n + ' — kontakin si ' + DEV);
      if (!/^(viber|tel|mailto):/i.test(u)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      a.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 .6rem;border:1px solid #cbd5e1;border-radius:.6rem;background:#f8fafc;color:#1e293b;text-decoration:none;font-size:.8rem;touch-action:manipulation';
      var img = new Image(); img.alt = s.n; img.style.cssText = 'width:24px;height:24px;object-fit:contain';
      var tryExt = ['svg', 'png'], i = 0;
      img.onerror = function () { if (++i < tryExt.length) img.src = 'icons/' + s.k + '.' + tryExt[i]; else { img.remove(); a.textContent = s.n; } };
      img.src = 'icons/' + s.k + '.' + tryExt[0]; a.appendChild(img); box.appendChild(a);
    });
    if (!any) box.remove();
    else { var lbl = document.createElement('div'); lbl.style.cssText = 'font-size:.72rem;margin-top:.35rem;color:#64748b'; lbl.textContent = 'Makipag-ugnayan sa developer'; box.parentNode.insertBefore(lbl, box); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
