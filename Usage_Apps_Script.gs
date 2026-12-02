// KusinaERP — Firebase usage reader (Google Apps Script). Binabasa ang TOTOONG Firestore reads/writes/deletes mula sa Google Cloud Monitoring.
// SETUP (isang beses):
// 1) script.google.com -> New project -> i-paste ito -> palitan ang SECRET at (kung iba) ang PROJECT.
// 2) Project Settings (gear) -> i-check ang "Show appsscript.json manifest file in editor" -> buksan ang appsscript.json -> idagdag sa taas ang:
//      "oauthScopes": ["https://www.googleapis.com/auth/monitoring.read","https://www.googleapis.com/auth/script.external_request"],
// 3) Project Settings -> "Google Cloud Platform (GCP) Project" -> Change project -> ilagay ang Project NUMBER ng Firebase mo
//    (Firebase Console -> Project settings -> General -> Project number; ito ay 22937850065 ayon sa firebase-config.js).
// 4) Sa Google Cloud Console (parehong project) -> APIs & Services -> i-enable ang "Cloud Monitoring API".
// 5) Sa editor: piliin ang function "usage" -> Run -> Allow (pahintulot). Dapat walang error.
// 6) Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone -> Deploy. Kopyahin ang Web app URL.
// 7) Sa ERP (Super Admin): Firebase Usage -> ilagay ang URL at SECRET.
var SECRET = 'PALITAN-MO-ITO';
var PROJECT = 'ordering-kenji';
var METRICS = { reads: 'firestore.googleapis.com/document/read_count', writes: 'firestore.googleapis.com/document/write_count', deletes: 'firestore.googleapis.com/document/delete_count' };
var LIMITS = { reads: 50000, writes: 20000, deletes: 20000 };
function doGet(e) { return out((e && e.parameter) || {}); }
function doPost(e) { var d = {}; try { d = JSON.parse(e.postData.contents); } catch (x) {} return out(d); }
function out(d) {
  try { if (d.secret !== SECRET) return json({ ok: false, error: 'forbidden' }); var c = CacheService.getScriptCache(), k = 'usage_v1', h = d.fresh ? null : c.get(k); if (h) return ContentService.createTextOutput(h).setMimeType(ContentService.MimeType.JSON); var s = JSON.stringify(usage()); try { c.put(k, s, 300); } catch (x) {} return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON); }
  catch (err) { return json({ ok: false, error: String(err) }); }
}
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function ptMidnight(back) {
  var ymd = Utilities.formatDate(new Date(), 'America/Los_Angeles', 'yyyy-MM-dd').split('-');
  var d = new Date(Date.UTC(+ymd[0], +ymd[1] - 1, +ymd[2] - back)), y = Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
  var off = Utilities.formatDate(new Date(y + 'T12:00:00Z'), 'America/Los_Angeles', 'XXX');
  return { ymd: y, date: new Date(y + 'T00:00:00' + off) };
}
function reqUrl(metric, from, to) {
  var secs = Math.max(60, Math.round((to - from) / 1000));
  return 'https://monitoring.googleapis.com/v3/projects/' + PROJECT + '/timeSeries?filter=' + encodeURIComponent('metric.type="' + metric + '"') + '&interval.startTime=' + encodeURIComponent(from.toISOString()) + '&interval.endTime=' + encodeURIComponent(to.toISOString()) + '&aggregation.alignmentPeriod=' + secs + 's&aggregation.perSeriesAligner=ALIGN_SUM&aggregation.crossSeriesReducer=REDUCE_SUM';
}
function sum(resp) {
  var c = resp.getResponseCode(), b = JSON.parse(resp.getContentText());
  if (c !== 200) throw new Error('Monitoring API ' + c + ': ' + ((b.error && b.error.message) || ''));
  var t = 0; (b.timeSeries || []).forEach(function (ts) { (ts.points || []).forEach(function (p) { t += Number(p.value.int64Value || p.value.doubleValue || 0); }); }); return t;
}
function usage() {
  var tok = ScriptApp.getOAuthToken(), hd = { Authorization: 'Bearer ' + tok }, now = new Date(), reqs = [], meta = [];
  var days = []; for (var k = 0; k <= 6; k++) days.push(ptMidnight(k));
  ['reads', 'writes', 'deletes'].forEach(function (m) {
    days.forEach(function (day, i) { if (m === 'deletes' && i > 0) return; var from = day.date, to = i === 0 ? now : days[i - 1].date; reqs.push({ url: reqUrl(METRICS[m], from, to), headers: hd, muteHttpExceptions: true }); meta.push({ m: m, d: day.ymd, i: i }); });
  });
  var res = UrlFetchApp.fetchAll(reqs), o = { ok: true, ptDate: days[0].ymd, asOf: now.toISOString(), resetAt: new Date(days[0].date.getTime() + 864e5).toISOString(), limits: LIMITS, today: {}, history: {} };
  res.forEach(function (r, n) { var v = sum(r), x = meta[n]; if (x.i === 0) o.today[x.m] = v; else (o.history[x.d] = o.history[x.d] || {})[x.m] = v; });
  return o;
}
