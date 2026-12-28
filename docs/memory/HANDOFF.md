# 深空省省網頁版｜最新交接

## 待接手

- 目前沒有使用者指定的未完開發工作。以下是等待新資料的項目，收到依據再調整。
- `schedule.js` 的「新密約・黎深／秦徹」已確認 2026-12-29 開啟，結束日仍留空。收到官方結束日後，依排期、公告和雙版同步規則處理。
- 日卡復刻第一、四、五階的每包抽數仍沿用估算，贈券與返還尚待確認。收到新證據先對照 `docs/regional-prices.md`，避免改動已確認的三地售價。

## 近期工作

### 2026-12-28 · 記帳複製功能與 UX／Persona 更新

- **基準**　網頁開發分支 `maggie/wallet-copy-20261228`（正式檔 `d003125`、研究與交接 `5bbb8f4`，已推送至 `origin`）；正式發布分支 `origin/main` 已更新至 `542340c`（僅含正式站 5 個檔案，未含研究稿與內部文件）。App 分支 `maggie/anniversary-mixed-20261224`（`683cf4f`，保留既有 2026-12-10 導覽與排期未提交變更）本機尚未提交、推送或部署。兩版皆未新增玩家公告。
- **完成**　依使用者指定同步更新正式網頁版（`index.html`、`analytics.js`、`docs/analytics.md`、`scripts/wallet-currency.test.mjs`、`scripts/analytics.test.mjs`）與 App 版（`src/domain/budget.ts`、`src/features/wallet/useWalletModel.ts`、`WalletScreen.web.tsx`、`WalletScreen.native.tsx`、`src/web.css`、`test/budget.test.ts`）。月份明細每筆花費新增「複製」，表單卡片新增同幣別跨月去重「快速複製最近紀錄」（最多 3 筆），採帶入表單並保留有效消費日期（空白則預設今日）再確認儲存。另依 23 筆匿名問卷彙整更新兩版 `ux-research.html`（v1.3）及新增 `docs/ux-research-feedback-2026-12-28.md`，補上「消費記帳者」行為模式與直接記帳旅程路徑。
- **驗證**　網頁 51 項 Node 測試（正式分支 48 項）、JS 語法與公告位置檢查通過；GitHub Actions `Deploy to Vercel`（Run `52257871930`）成功部署 `542340c` 至 `https://lad-pocket.vercel.app/`，正式站 `index.html` 與 `analytics.js` SHA-256 與本機完全一致，內部文件回傳 404。App `tsc --noEmit`、ESLint（排除既有未追蹤 `artifacts/2026-11-12-ui-proposals/**`）、15 項 Node 測試、229 項 Vitest 測試、`npm run verify:ios-bundle`（8.5 MiB Hermes）及 `npm run export:web` + `npm run verify:web`（24 檔／33 bundle／5.7 MiB）通過；瀏覽器驗證網頁、App Web 與 `ux-research.html` 在 320／390／1440px 均無水平溢出且複製流程正常。原生 iOS 實機互動與日期鍵盤仍待實機／Simulator 驗收。
- **下一步**　正式網頁版已驗證上線。App 端變更仍在 `深空省省App` 本機工作樹；後續依使用者指示確認是否提交 App 分支、發布 App Web（須先依 `DEPLOYMENT_HANDOFF.md` 完成 preview／DB migration 與會員 QA）、建置 TestFlight，或新增玩家功能公告。

### 2026-12-28 · 共用知識庫

- **基準**　網頁分支 `maggie/anniversary-mixed-20261224` 的 `b35f1ef`。當時本機記錄的 `origin/main` 為 `61183ff`。兩者提交歷史不同，檔案差異只有 `ux-research.html` 和研究回饋文件。切換或發布前重新比對，勿把研究稿一併帶入。
- **完成**　從 Git、測試、維護文件與工作區指引整理共用規則、專案索引、決策與本交接。新增 `scripts/agent-context.mjs` 供本機讀取及匯出。網站內容、公告與 App 未變更。
- **保留**　接手時已有未追蹤的 `docs/2027-schedule-calendar.html`，未改動或納入知識庫。其他工作樹可能沒有此檔。
- **驗證**　50 項 Node 測試通過，JavaScript 語法與公告位置檢查通過。用獨立 Git 專案模擬換手、測試可攜版，並用 Vercel CLI 59.5.0 在暫存目錄試建，確認網站輸出不含內部文件。未登入各家工具逐一測試對話。
- **下一步**　新任務先核對本機狀態。尚未推送或部署，雲端助手需取得同版本文件或可攜快照。

### 2026-12-24 · 週年混池

- `b35f1ef` 在 `schedule.js` 確認「白首共此約」為 2026-12-29 至 2027-01-21，`updates.js` 保留這次排期公告。其餘 2027 年預測不因跨年自動轉正。

### 2026-12-18 至 12-21 · 日卡復刻

- `f3d2728`、`831fba1` 依截圖確認五階限購與 TWD、HKD、MYR 實價。查 `packs.js`、`regional-prices.js`、`docs/regional-prices.md` 的現行售價段落。12 月 16 日的試估已被取代。
