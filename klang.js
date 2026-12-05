/* klang.js — Wika ng ERP: Tagalog (default) o English, bawat account/device.
   Paraan: sinasalin ng diksyunaryo (phrase muna, tapos salita) ang nakikitang text sa page.
   Hindi ginagalaw ang data (pangalan ng menu, customer, atbp.). Dagdagan ang PH/WD sa ibaba para sa mas magandang salin. */
(function () {
  var PH = [
    ['para sa bawat', 'for each'], ['para sa mga', 'for'], ['para sa', 'for'], ['sa bawat', 'in each'], ['ng bawat', 'of each'], ['sa mga', 'in'], ['ng mga', 'of'],
    ['Wala pang nakasave', 'Nothing saved yet'], ['Walang nahanap.', 'Nothing found.'], ['Walang tugma.', 'No match.'], ['Walang naghihintay.', 'Nothing waiting.'],
    ['Hindi na-save:', 'Not saved:'], ['Hindi naipadala:', 'Not sent:'], ['Hindi nagawa:', 'Failed:'], ['Hindi ma-load:', 'Cannot load:'], ['Hindi mabasa ang video.', 'Cannot read the video.'],
    ['Hindi mabasa ang larawan', 'Cannot read the photo'], ['Hindi mabasa ang file.', 'Cannot read the file.'], ['Walang koneksyon sa database.', 'No connection to the database.'],
    ['Wala pang invoice.', 'No invoices yet.'], ['Wala pang request.', 'No requests yet.'], ['Wala pang member.', 'No members yet.'], ['Wala pang order.', 'No orders yet.'],
    ['Wala pang benta.', 'No sales yet.'], ['Wala pang history.', 'No history yet.'], ['Wala pang naka-attach.', 'Nothing attached yet.'], ['Walang voucher.', 'No vouchers.'],
    ['Walang item.', 'No items.'], ['Walang sangkap.', 'No ingredients.'], ['Walang request.', 'No requests.'], ['Walang transactions.', 'No transactions.'], ['Walang record.', 'No records.'],
    ['Walang schedule', 'No schedule'], ['Walang VAT', 'No VAT'], ['Walang Pangalan', 'No Name'], ['Wala pa.', 'None yet.'], ['Wala pa', 'None yet'], ['Wala.', 'None.'], ['— wala —', '— none —'],
    ['Wala ang user.', 'User not found.'], ['Maling key.', 'Wrong key.'], ['Super Admin lang.', 'Super Admin only.'], ['Admin at Super Admin lang.', 'Admin and Super Admin only.'], ['Admin Lang', 'Admin Only'], ['👁️ View lang', '👁️ View only'],
    ['Salamat po!', 'Thank you!'], ['Pumili ng Company.', 'Select a company.'], ['Lahat ng company', 'All companies'], ['Lahat ng Station', 'All Stations'], ['Lahat ng Branch', 'All Branches'],
    ['Lahat ng kategorya', 'All categories'], ['Lahat ng customer', 'All customers'], ['Kinukuha ang payroll records...', 'Loading payroll records...'], ['Kinukuha ang logs...', 'Loading logs...'],
    ['Kinukuha ang records...', 'Loading records...'], ['Ilagay ang pangalan.', 'Enter the name.'], ['Lagyan ng pangalan.', 'Enter a name.'], ['Lagyan ng pamagat.', 'Enter a title.'], ['Ilagay ang halaga.', 'Enter the amount.'],
    ['Mangyaring ilagay ang iyong pangalan.', 'Please enter your name.'], ['Pumili ng employee.', 'Select an employee.'], ['Pumili ng branch at dalawang petsa.', 'Select a branch and two dates.'],
    ['Hindi nahanap ang PO.', 'PO not found.'], ['Hindi nahanap ang order.', 'Order not found.'], ['Error sa pag-save:', 'Error saving:'], ['Error sa import:', 'Import error:'],
    ['Kailangan bago ang', 'Needed by'], ['Dagdag/bawas', 'Add/less'], ['Utang pa mula sa benta ng buwan', 'Still owed from the month\'s sales'], ['Total Benta', 'Total Sales'], ['Huling Bayad', 'Last Payment'],
    ['Basic na kinita', 'Basic earned'], ['Kanselahin ang request', 'Cancel request'], ['Gumawa ng Request', 'Create Request'], ['Mag-file ng Leave', 'File a Leave'], ['Kulay ng ERP', 'ERP Colors'],
    ['I-save ang Setup', 'Save Setup'], ['I-save at i-post', 'Save and post'], ['I-save at subukan', 'Save and test'], ['I-save ang format', 'Save format'], ['I-import ang LST Excel', 'Import LST Excel'],
    ['Ibalik sa default', 'Reset to default'], ['Palitan ang secret', 'Change secret'], ['Buksan ang mapa', 'Open map'], ['Kopyahin ang link', 'Copy link'], ['Sundin ang role', 'Follow role'],
    ['I-click para itago ang menu', 'Click to hide the menu'], ['Mag-order ulit', 'Order again'], ['Ayusin ang board', 'Edit board'], ['Piliin lahat ng resulta', 'Select all results'],
    ['Actual na nagagawa', 'Actual output'], ['Hati sa presyo', 'Split by price'], ['Tubig / iba pa', 'Water / others'], ['Awtomatikong galing sa ERP', 'Automatically from the ERP'],
    ['Kada cut-off (15th & katapusan)', 'Every cut-off (15th & end of month)'], ['Kada buwan (katapusan)', 'Every month (end of month)'], ['Hanggang kailan', 'Until when'], ['Mula sa', 'From'],
    ['Walang produktong tumugma sa', 'No product matched'], ['Walang pending na Spoilage Request.', 'No pending Spoilage Request.'], ['Dahilan ng pag-reject:', 'Reason for rejection:'],
    ['Ano ang tanong o problema mo?', 'What is your question or problem?'], ['Naka-assign kay', 'Assigned to'], ['Sobra ang halaga. Balance lang ay', 'Amount is too much. Balance is only'],
    ['Mga Aksyon', 'Actions'], ['Mga Menu', 'Menus'], ['Mga komento', 'Comments'], ['Mag-komento', 'Comment'], ['Kunin ko', 'Take it'], ['Burahin ang ticket', 'Delete ticket'],
    ['Bagong Ticket', 'New Ticket'], ['Ipadala ang ticket', 'Send ticket'], ['Pamagat', 'Title'], ['Detalye', 'Details'], ['Uri', 'Type'], ['Kuhanan', 'Take photo'], ['Pumili', 'Choose'],
    ['Mag-record (30s)', 'Record (30s)'], ['Simulan', 'Start'], ['Itigil at gamitin', 'Stop and use'], ['Larawan / Video', 'Photos / Video'], ['Isara', 'Close'], ['Kanselahin', 'Cancel'],
    ['Ipadala sa kusina', 'Send to kitchen'], ['Para kanino', 'For whom'], ['Sino ang kumain ng alin?', 'Who ate what?'], ['hindi sakop ng discount', 'not covered by the discount'],
    ['Naka-check = sakop ng discount.', 'Checked = covered by the discount.'], ['I-uncheck ang hindi kinain ng may ID.', 'Uncheck what the ID holder did not eat.'],
    ['Bukas ang shift', 'Shift is open'], ['Regular na benta', 'Regular sale'], ['Mga button sa bawat item', 'Buttons on each item'], ['tagubilin sa kusina', 'kitchen instruction'],
    ['Pumili ng item sa kaliwa.', 'Choose an item on the left.'], ['Gamitin ang', 'Use'], ['para sa espesyal na tagubilin', 'for special instructions'],
    ['Benta, imbentaryo, payroll at operasyon ng bawat branch.', 'Sales, inventory, payroll and operations of every branch.'], ['Hindi nakikita ang laman?', 'Cannot see the content?']
  ];
  var WD = {
    ang: 'the', ng: 'of', sa: 'in', mga: '', na: '', po: '', pa: '', ba: '', ay: 'is', at: 'and', para: 'for', kay: 'to', kung: 'if', ito: 'this', nito: 'this', lang: 'only', rin: 'also', din: 'also', dito: 'here', doon: 'there',
    niya: 'his/her', kahit: 'even', pero: 'but', habang: 'while', kasi: 'because', dapat: 'should', puwede: 'can', puwedeng: 'can', hindi: 'not', walang: 'no', wala: 'none', may: 'with', mayroon: 'has', mo: 'your', ko: 'my', ka: 'you',
    isara: 'Close', kanselahin: 'Cancel', burahin: 'Delete', ipadala: 'Send', hanapin: 'Search', hanggang: 'until', mula: 'from', lahat: 'all', bago: 'new', bagong: 'new', bayad: 'payment', benta: 'sales', bilang: 'count',
    dagdag: 'add', bawas: 'less', kabuuan: 'total', kabuuang: 'total', kategorya: 'category', pangalan: 'name', ilagay: 'enter', piliin: 'select', pumili: 'select', muna: 'first', kailangan: 'required', kailangang: 'must',
    kapag: 'when', petsa: 'date', presyo: 'price', produkto: 'product', produktong: 'product', sangkap: 'ingredient', larawan: 'photo', empleyado: 'employee', sino: 'who', ano: 'what', saan: 'where', kailan: 'when',
    bakit: 'why', paano: 'how', gamitin: 'use', gamit: 'using', pindutin: 'press', buksan: 'open', ulit: 'again', susunod: 'next', huling: 'last', ibalik: 'restore', palitan: 'change', alisin: 'remove', kopyahin: 'copy',
    tingnan: 'view', ayusin: 'edit', gumawa: 'create', magdagdag: 'add', idagdag: 'add', magpatuloy: 'continue', ituloy: 'continue', subukan: 'try', tapos: 'done', naipadala: 'sent', nahanap: 'found', nakikita: 'visible',
    makikita: 'can be seen', lalabas: 'will appear', awtomatikong: 'automatic', kinukuha: 'loading', mabasa: 'read', masyadong: 'too', malaki: 'large', kulang: 'insufficient', sobra: 'excess', mali: 'wrong', maling: 'wrong',
    tamang: 'correct', matagumpay: 'successful', aksyon: 'actions', listahan: 'list', hal: 'e.g.', kada: 'per', bawat: 'each', buwan: 'month', linggo: 'week', araw: 'day', oras: 'time', minuto: 'minute', ngayon: 'today',
    bukas: 'open', sarado: 'closed', utang: 'debt', puhunan: 'capital', gastos: 'expense', halaga: 'amount', kita: 'income', kinita: 'earned', kaltas: 'deduction', pagkakaiba: 'difference', paggamit: 'usage',
    pagbabago: 'changes', pagkatapos: 'after', dahilan: 'reason', mensahe: 'message', tanong: 'question', sagot: 'answer', sariling: 'own', ibang: 'other', iba: 'other', isang: 'one', ilang: 'some', buong: 'whole',
    kasama: 'included', kasali: 'included', sangay: 'branch', kusina: 'kitchen', mesa: 'table', resibo: 'receipt', tao: 'person', numero: 'number', unang: 'first', iyong: 'your', iyon: 'that', agad: 'immediately',
    napiling: 'selected', binago: 'changed', ginawa: 'created', nagawa: 'done', pangalawa: 'second', ikatlo: 'third', laman: 'content', lumang: 'old', blangko: 'blank', dami: 'quantity', gumagana: 'working',
    nasa: 'in', mula: 'from', sa: 'in', hanapin: 'search', gabay: 'guide', paliwanag: 'explanation', pasok: 'in', labas: 'out', balik: 'return', kunin: 'get', kinuha: 'taken', hawak: 'held', hinihintay: 'waiting',
    naghihintay: 'waiting', naka: '', nakapangalan: 'named', salamat: 'thanks', paalala: 'reminder', babala: 'warning', tagumpay: 'success', matagal: 'long', mabilis: 'fast', bilis: 'speed', sahod: 'salary',
    kaltasan: 'deductions', bayaran: 'pay', utangan: 'credit', pagbabayad: 'payment', paghahanap: 'search', pagkain: 'food', inumin: 'drinks', gulay: 'vegetables', karne: 'meat', isda: 'fish', bigas: 'rice'
  };
  var KEY = 'k_lang', L = 'tl', busy = false, q = false, WRE = null, PRE = null;
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  PH.sort(function (a, b) { return b[0].length - a[0].length; });
  var PMAP = {}; PH.forEach(function (p) { PMAP[p[0].toLowerCase()] = p[1]; });
  function build() {
    PRE = new RegExp(PH.map(function (p) { return esc(p[0]); }).join('|'), 'gi');
    var ks = Object.keys(WD).sort(function (a, b) { return b.length - a.length; });
    WRE = new RegExp('(^|[^A-Za-zñÑ0-9_-])(' + ks.map(esc).join('|') + ')(?![A-Za-zñÑ0-9_])', 'gi');
  }
  function cap(src, out) { return out && src.charAt(0) !== src.charAt(0).toLowerCase() ? out.charAt(0).toUpperCase() + out.slice(1) : out; }
  function tr(s) {
    if (!s || !/[A-Za-z]/.test(s)) return s; var o = s;
    o = o.replace(PRE, function (m) { var e = PMAP[m.toLowerCase()]; return e == null ? m : e; });
    o = o.replace(/\bI-(save|print|edit|click|check|uncheck|import|export|apply|publish|post|upload|reject|approve|sync|clear|copy|add|test|reset|refresh|download)\b/gi, function (m, v) { return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase(); });
    o = o.replace(/\bNa-(save|import|print|post|approve|reject|upload|add)\b/gi, function (m, v) { return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase() + 'd'; });
    o = o.replace(/\bMag-([a-z]+)\b/gi, function (m, v) { return v.charAt(0).toUpperCase() + v.slice(1); });
    o = o.replace(WRE, function (m, pre, w) { var e = WD[w.toLowerCase()]; return pre + (e === '' ? '' : cap(w, e)); });
    return o.replace(/ {2,}/g, ' ').replace(/ ([,.:;!?])/g, '$1');
  }
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1, NOSCRIPT: 1 }, ATTR = ['placeholder', 'title', 'aria-label', 'alt'];
  function skipEl(n) { for (; n && n.nodeType === 1; n = n.parentNode) { if (SKIP[n.tagName] || n.hasAttribute('translate') && n.getAttribute('translate') === 'no' || n.hasAttribute('data-nolang')) return true; } return false; }
  function doText(n) {
    if (!n.parentNode || skipEl(n.parentNode)) return; var cur = n.nodeValue;
    if (L === 'en') { if (n.__tlo !== undefined && n.__tle === cur) return; var t = tr(cur); if (t !== cur) { n.__tlo = cur; n.__tle = t; n.nodeValue = t; } else { n.__tlo = undefined; } }
    else if (n.__tlo !== undefined && n.__tle === cur) { n.nodeValue = n.__tlo; n.__tlo = undefined; }
  }
  function doEl(e) {
    if (skipEl(e)) return;
    ATTR.forEach(function (a) { var v = e.getAttribute && e.getAttribute(a); if (v == null) return; var k = '__tla_' + a;
      if (L === 'en') { if (e[k] && e[k][1] === v) return; var t = tr(v); if (t !== v) { e[k] = [v, t]; e.setAttribute(a, t); } else e[k] = null; } else if (e[k] && e[k][1] === v) { e.setAttribute(a, e[k][0]); e[k] = null; } });
    if (e.tagName === 'INPUT' && /^(button|submit)$/.test(e.type) && e.value) { if (L === 'en') { var t2 = tr(e.value); if (t2 !== e.value) { e.__tlv = e.value; e.value = t2; } } else if (e.__tlv) { e.value = e.__tlv; e.__tlv = null; } }
  }
  function walk(root) {
    busy = true; try {
      if (root.nodeType === 3) doText(root); else if (root.nodeType === 1) { doEl(root); var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); } }
    } catch (e) {} busy = false;
  }
  var pend = [];
  function flush() { q = false; var a = pend; pend = []; a.forEach(function (n) { if (n.isConnected !== false) walk(n); }); }
  var mo = new MutationObserver(function (ms) {
    if (busy || L !== 'en') return; ms.forEach(function (m) { if (m.type === 'childList') m.addedNodes.forEach(function (n) { pend.push(n); }); else pend.push(m.target); });
    if (!q && pend.length) { q = true; (window.requestAnimationFrame || setTimeout)(flush, 16); }
  });
  function email() { try { var u = (typeof getCurrentUser === 'function' && getCurrentUser()) || {}; return String(u.email || '').toLowerCase(); } catch (e) { return ''; } }
  function load() { var e = email(), v = null; try { v = (e && localStorage.getItem(KEY + '_' + e)) || localStorage.getItem(KEY); } catch (x) {} return v === 'en' ? 'en' : 'tl'; }
  function apply(l) { L = l; document.documentElement.setAttribute('lang', l === 'en' ? 'en' : 'tl'); if (!PRE) build(); walk(document.body); }
  var nativeAlert = window.alert, nativeConfirm = window.confirm, nativePrompt = window.prompt;
  window.alert = function (m) { return nativeAlert.call(window, L === 'en' ? tr(String(m)) : m); };
  window.confirm = function (m) { return nativeConfirm.call(window, L === 'en' ? tr(String(m)) : m); };
  window.prompt = function (m, d) { return nativePrompt.call(window, L === 'en' ? tr(String(m)) : m, d); };
  function set(l) { l = l === 'en' ? 'en' : 'tl'; try { localStorage.setItem(KEY, l); var e = email(); if (e) localStorage.setItem(KEY + '_' + e, l); } catch (x) {} apply(l); }
  function open() {
    var old = document.getElementById('klang-modal'); if (old) old.remove();
    var o = document.createElement('div'); o.id = 'klang-modal'; o.style.cssText = 'position:fixed;inset:0;background:#0007;z-index:10200;display:flex;align-items:center;justify-content:center;padding:10px';
    o.innerHTML = '<div style="background:#fff;color:#0f172a;border-radius:12px;padding:1rem;width:min(360px,100%);box-shadow:0 10px 40px #0006"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.6rem"><b>🌐 Wika / Language</b><button class="btn btn-secondary btn-sm" id="kl-x">✖ Isara</button></div><div style="display:grid;gap:.5rem"><button class="btn ' + (L === 'tl' ? 'btn-primary' : 'btn-secondary') + '" data-l="tl" style="padding:.7rem">🇵🇭 Tagalog</button><button class="btn ' + (L === 'en' ? 'btn-primary' : 'btn-secondary') + '" data-l="en" style="padding:.7rem">🇬🇧 English</button></div><small style="display:block;margin-top:.6rem;color:#64748b">Para sa account na ito sa device na ito. English: awtomatikong salin ng mga label at mensahe; ang data (menu, pangalan, atbp.) ay hindi binabago. / For this account on this device. English is an automatic translation of labels and messages; your data is not changed.</small></div>';
    document.body.appendChild(o); o.querySelector('#kl-x').onclick = function () { o.remove(); };
    o.addEventListener('mousedown', function (e) { if (e.target === o) o.remove(); });
    o.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { set(b.getAttribute('data-l')); o.remove(); }; });
  }
  window.klang = { set: set, get: function () { return L; }, open: open, tr: tr };
  function init() { build(); L = load(); if (L === 'en') apply('en'); mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR }); var last = email(); setInterval(function () { var e = email(); if (e !== last) { last = e; var l = load(); if (l !== L) apply(l); } }, 2000); }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
