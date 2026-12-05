/* version.js — Bersyon ng KusinaERP (MAJOR.MINOR.PATCH, bawat bahagi 0–9).
   Patakaran: bawat upload/update na may bagong feature o pagbabago = +1 sa PATCH.
   Kapag 9 na ang PATCH, ang susunod ay MINOR+1 at PATCH=0 (1.0.9 → 1.1.0).
   Kapag 9 na ang MINOR at PATCH, ang susunod ay MAJOR+1 (1.9.9 → 2.0.0).
   Maliliit na ayos lang (typo, kulay) ay hindi nagpapalit ng bersyon.
   Sa bawat bagong bersyon: palitan ang VERSION at idagdag sa TAAS ng LOG (at sa CHANGELOG.md). */
(function () {
  var VERSION = '1.2.1';
  var LOG = [
    { v: '1.2.1', d: '2026-12-05', n: ['🧩 Slide-puzzle CAPTCHA sa Login at Register (sariling gawa)', 'Print preview: may Dine-in/Take-out na sa sample ng bawat format', 'Bill: kailangan ng ID number at pangalan bago i-print ang Senior/PWD/Tax-Exempt; maliit na subtotal ng Dine-in/Take-out']},
    { v: '1.2.0', d: '2026-12-05', n: ['🌐 Wika / Language sa ⋮ menu: Tagalog o English bawat account (awtomatikong salin ng mga label at mensahe)', 'Kitchen ticket: Dine-in/Take-out label lalabas lang kung may ganoong item; hiwalay kapag halo']},
    { v: '1.1.9', d: '2026-12-05', n: ['POS: Dine-in/Take-out bawat item at label sa kitchen ticket; hiwalay na bill kapag halo', 'POS: 👤 customer number bawat item (hanggang pax) para sa split bill', 'POS: Senior/PWD/Tax-Exempt discount — check/uncheck kung sino ang kumain ng alin', 'Gabay sa Course (C1/C2/C3) at 🔥 Fire', 'LST: nakikita na ang laman ng dropdown at time boxes', 'Tickets: 📎 larawan (camera/gallery) at video hanggang 30s']},
    { v: '1.1.8', d: '2026-12-04', n: [
      'Bagong itsura: login na parang order docket sa ilalim ng rail, bagong font (Bricolage Grotesque + Public Sans), kulay tile/ink/saffron, patag na card at button. Nasa style.css kaya sabay-sabay sa lahat ng page; ang 🎨 Kulay ng ERP ay gumagana pa rin.',
      'GitHub Action: auto-deploy ng firestore.rules (kailangan ng FIREBASE_SERVICE_ACCOUNT at FIREBASE_PROJECT_ID secrets).'
    ] },
    { v: '1.1.7', d: '2026-12-04', n: [
      '🔳 QR Ph na may halaga: Setup → QR Ph (i-paste ang sariling merchant QR Ph ng negosyo). Sa pagbabayad na QR Ph, may "Ipakita ang QR sa customer" na may eksaktong halaga ng bill. Walang gateway/server/bayad; ang cashier pa rin ang magkukumpirma ng bayad at maglalagay ng reference no.'
    ] },
    { v: '1.1.6', d: '2026-12-04', n: [
      '🎉 Promo engine: Setup → Promos (admin). % o ₱ off ayon sa araw, oras (kasama overnight), petsa, kategorya at minimum gastos. Lalabas sa cashier bilang button sa discount; kusang nagre-recompute kapag nagbago ang cart. Hindi puwedeng isabay sa Senior/PWD; hindi sakop ang noDisc na item.'
    ] },
    { v: '1.1.5', d: '2026-12-04', n: [
      '⭐ Feedback: may "Mag-rate ng karanasan" sa Table Portal (bituin para sa kabuuan/pagkain/serbisyo + komento). Sa POS, ⭐ Feedback tab para sa manager: average, mababang rating, "Naasikaso na".',
      '📰 Daily Summary tab: isang pindot na buod ng araw (benta, vs nakaraang linggo, refund/void, channel, top items, feedback) — kopyahin o ibahagi sa Messenger/Viber.',
      'Kailangang i-publish ang bagong firestore.rules (pos_feedback, pos_waitlist).'
    ] },
    { v: '1.1.4', d: '2026-12-04', n: [
      '🕒 Waitlist tab sa POS: pila ng walk-in (pangalan, pax, tantiya ng hintay), tawag, i-upo sa table, umalis, average na hintay.',
      'Database backup: kasama na ang mga bagong POS collection (Z-reads, refunds, audit, service charge, incentives, gift cards). Kailangang i-publish ang bagong firestore.rules (pos_waitlist).'
    ] },
    { v: '1.1.3', d: '2026-12-04', n: [
      'Admin → Auto-PR: gumagana na ang "Generate PR" (dati alert lang). Nakagrupo kada supplier, editable ang dami, may babala kung may bukas nang PO, at gumagawa ng Draft PO sa Purchase Orders.'
    ] },
    { v: '1.1.2', d: '2026-12-04', n: [
      'Recipe: awtomatiko na ang "1 case = ? pc" mula sa SAP (No. of Items per Purchase Unit / Whole:Loose). Sa Coke na case ang bili, PC na ang inventory unit at cost bawat piraso — hindi na kailangang mano-manong lagyan ng 24.'
    ] },
    { v: '1.1.1', d: '2026-12-04', n: [
      'Messenger: toggle na "🟢 Ipakita na online ako" sa sariling profile (itago ang green na bilog at huling online).',
      'Recipe: babala kapag case/box ang inventory unit pero 1 pa rin ang conversion (hal. Coke: 1 case = 24 pc).'
    ] },
    { v: '1.1.0', d: '2026-12-03', n: [
      '⭐ Menu Engineering tab (manager): Stars / Plowhorses / Puzzles / Dogs mula sa benta at kita kada piraso, may payo kada grupo, 7–60 araw, CSV.'
    ] },
    { v: '1.0.9', d: '2026-12-03', n: [
      '💰 Service Charge tab (manager): hatian ng service charge sa staff ayon sa RA 11360 — pool mula sa benta, pantay-pantay o ayon sa araw/puntos, hindi kasama ang manager, centavo-exact, print/CSV, at naka-lock na record kada period.'
    ] },
    { v: '1.0.8', d: '2026-12-03', n: [
      'Menu → Manage: pwedeng i-sort (Ayon sa kategorya, A–Z, Z–A, presyo mababa/mataas) at may category headers.',
      '🎨 Kulay ng ERP: Light / Dark / Custom na may color picker (drag, parang Photoshop) para sa background at accent. Nasa Setup at may 🎨 button sa ibang page; naka-save sa device.'
    ] },
    { v: '1.0.7', d: '2026-12-03', n: [
      'Resibo at billing: may heading na Dine-in / Take-out at subtotal kada isa kapag halo, kahit sa Print Bill.',
      'Setup → 🧾 Resibo: pumili ng isang resibo (may sections) o dalawang hiwalay na resibo; may 🥡 Hati: Dine-in / Take-out sa Split screen.'
    ] },
    { v: '1.0.6', d: '2026-12-03', n: [
      'BIR Compliance (Setup → 🏛️ BIR Compliance): BIR mode ng resibo (Sales Invoice/OR, MIN, AC no., provider, buyer info, input-tax notice), Z-read na may Z-counter/reset counter/accumulated grand total, X-read, VD at CM series, audit trail, serye gap check, EIS draft JSON, retention lock at checklist.',
      'Membership ID: ibinalik ang toggle na "I-hide ang membership info sa resibo/bill" (OFF = buo ang ID at pangalan).'
    ] },
    { v: '1.0.5', d: '2026-12-03', n: [
      'Resibo: buo na ang Membership ID (hindi na naka-asterisk) para ma-trace ng accounting; ang pangalan ng member ay naka-mask pa rin.'
    ] },
    { v: '1.0.4', d: '2026-12-03', n: [
      'Table Portal (table.html): customer na walang login — mag-reserve gamit ang Membership ID, pre-order, makita ang account sa table, tumawag ng waiter at humingi ng bill.',
      'POS: inbox ng reservation requests at tawag (nagbabago ang kulay ng table), Table Portal settings at QR print (kportal.js).'
    ] },
    { v: '1.0.3', d: '2026-12-02', n: [
      'POS: kapag walang nailagay na panimulang cash sa pagbubukas ng araw, may lalabas na modal para ilagay agad ang halaga (hindi na alert).'
    ] },
    { v: '1.0.2', d: '2026-12-02', n: [
      'Super Admin: Firebase Usage — totoong Firestore reads/writes/deletes ngayong araw laban sa libreng limit, may 6-araw na kasaysayan (kailangan ng setup ng Usage_Apps_Script.gs).'
    ] },
    { v: '1.0.1', d: '2026-12-02', n: [
      'Bagong footer: copyright, Developed by Renz Aldrin Gomez, bersyon.',
      'Contact buttons ng developer (Instagram, Facebook, X, Telegram, Viber, YouTube) — lalabas kapag nilagyan ng link.'
    ] },
    { v: '1.0.0', d: '2026-12-02', n: [
      'Unang opisyal na bersyon (baseline).',
      'Messenger: folders at miyembro, Telegram-style profile, QR, story editor (30s video).',
      'POS: Modifier, VAT/hindi sakop ng discount, open price na may manager PIN.',
      'Lahat ng pop-up: may Isara, tap sa labas para magsara, tanong kapag may hindi na-save.',
      'HR Tools: dashboard, birthday, expiring docs, performance, onboarding, training, disciplinary, 13th month, BIR 2316.',
      'Accounting Tools: BIR calendar, 2550Q, 1601-EQ/QAP/SAWT, 1702Q, 2551Q, books, AP, vouchers, petty cash, fixed assets, cash flow, year-end close, attachments, audit trail, e-invoice JSON.'
    ] }
  ];
  window.KUSINA_VERSION = VERSION; window.KUSINA_CHANGELOG = LOG;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function open() {
    if (document.getElementById('kv-ov')) return;
    var o = document.createElement('div'); o.id = 'kv-ov';
    o.style.cssText = 'position:fixed;inset:0;z-index:9500;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:1rem;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)';
    o.innerHTML = '<div style="background:#fff;color:#0f172a;border-radius:.8rem;padding:1rem;max-width:460px;width:100%;max-height:85vh;overflow:auto;font:14px/1.45 system-ui,sans-serif"><b style="font-size:1.1rem">KusinaERP v' + esc(VERSION) + '</b>' +
      LOG.map(function (e) { return '<div style="margin-top:.7rem"><b>v' + esc(e.v) + '</b> <small style="color:#64748b">' + esc(e.d) + '</small><ul style="margin:.25rem 0 0 1.1rem;padding:0">' + e.n.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>'; }).join('') +
      '<div style="text-align:right;margin-top:.8rem"><button type="button" style="min-height:44px;padding:.5rem 1.2rem;font-size:1rem;border-radius:.5rem;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;cursor:pointer">Isara</button></div></div>';
    o.addEventListener('click', function (e) { if (e.target === o || e.target.tagName === 'BUTTON') o.remove(); });
    document.body.appendChild(o);
  }
  function badge() {
    if (document.getElementById('kv-badge') || !document.body) return;
    var b = document.createElement('div'); b.id = 'kv-badge'; b.textContent = 'v' + VERSION; b.title = 'Ano ang bago?';
    b.style.cssText = 'position:fixed;left:6px;bottom:4px;z-index:900;font:11px system-ui,sans-serif;color:#64748b;opacity:.65;padding:4px 6px;cursor:pointer;touch-action:manipulation';
    b.addEventListener('click', open); document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', badge); else badge();
})();
