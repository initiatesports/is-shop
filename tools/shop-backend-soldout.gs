/* 網店收單後端（Apps Script「INITIATE 網店收單」）第 11 版（2026-12-09）已貼上以下改動。
 * 售罄設定搬入教練 App（更多 → 網店訂單 → 售罄設定），存於 #11 settings「shop_soldout」＝{"v":1,"map":{"商品代碼|尺碼":1}}。
 * soldMap_() 優先讀 #11（快取 60 秒；暫時讀不到用 6 小時內最後成功值）；#11 未有設定時沿用本專案 Script Property SOLDOUT。
 * 因此網頁 ?action=soldout 及 shopOrder_ 落單檢查一致。舊網店教練端 coachSoldSet 在 #11 已有設定後會提示改用教練 App。 */
function soldMap_() {
  var r = shopSoldRemote_();
  if (r) return r;
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('SOLDOUT') || '{}'); } catch (e) { return {}; }
}
function shopSoldRemote_() {
  var cache = null; try { cache = CacheService.getScriptCache(); } catch (e) { cache = null; }
  if (cache) { var c = cache.get('shop_sold_v1'); if (c) { try { return JSON.parse(c).m; } catch (e) {} } }
  var ok = false, m = null;
  try {
    var res = UrlFetchApp.fetch(SHOP_CMS_URL, { muteHttpExceptions: true, followRedirects: true });
    if (res.getResponseCode() === 200) {
      var home = JSON.parse(res.getContentText());
      if (home && home.settings && typeof home.settings.length === 'number') {
        ok = true;
        for (var i = 0; i < home.settings.length; i++) {
          var row = home.settings[i];
          if (row && row.key === 'shop_soldout') { var v = typeof row.value === 'string' ? JSON.parse(row.value) : row.value; if (v && v.v === 1 && v.map && typeof v.map === 'object' && !Array.isArray(v.map)) m = v.map; break; }
        }
      }
    }
  } catch (e) { ok = false; }
  if (ok) { var packed = JSON.stringify({ m: m }); if (cache) { try { cache.put('shop_sold_v1', packed, 60); cache.put('shop_sold_last_v1', packed, 21600); } catch (e) {} } return m; }
  if (cache) { var last = cache.get('shop_sold_last_v1'); if (last) { try { return JSON.parse(last).m; } catch (e) {} } }
  return null;
}
/* coachSoldSet() 第一行權限檢查之後加入：
  if (shopSoldRemote_()) return { ok: false, msg: '售罄設定已搬到教練 App（更多 → 網店訂單 → 售罄設定），請在那裏修改' };
*/
