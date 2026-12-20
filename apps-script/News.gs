/* Daily news updater for the "News" tab (no app update needed).
   One-time setup: open the Apps Script project, run setupNewsTrigger() once and allow access.
   After that dailyNews() runs by itself every morning (about 7 am) and adds new items. */
var NEWS_SHEET_ID = '1KQ84FbJSDRd6ZQ0QdW-s9WE6qnL-dRmcIfwmq5CahtA';
var NEWS_QUERIES = [
  'PECTA OR PECTAA smart syllabus',
  'BISE Lahore matric',
  'Punjab schools students education minister',
  'Punjab matric class 9 class 10 exam 2027'
];
var NEWS_KEEP = /(pecta|pectaa|bise|board|matric|class 9|class 10|9th|10th|syllabus|exam|result|school|student|scholarship|laptop|e-bike|bike scheme|winter (vacation|holiday)|admission)/i;
var NEWS_MAX_PER_RUN = 6, NEWS_MAX_AGE_DAYS = 3;

function setupNewsTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'dailyNews') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('dailyNews').timeBased().everyDays(1).atHour(7).inTimeZone('Asia/Karachi').create();
  dailyNews();
}

function dailyNews() {
  var sh = SpreadsheetApp.openById(NEWS_SHEET_ID).getSheetByName('News');
  var last = sh.getLastRow(), seen = {};
  if (last > 1) sh.getRange(2, 2, last - 1, 3).getValues().forEach(function (r) { seen[String(r[0]).slice(0, 60).toLowerCase()] = 1; seen[String(r[2])] = 1; });
  var cutoff = Date.now() - NEWS_MAX_AGE_DAYS * 864e5, found = [];
  NEWS_QUERIES.forEach(function (q) {
    try {
      var url = 'https://news.google.com/rss/search?q=' + encodeURIComponent(q + ' when:3d') + '&hl=en-PK&gl=PK&ceid=PK:en';
      var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
      if (res.getResponseCode() !== 200) return;
      var items = XmlService.parse(res.getContentText()).getRootElement().getChild('channel').getChildren('item');
      items.forEach(function (it) {
        var title = it.getChildText('title') || '', link = it.getChildText('link') || '', src = '', t = title.lastIndexOf(' - ');
        var s = it.getChild('source'); if (s) src = s.getText();
        if (t > 20) title = title.slice(0, t);
        var when = new Date(it.getChildText('pubDate') || '');
        if (!title || !link || isNaN(when) || when.getTime() < cutoff || !NEWS_KEEP.test(title)) return;
        var key = title.slice(0, 60).toLowerCase();
        if (seen[key] || seen[link]) return;
        seen[key] = 1; seen[link] = 1;
        var cls = /class 9|9th|ninth/i.test(title) ? '9' : /class 10|10th|matric|ssc/i.test(title) ? '10' : '9&10';
        found.push([Utilities.formatDate(when, 'Asia/Karachi', 'yyyy-MM-dd'), title, src, link, cls, when.getTime()]);
      });
    } catch (e) { console.error(q + ': ' + e); }
  });
  found.sort(function (a, b) { return b[5] - a[5]; });
  var rows = found.slice(0, NEWS_MAX_PER_RUN).map(function (r) { return r.slice(0, 5); });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, 5).setValues(rows);
}
