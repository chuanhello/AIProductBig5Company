# 五大 AI 巨頭在五大產品類別對位總覽

> **每日自動追蹤校準**｜最後查核日期：**`2027-01-02`**｜最後內容異動：**`2027-01-02`**
>
> 線上互動圖表（支援高解析 **PNG 匯出**、**PDF 列印**、**Markdown 複製**與**單檔 HTML 下載**）：開啟本專案根目錄的 [`index.html`](./index.html)（啟用 GitHub Pages 後可直接由 `https://chuanhello.github.io/AIProductBig5Company/` 公開檢視）。

## 最新圖表預覽（每日自動產出）

![五大 AI 巨頭在五大產品類別對位總覽（2027-01-02 查核）](./assets/ai-five-giants-matrix.png)

> 高解析圖檔路徑：[`assets/ai-five-giants-matrix.png`](./assets/ai-five-giants-matrix.png)（2x Retina PNG，依照 HUASHU 簡報主題配色與紅框配置自動渲染）。

---

## 產品對位總覽矩陣

| 廠商 (Vendor) | 1. 對話式助理 (Chat)<br><sub>純雲端一問一答</sub> | 2. 協作畫布 / 工作台<br><sub>並排共編 / 原型 / 知識庫</sub> | 3. 通用任務 Agent<br><sub>跨工具、長時間任務執行</sub> | 4. 獨立工程 Agent<br><sub>原生 OS / CLI 多代理編排</sub> | 5. 帶有 IDE 的 Agent<br><sub>綁定圖形化程式碼編輯器</sub> |
| --- | --- | --- | --- | --- | --- |
| **Google** | **Gemini** | **Gemini Canvas · Gemini Notebook**<br>並排共編、來源知識庫（原 NotebookLM）與 AI Studio | **Gemini Tasks · Gemini Agent**<br>原 Spark；雲端 VM 排程、跨 Workspace 與主動任務 | **Antigravity App · CLI**<br>多代理指揮、行動端與遠端代理編排 | **Antigravity IDE · Extensions**<br>原生 Agent IDE 與擴充套件（Code Assist 僅留企業版） |
| **Anthropic** | **Claude** | **Claude Artifacts · Design**<br>內建於對話之即時元件、UI 原型與 3D Builds 工作台 | **Claude Duet · Claude Cowork**<br>主動型雲端工作代理（12/10 開放）與整合式 Cowork | **Claude Code (CLI · Desktop)**<br>終端與獨立桌面代理、Claude Ship 與 PR Steward | **Claude Code IDE Extensions**<br>VS Code 與 JetBrains 官方側邊欄與 Diff 整合 |
| **OpenAI** | **ChatGPT** | **ChatGPT Projects · Sites · Slides**<br>專案記憶區、即時網站託管、共編簡報與 Canvas | **ChatGPT Work**<br>12/14 併入主對話；串聯 1,400+ 插件與 Skydive 控桌 | **OpenAI Codex (App · CLI · Cloud)**<br>整合進 ChatGPT 桌面端、CLI、雲端沙盒與手機遠端 | **Codex IDE Extension**<br>嵌入 VS Code 與相容編輯器側邊欄（GPT-6.3 Astra） |
| **SpaceXSI (原 xAI)** | **Grok · Grok in X** | **整合進 Grok Build · Grok Imagine**<br>Build 內建 Design Mode / 畫布與 Imagine 影音工坊 | **Grok Bot**<br>專屬雲端電腦、即時事件觸發、Saved Skills 與團隊代理 | **Grok Build (TUI / CLI)**<br>整合 Cursor Harness、多模型切換與 @Build 跨平台呼叫 | **Grok Build Desktop（原 Cursor）**<br>11/30 正式更名；重寫 Agents Window 並支援多模型 IDE |
| **Microsoft** | **Copilot** | **Copilot Pages · Workspaces**<br>多人動態畫布、團隊記憶工作區（原 Notebooks）與 Office | **Copilot Cowork**<br>跨 M365 多步商務代理、事件觸發與 24/7 排程 | **GitHub Coding Agent · M365 Copilot Code**<br>GitHub CLI / 雲端 PR 與 M365 免 IDE 雙棲建置代理 | **Copilot Agent Mode · Fusion**<br>VS Code / Visual Studio 2026 自主修復與多模型協作 |

---

## 更新紀錄 (Changelog)

### 2027-01-02 — 確認 Google Jules 於 2026/12/31 正式退場並更新產品對位描述

- Google：確認非同步 Coding Agent「Jules」已於 2026/12/31 正式終止服務，於獨立工程 Agent 欄位移除退場註記，聚焦 Antigravity 多代理指揮、行動端與遠端代理編排。

### 2026-12-27 — 首次自 Google Sites 遷移至 Git 專案並完成全線 2026 年底產品校準

