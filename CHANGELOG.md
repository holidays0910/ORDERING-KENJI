# KusinaERP — Changelog

**Patakaran sa bersyon (MAJOR.MINOR.PATCH, bawat bahagi 0–9):**
- Bawat upload/update na may bagong feature o pagbabago → **PATCH +1** (1.0.0 → 1.0.1).
- Kapag 9 na ang PATCH → **MINOR +1**, PATCH balik sa 0 (1.0.9 → 1.1.0).
- Kapag 9 na ang MINOR → **MAJOR +1** (1.9.9 → 2.0.0).
- Maliliit na ayos lang (typo, kulay) ay hindi nagpapalit ng bersyon.
- Palitan ang `VERSION` at `LOG` sa `version.js` at idagdag dito sa taas.

## 1.2.1 — 2026-12-05
- 🧩 kcaptcha.js: slide-puzzle CAPTCHA sa login/register; lockout 1 min pagkatapos ng 6 maling subok.
- Bill: ID number + pangalan required bago mag-print ng Senior/PWD/Tax-Exempt; maliit na subtotal; preview samples may Dine-in/Take-out.

## 1.2.0 — 2026-12-05
- 🌐 Language (Tagalog/English) sa ⋮ menu — klang.js, diksyunaryo-based; hindi binabago ang data.

## 1.1.9 — 2026-12-05
- POS: Dine-in/Take-out bawat item + label sa kitchen ticket + hiwalay na settle; 👤 customer number (pax) para sa split bill; per-item Senior/PWD/Tax-Exempt; gabay sa Course/Fire.
- LST: nakikita na ang dropdown/time fields. Tickets: 📎 larawan at video (30s) — nakasave sa Firestore (tk_media).

## 1.1.8 — 2026-12-04
- Design v2 (login docket, fonts, tokens sa style.css); auto-deploy rules workflow.

## 1.1.7 — 2026-12-04
- 🔳 QR Ph na may halaga (kqrph.js): EMV QR mula sa sariling merchant QR, CRC16 na tama; manual pa rin ang kumpirmasyon.

## 1.1.6 — 2026-12-04
- 🎉 Promo engine (`cfg.promos` sa pos_setup); walang bagong rules.

## 1.1.5 — 2026-12-04
- ⭐ Customer feedback (`pos_feedback`) mula sa table.html + Feedback tab.
- 📰 Daily Summary (copy/share).

## 1.1.4 — 2026-12-04
- 🕒 Waitlist (`pos_waitlist`) sa POS.
- Backup: dinagdag ang pos_zreads/refunds/audit/birlock/svcruns/incentives/giftcards/tasks.

## 1.1.3 — 2026-12-04
- Admin Auto-PR: totoong Draft PO na (vendor_pos, status Draft) kada supplier; hindi na alert lang.

## 1.1.2 — 2026-12-04
- POS recipe: ang inventory unit at cost ay kinukuha na sa SAP Whole:Loose (case → piraso), hindi na manual.

## 1.1.1 — 2026-12-04
- Messenger: toggle para itago/ipakita ang online status sa profile.
- Recipe: babala sa case/box na inventory unit na walang pc-per-case conversion.

## 1.1.0 — 2026-12-03
- ⭐ Menu Engineering: Stars/Plowhorses/Puzzles/Dogs (Kasavana–Smith) mula sa benta at cost; walang bagong Firestore rules.

## 1.0.9 — 2026-12-03
- 💰 Service Charge distribution sa staff (RA 11360): pool, pantay o points, exclude managerial, print/CSV, locked record (`pos_svcruns`). **Kailangang i-publish ang bagong firestore.rules.**

## 1.0.8 — 2026-12-03
- Menu → Manage: sort (kategorya / A–Z / Z–A / presyo) at category headers.
- 🎨 Kulay ng ERP: Light, Dark o Custom (color picker na dina-drag) para sa background at accent; naka-save kada device.

