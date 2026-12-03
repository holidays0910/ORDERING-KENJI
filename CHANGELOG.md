# KusinaERP — Changelog

**Patakaran sa bersyon (MAJOR.MINOR.PATCH, bawat bahagi 0–9):**
- Bawat upload/update na may bagong feature o pagbabago → **PATCH +1** (1.0.0 → 1.0.1).
- Kapag 9 na ang PATCH → **MINOR +1**, PATCH balik sa 0 (1.0.9 → 1.1.0).
- Kapag 9 na ang MINOR → **MAJOR +1** (1.9.9 → 2.0.0).
- Maliliit na ayos lang (typo, kulay) ay hindi nagpapalit ng bersyon.
- Palitan ang `VERSION` at `LOG` sa `version.js` at idagdag dito sa taas.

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
