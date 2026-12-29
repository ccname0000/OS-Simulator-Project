# OS Intelligence Lab — 作業系統互動模擬器

**GitHub Pages：** 預計發布於 https://ccname0000.github.io/OS-Simulator-Project/ （待部署確認）

本版實作 CPU Scheduling、Process Synchronization、Page Replacement 三個基礎模擬器，以及互動參數設定和結果視覺化。

開啟根目錄的 `index.html` 即可操作，亦可使用本機靜態 HTTP 伺服器（例如 `python -m http.server 8000`）。

## 本機實驗助理
新增 AI Agent 分頁，提供 Ask、Analyze、Experiment、Control 四種操作模式。助理透過本機規則呼叫模擬器函式並讀取即時資料，不使用外部 LLM API。
