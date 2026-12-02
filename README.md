# INITIATE SPORTS 官方網店

網店用 GitHub Pages 上線。2026-11-27 起原始檔（內嵌圖片）在 `tools/shop-src/index.html`；正式 `index.html`（圖片抽離、延遲載入、結帳穩定性修正 `shopfix.js`）及預覽版均由 `node tools/build-shop-preview.mjs` 產生，請只改原始檔再重新產生（CI 會檢查同步）。家長 App 商品快照：`python3 tools/build-app-shop.py <is-shop>/tools/shop-src/index.html`。訂單傳去 Google Apps Script「INITIATE 網店收單」，寫入試算表「INITIATE 網店訂單」。

## 價目同步（#11 app_shop）

- 網頁讀取 #11 `app_shop`（教練 App「家長端 → 網店商品」）：按商品代碼套用早鳥價、原價、價錢、早鳥截止日及上架／下架；讀不到時沿用原始檔內建價目（內建早鳥截止：2026-12-15 23:59:59 香港時間）。所有早鳥日期文字（例如「12月15號（星期二）晚上 11:59」「12月16號起」）均按實際生效的截止日產生。套裝、衛衣兩件或以上、運動襪及跳繩袋組合價屬固定規則。
- 網店收單後端（Apps Script「INITIATE 網店收單」，第 10 版）已貼上 `tools/shop-backend-patch.gs`，以同一規則於落單時由伺服器核算；`SHOP-CMS-CORE` 區段須與 `tools/shop-src/index.html` 逐字相同，修改時兩邊必須同步。
- 測試：`node tools/check-shop-pricing.mjs`（網頁與後端金額逐一核對，CI 執行）、`node tools/qa-shop.mjs`（Playwright，測試正式 index.html，模擬後端，不會落單）。

## 預覽版（/preview/，隱藏網址，不公開連結）

圖片抽離及延遲載入的預覽版本，由正式 `index.html` 自動產生，正式頁面不受影響。

- 產生：`node tools/build-shop-preview.mjs`（正式 `index.html` 有改動後須重新執行，CI 會檢查是否同步）
- 守衛：`node tools/check-shop-preview.mjs`
- 端到端測試（Playwright，本機，不連接後端）：`node tools/qa-shop-preview.mjs`
- 模擬 4G 量度：`node tools/measure-shop-load.mjs`

預覽版加入 noindex，並攔截向收單後端提交訂單（只回覆 `PREVIEW-` 模擬編號），測試時不會產生真實訂單。
