/**
 * KUPPET Mombasa Branch: education news for the website
 *
 * Add as a third file in the same Apps Script project
 * (File → + → Script, name it "news"). The website asks the
 * web-app URL for "?kind=news"; registrations.gs passes that here.
 *
 * Headlines come from Google News search feeds, are cleaned up and
 * kept for an hour, so Google is asked at most once an hour however
 * many people visit. No key or account is needed.
 */

const NEWS_SEARCHES = [
  "KUPPET",
  "TSC teachers Kenya",
  "KNEC OR \"Ministry of Education\" Kenya schools"
];
const NEWS_MAX = 12;
const NEWS_CACHE_SECONDS = 3600;

function handleNews_(params) {
  const cache = CacheService.getScriptCache();
  // "fresh" skips the hour-long cache, but at most once every 5 minutes.
  const wantFresh = params && params.fresh === "1" && !cache.get("NEWS_FRESH_LOCK");
  let items = wantFresh ? null : JSON.parse(cache.get("NEWS_ITEMS") || "null");

  if (!items) {
    items = fetchNews_();
    if (items.length) {
      cache.put("NEWS_ITEMS", JSON.stringify(items), NEWS_CACHE_SECONDS);
      // Keep a longer-lived copy for when Google News can't be reached.
      PropertiesService.getScriptProperties().setProperty("NEWS_LAST_GOOD", JSON.stringify(items));
    } else {
      items = JSON.parse(PropertiesService.getScriptProperties().getProperty("NEWS_LAST_GOOD") || "[]");
    }
    if (wantFresh) cache.put("NEWS_FRESH_LOCK", "1", 300);
  }
  return json_({ ok: true, items: items });
}

function fetchNews_() {
  const seen = {};
  const all = [];
  NEWS_SEARCHES.forEach(function (q) {
    const url = "https://news.google.com/rss/search?q=" + encodeURIComponent(q + " when:30d") + "&hl=en-KE&gl=KE&ceid=KE:en";
    let xml;
    try {
      const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
      if (res.getResponseCode() !== 200) return;
      xml = XmlService.parse(res.getContentText());
    } catch (err) {
      return;
    }
    const channel = xml.getRootElement().getChild("channel");
    if (!channel) return;
    channel.getChildren("item").forEach(function (item) {
      const rawTitle = item.getChildText("title") || "";
      const link = item.getChildText("link") || "";
      const sourceEl = item.getChild("source");
      let source = sourceEl ? sourceEl.getText() : "";
      // Google News titles end in " - Publisher"
      let title = rawTitle;
      const cut = rawTitle.lastIndexOf(" - ");
      if (cut > 20) { if (!source) source = rawTitle.slice(cut + 3); title = rawTitle.slice(0, cut); }
      const key = title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 60);
      if (!title || !/^https:\/\//.test(link) || seen[key]) return;
      seen[key] = true;
      const pub = new Date(item.getChildText("pubDate") || "");
      all.push({
        title: title.slice(0, 200),
        link: link,
        source: source.slice(0, 60),
        published: isNaN(pub) ? "" : pub.toISOString()
      });
    });
  });
  all.sort(function (a, b) { return (b.published || "").localeCompare(a.published || ""); });
  return all.slice(0, NEWS_MAX);
}

/** Run from the editor to see what the website would get. */
function testNews() {
  const items = fetchNews_();
  console.log(items.length + " headlines");
  items.slice(0, 5).forEach(function (n) { console.log(n.published + " | " + n.source + " | " + n.title); });
}