- Google：NotebookLM 更新為更名後的 Gemini Notebook；移除已於 2026/05 退場的 Project Mariner，更新 Gemini Spark 為 Gemini Tasks 並加入 12/14 發布的 Gemini Agent；Antigravity 補上 12/21 推出的行動端（Mobile）與遠端代理，標註 Jules 將於 12/31 退場及 Code Assist 個人版停用。
- Anthropic：補上 12/10 正式開放的主動型雲端代理 Claude Duet；反映 Claude Cowork 與 Claude Design 整合進統一 Claude 體驗及 12/21 的 3D Builds；Claude Code 補上獨立桌面端、Claude Ship 與 PR Steward。
- OpenAI：補上 ChatGPT Sites 與 Slides；反映 12/14 起 ChatGPT Work 逐步併入主對話與 Mac Skydive 控桌功能；反映 Codex App 併入 ChatGPT 桌面端與 GPT-6.3 Astra 支援。
- SpaceXSI (原 xAI)：廠商名稱更新為 SpaceXSI；反映 11/30 SpaceXSI 將收購後的 Cursor 桌面版正式更名為 Grok Build Desktop（重寫 Agents Window，12/7 起啟用 @Build），並同步 Grok Bot 12 月即時事件觸發與 Saved Skills 更新。
- Microsoft：反映 Copilot Notebooks 演進為 Copilot Workspaces（含團隊記憶）；Copilot Cowork 補上 12 月事件驅動任務；獨立工程代理並列 GitHub Coding Agent / CLI 與 12 月中 GA 的 M365 Copilot Code，IDE 端補上 VS Code / Visual Studio 2026 之 Copilot Fusion。

---

## 官方查證來源 (Sources)

### Google
- [Gemini Notebook (原 NotebookLM 更名公告)](https://notebook.google/intl/zh-TW)
- [Gemini Apps Release Notes & Tasks 說明](https://support.google.com/gemini/answer/17094507)
- [Google Antigravity 平台與 Mobile 發布](https://antigravity.google/blog/antigravity-mobile/)
- [Google Antigravity 官方文件與 Remote Agents](https://antigravity.google/docs/)
- [Gemini Code Assist 個人版停用說明](https://developers.google.com/gemini-code-assist/docs/deprecations/code-assist-individuals)

### Anthropic
- [Claude Duet 全面開放公告 (2026/12/10)](https://claude.com/resources/articles/claude-duet-waitlist-lifted)
- [Claude Cowork 整合進統一 Claude 體驗](https://claude.com/resources/articles/cowork-is-now-claude)
- [Claude Design 內建化與 3D Builds](https://claude.com/changelog/claude-design-built-into-claude)
- [Claude Code 官方文件與 Desktop/IDE 整合](https://code.claude.com/docs/en/overview)

### OpenAI
- [ChatGPT Release Notes (2026/12)](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)
- [Agentic Tools in ChatGPT (Chat/Work 整合)](https://help.openai.com/en/articles/20001275-agentic-tools-in-chatgpt)
- [OpenAI Codex 官方頁面與 Changelog](https://learn.chatgpt.com/docs/changelog)

### SpaceXSI (原 xAI)
- [SpaceX Super Intelligence (SpaceXSI) 官方網站](https://spacexsi.com/)
- [Cursor 正式更名為 Grok Build 官方公告 (2026/11/30)](https://forum.cursor.com/t/cursor-is-now-grok-build/179623)
- [Grok Build Agents Window 與 CLI 文件](https://docs.grok.com/build)
- [Grok Bot Changelog (2026/12)](https://grok.com/product/bot/changelog)

### Microsoft
- [Copilot Notebooks 更名為 Copilot Workspaces](https://support.microsoft.com/en-us/microsoft-365-copilot/get-started-with-microsoft-365-copilot-notebooks)
- [What's new in Copilot Cowork (2026/12)](https://learn.microsoft.com/en-us/copilot/cowork/whats-new)
- [Microsoft 365 Copilot Code 官方文件 (2026/12 GA)](https://learn.microsoft.com/zh-tw/copilot/code/)
- [GitHub Copilot Changelog (App / CLI / VS Code)](https://blog.github.com/changelog/)

---

## 專案結構與維護方式

- `data/matrix.json`：單一資料來源（Single Source of Truth），包含所有廠商欄位、查核日期、更新紀錄與官方來源。
- `scripts/build.mjs`：零相依 Node.js 建置腳本，負責驗證資料結構並自動同步產生 `index.html` 與 `README.md`。
- `scripts/render_image.py`：以本機無頭 Chrome + Playwright 將 `index.html` 主畫布渲染為高解析 2x PNG 圖檔（`assets/ai-five-giants-matrix.png`）。
- `index.html`：自給自足的簡報風格網頁（不需後端與外部建置工具），可直接透過 GitHub Pages 公開分享或嵌入網頁。
- `assets/ai-five-giants-matrix.png`：每日更新同步產出的高解析靜態簡報圖檔，可直接下載分享或嵌入文章。

重新產生圖表、圖檔與文件：

```bash
node scripts/build.mjs
python3 scripts/render_image.py
```
