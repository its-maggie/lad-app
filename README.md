# 深空省省

《戀與深空》的卡池排期、抽卡資源換算、禮包試算與課金記帳工具。

[開啟正式網站](https://lad-pocket.vercel.app) · [GitHub](https://github.com/its-maggie/lad-app)

## 換 Agent 繼續開發

用這個資料夾開啟專案。所有工具共用 [AGENTS.md](AGENTS.md)、[最新交接](docs/memory/HANDOFF.md)、[專案索引](docs/memory/README.md) 和 [決策紀錄](docs/memory/DECISIONS.md)。在根目錄執行 `node scripts/agent-context.mjs` 可一起查看交接與目前 Git 狀態。

若工具未自動讀取，可把這段設成該專案的固定指示。

> 每次處理「深空省省」網頁版，先讀根目錄 AGENTS.md，依交接流程接手，完成或暫停時回寫進度。若只有交接快照，請依快照工作，並回傳可貼回 HANDOFF.md 的段落。

| 工具 | 共用知識的入口 |
| --- | --- |
| [Codex](https://learn.chatgpt.com/docs/agent-configuration/agents-md)、[Antigravity](https://antigravity.google/docs/rules/)、[Grok Build](https://docs.grok.com/build/features/project-rules) | 根目錄 `AGENTS.md`。Antigravity 也能透過檔尾引用直接載入交接。 |
| [Claude Code](https://code.claude.com/docs/en/memory) | [CLAUDE.md](CLAUDE.md) 匯入同一份規則和交接。 |
| [Grok Bot](https://docs.grok.com/grok-bot/files-and-results) 或其他雲端助手 | 若能存取同一份專案，使用上方接手指令。若無法存取，在 Mac 執行下方指令，檢視後貼給它。 |

```sh
node scripts/agent-context.mjs --portable | pbcopy
```

可攜版只彙整上述四份 Markdown，不含即時 Git 狀態、原始碼或本機素材。它是當下的快照。雲端助手無法寫入時，將它回傳的交接段落交給本機 Agent 核對後合併。不同電腦、分支與工作樹要同步到包含這些文件的版本，才看得到同一份進度。

## 檔案位置

| 位置 | 內容 |
| --- | --- |
| 根目錄 | 目前網站：`index.html`、`schedule.js`、`packs.js`、`regional-prices.js`、`updates.js`、`site-updates.js`、背景圖片與圖示 |
| `ux-research.html` | Journey、Persona 與使用者研究紀錄 |
| `docs/` | 官方排期同步、問卷、更新公告與專案整理說明 |
| `scripts/` | 排期同步、公告維護與測試 |
| `references/schedules/` | 排期預測原圖，最新為 `排期預測1007.jpg` |
| `references/designs/` | 視覺設計參考圖 |
| `references/prices/` | 玩家提供的各地禮包價格截圖 |
| `data/` | 卡池機制、禮包、獲鑽原始 CSV 與 `禮包地區價格比較.csv` |
| `promo/threads/` | Threads 推廣圖卡與文案，包含原有舊版資料夾 |
| `archive/versions/` | 舊版 HTML 原始快照 |
| `archive/dropbox-conflicts/` | 按衝突日期及原路徑保存的 Dropbox 副本 |

本機參考資料、原始資料、推廣素材及衝突副本由 `.gitignore` 排除。原本已納入 Git 的歷史 HTML 與排期圖仍保留版本控制；以上素材皆不隨 Vercel 發布。

## 預覽與檢查

在此資料夾啟動靜態網站：

```sh
python3 -m http.server 8107 --bind 127.0.0.1
```

瀏覽器開啟 `http://127.0.0.1:8107`。發布前執行：

```sh
node --test scripts/*.test.mjs
```

## 發布

Git 與部署設定已歸回此資料夾。將變更 commit 並 push 至 GitHub `main`，既有 `Deploy to Vercel` 工作流程會先跑測試，再部署正式站。

公告規則見 [AGENTS.md](AGENTS.md) 與 [docs/site-updates.md](docs/site-updates.md)。

地區價格來源、推估方式與記帳相容性見 [docs/regional-prices.md](docs/regional-prices.md)。