## 1.0.7 — 2026-12-03
- Resibo/billing: lumalabas na ang **Dine-in** at **Take-out** (heading + subtotal kada isa kapag halo); naayos ang Print Bill na hindi ipinapasa ang channel ng item.
- Setup → 🧾 Resibo: *Isang resibo (may sections)* o *Dalawang resibo* (hiwalay na bill at invoice no. ang Dine-in at Take-out). May 🥡 **Hati: Dine-in / Take-out** sa Split screen.

## 1.0.6 — 2026-12-03
- **BIR Compliance** (`kbir.js`, Setup → 🏛️ BIR Compliance): BIR mode ng resibo (Sales Invoice / Official Receipt, MIN, AC no., software provider, buyer name/TIN/address, "not valid for claim of input tax" para sa non-VAT, REPRINT na may petsa/oras).
- Z-read: Z-counter, reset counter, beginning/ending invoice no., VAT breakdown, voids at refunds, previous/present accumulated grand total; naka-save sa `pos_zreads` (hindi na-o-overwrite) at puwedeng i-reprint. X-read: walang counter at hindi nagbabago ang grand total.
- Void na may sariling serye (VD-) at Refund/Credit Memo (CM-) na may reference sa orihinal na invoice; hindi binubura ang orihinal.
- Audit trail (`pos_audit`): sale, discount/override, void, refund, reprint, X/Z-read, settings, BIR config, export.
- Serye check (nawawala/doble/walang Z-read), EIS draft JSON (hindi pa pirmado), retention lock (10 taon) at checklist.
- Ibinalik ang toggle ng asterisk sa membership info (OFF = buo ang ID).
- firestore.rules: `pos_zreads`, `pos_refunds`, `pos_audit`, `pos_birlock` (**i-republish**).

## 1.0.5 — 2026-12-03
- Resibo/billing: buo na ang Membership ID (walang asterisk) para ma-trace ng accounting. Naka-mask pa rin ang pangalan.

## 1.0.4 — 2026-12-03
- Table Portal (`table.html`): reservation request (Membership ID ang kailangan, walang search/suggestion), pre-order, status na On process → Tinanggap, account ng table, 🔔 tawag waiter at 🧾 hingi ng bill.
- POS (`kportal.js`): inbox ng requests, kulay ng table kapag may tawag, 🌐 Table Portal settings (QR menu → Table Portal), sync ng members.
- firestore.rules: `pos_pubstat`, `pos_pubmem`, `pos_pubbill`, `pos_pr`, `pos_pcalls` (**i-republish**).

## 1.0.3 — 2026-12-02
- POS: kapag blangko ang panimulang cash sa pagbubukas ng araw, may modal na agad para ilagay ang halaga (0 kung wala) — hindi na kailangang bumalik at ulitin.

## 1.0.2 — 2026-12-02
- Super Admin: Firebase Usage — totoong Firestore reads/writes/deletes ngayong araw laban sa libreng limit, may 6-araw na kasaysayan. Kailangan ng setup ng `Usage_Apps_Script.gs`.
- firestore.rules: `usage_config` ay para sa Super Admin lang.

## 1.0.1 — 2026-12-02
- Bagong footer: copyright, Developed by Renz Aldrin Gomez, bersyon.
- Contact buttons ng developer (Instagram, Facebook, X, Telegram, Viber, YouTube) — lalabas kapag nilagyan ng link sa `footer.js`.

## 1.0.0 — 2026-12-02
- Unang opisyal na bersyon (baseline).
- Messenger: folders at miyembro, Telegram-style profile, QR, story editor (30s video).
- POS: Modifier, VAT / hindi sakop ng discount, open price na may manager PIN.
- Lahat ng pop-up: may Isara, tap sa labas para magsara, tanong kapag may hindi na-save.
- HR Tools: dashboard, birthday, expiring docs, performance, onboarding, training, disciplinary, 13th month, BIR 2316.
- Accounting Tools: BIR calendar, 2550Q, 1601-EQ/QAP/SAWT, 1702Q, 2551Q, books, AP, vouchers, petty cash, fixed assets, cash flow, year-end close, attachments, audit trail, e-invoice JSON.
