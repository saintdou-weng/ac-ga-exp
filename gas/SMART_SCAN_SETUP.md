# VRT Smart Scan 共用 AI 辨識後端：設定說明

程式：`gas/vrt-smart-scan.gs`（獨立 Apps Script 專案，不放進其他系統的後端）。
前端：`shared/vrt-log-scan.js` 內建用戶端；`SMART_URL` 空白時完全不呼叫，維持原本瀏覽器 OCR。

## 一次性設定（擁有者操作）
1. 新增 Apps Script 專案 `VRT_SmartScan`，貼上 `vrt-smart-scan.gs`。
2. 部署 → 新增部署 → 網頁應用程式；執行身分：我；存取權：所有人。第一次部署需要擁有者按「授權」（外部連線權限）。
3. 先不放金鑰：專案設定 → 指令碼屬性加 `SMART_SCAN_MODE` = `mock`，前端會顯示「測試模式：沒有呼叫 AI」，全部欄位紅框，用來測流程。
4. 決定開通後：在 Google AI Studio 建立 API 金鑰並開啟付費，指令碼屬性加 `GEMINI_API_KEY`，把 `SMART_SCAN_MODE` 刪掉或改 `live`。
   金鑰只放這裡，不放 GitHub、前端、聊天或文件。曾在前端公開過的舊金鑰（PROD 訂單頁設定）要作廢重發。
5. 在編輯器執行 `smartScanSelfTest`，日誌顯示 `"ready":true` 才算可用（只顯示狀態，不顯示金鑰）。
6. 把網頁應用程式網址填進 `shared/vrt-log-scan.js` 的 `SMART_URL`（網址不是密碼，但只填這一處）。

## 可選屬性
| 屬性 | 預設 | 用途 |
|---|---|---|
| GEMINI_MODEL | gemini-3.8-flash | 模型代碼；健康檢查會確認金鑰看得到這個模型 |
| SMART_SCAN_DAILY_LIMIT | 300 | 全平台每天最多辨識張數，超過回 `daily_limit` |
| SMART_SCAN_MINUTE_LIMIT | 12 | 每分鐘最多張數 |
| SMART_SCAN_MODE | 有金鑰=live，無=off | `off` 立即關閉；`mock` 測試 |

## 保護
- 金鑰只用 HTTP 標頭送出，不出現在網址或日誌；回應不含金鑰。
- 只接受 JPEG/PNG/WebP/PDF，單張上限約 4.5MB；只接受登記過的模組名稱；欄位最多 40 個。
- 照片不存檔；日誌只記模組、成功/失敗、筆數。
- 模型回傳只保留頁面宣告的欄位；日期、時間、數字、選項格式不對一律清空並標紅，不猜。
- 前端所有 AI 結果都要人工核對後按儲存；紅框欄位沒改過要再按一次才存。
