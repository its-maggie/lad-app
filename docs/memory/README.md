# 深空省省網頁版｜專案索引

玩家在排期挑選目標卡池，到換算頁估算抽數與禮包，再把支出帶入錢包。網站是靜態檔案，主要介面、樣式、互動與瀏覽器儲存都在 `index.html`。不需要建置前端或安裝套件，維護腳本與測試使用 Node.js 22。

## 從任務找到檔案

以下程式路徑皆從 Git 根目錄起算。先看[最新交接](HANDOFF.md)，需要理解既有行為時查[決策紀錄](DECISIONS.md)。實際數值以該分支程式與證據為準。

| 任務 | 先看這裡 | 相關測試（`scripts/`） |
| --- | --- | --- |
| 排期、角色篩選 | `schedule.js` 的 `SCHEDULE_META`、`SCHEDULE`，以及 `index.html` 的 `filteredSchedule`、`renderCal` | `schedule.test.mjs` |
| 官方同步 | [手動觸發方式](../official-schedule-automation.md)、`scripts/sync-official-schedule.mjs`、`.github/workflows/sync-official-schedule.yml` | `sync-official-schedule.test.mjs` |
| 全站公告 | [公告規則](../site-updates.md)、資料 `updates.js`、顯示 `site-updates.js`、寫入 `scripts/site-updates.mjs` | `site-updates.test.mjs` |
| 資源換算、禮包與定期卡 | `packs.js` 的 `PACK_DATA`、`OFFICIAL_TICKET_RULES`、`SUBSCRIPTION_PACKS`，以及 `index.html` 的 `calcPacks` | `converter.test.mjs` |
| 地區售價 | [截圖與推估依據](../regional-prices.md)、`regional-prices.js`、`packs.js` 的 `resolvePackPrice` | `regional-prices.test.mjs` |
| 記帳與預算 | `index.html` 的 `DB`、`expenseCurrency`、`renderBudget`。查 `localStorage` 的 `lad_` 前綴 | `wallet-currency.test.mjs` |
| 統計與隱私 | `analytics.js`、`privacy.html`、[事件定義](../analytics.md) | `analytics.test.mjs` |
| 回饋與素材 | [問卷](../questionnaire-v2.md)、`ux-research.html`、[檔案分類](../file-organization.md)。研究資料可能只在特定分支 | 對照目標版本與需求 |

## 工作範圍與驗證

- 網頁版使用 `its-maggie/lad-app`。App 是另一個 Git 專案。雙版排期同步先確認兩邊版本與差異，再同步網頁的 `schedule.js` 和該次獲准的 `updates.js`，保留公告 id。禮包與售價只在指定範圍內同步。依 App 指引於 App 根目錄執行 `node scripts/sync-expo-schedule.mjs`，分別測試。缺少 App 時明記尚未同步。
- 本機預覽用 `python3 -m http.server 8107 --bind 127.0.0.1`。在 `http://127.0.0.1:8107` 檢查受影響的流程。修改本機儲存時，測試舊資料、重新整理和切換幣別。
- 完整檢查用 `node --test scripts/*.test.mjs`，另以 `node --check 檔名` 檢查變更的 JS。部分測試會擷取 `index.html` 的內嵌程式碼，重構時一併檢查測試範圍。
- 網頁發布見[根目錄說明](../../README.md)和 `.github/workflows/deploy.yml`。分支與正式站可能不同，Git 提交本身不能證明部署成功。

## 如何留下下一次用得到的記憶

- [AGENTS.md](../../AGENTS.md) 管共用工作規則。工具入口只引用共用檔，專題細節維護在上表對應文件。不要在各工具另存一套。
- [HANDOFF.md](HANDOFF.md) 保留待接手事項和最近工作。依現有格式在最上方新增一筆，同一任務可直接更新。記錄台北日期、任務、分支或基準、成果與檔案、驗證及下一步。附上未完成的原因，完成後移除對應待辦。
- 近期紀錄超過五筆時，將較舊的已結案內容移到 `docs/memory/history/YYYY-MM.md`。查舊工作可用 `git log -- docs/memory` 或 `git log -- 路徑`。不同 Agent 同時工作時，寫入前先重讀並合併互不衝突的變更。
- 會影響後續實作的取捨寫進 [DECISIONS.md](DECISIONS.md)，附理由、日期及可查的依據。若決定改變，註明哪一項被取代。不要把推測、尚未執行的計畫或其他工具的自述當成驗證結果。

### 交接範本

```md
### YYYY-MM-DD · 任務名稱

- **基準**　專案版本、分支或所用快照。無法存取時註明。
- **進度**　完成或暫停在哪一步、修改的檔案與原因。
- **驗證**　實際執行的檢查、結果、未驗證範圍與發布狀態。
- **下一步**　從哪個檔案或操作繼續、還缺什麼資料。結案時寫明無待辦。
```
