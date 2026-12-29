# OS Intelligence Lab｜作業系統智慧實驗室

**GitHub Pages 網址（待啟用及確認）：** [https://ccname0000.github.io/OS-Simulator-Project/](https://ccname0000.github.io/OS-Simulator-Project/)

**GitHub Repository（預定）：** [ccname0000/OS-Simulator-Project](https://github.com/ccname0000/OS-Simulator-Project)

## 1. 專題介紹

本專題以作業系統課程的三項核心概念——CPU 排程、程序同步、頁面置換——為基礎，設計一個可直接在瀏覽器執行的互動式實驗平台。使用者可以自行修改參數、切換演算法、逐步執行模擬，並以甘特圖、執行紀錄、記憶體表格與比較圖表觀察不同策略的結果。

我希望將課堂上的抽象理論轉換成可操作、可觀察並可重複進行的實驗。除了三個基本模擬器，我也加入了 OS 專屬的 AI Agent 概念，讓助理能依據目前實驗資料回答問題、比較不同策略、執行預設實驗以及控制部分模擬器功能。此外，網站藏有一題 Deadlock 單選挑戰，結合課程內容與感謝老師的彩蛋。

### 開發技術

- HTML：頁面結構與操作介面。
- CSS：統一的深色科技風格、響應式版面、結果視覺化。
- JavaScript：模擬器、互動控制、資料分析、規則式助理及彩蛋。
- Git / GitHub：版本管理與靜態網站部署。
- 無後端、無套件安裝需求、無 API Key；運算皆在瀏覽器完成。

### 專案結構

```text
OS-Simulator-Project/
├── index.html                  # 整合首頁與四個操作分頁
├── app.js                      # 三項核心演算法、UI 與本機助理
├── style.css                   # 共同樣式與響應式版面
├── routes.js                   # 分頁與 URL Hash 連結
├── task1/index.html            # CPU Scheduling 直接入口
├── task2/index.html            # Process Synchronization 直接入口
├── task3/index.html            # Page Replacement 直接入口
├── easter.js                   # Deadlock 單選挑戰與感謝頁
├── teacher-os-illustration.png # AI 生成的老師教學情境插畫
├── tests/
│   ├── test-simulators.js      # 可重複執行的 Node.js 測試
│   └── results.txt             # 本次自動化測試實際輸出
├── .nojekyll                    # GitHub Pages 靜態部署設定
└── README.md                   # 本專題報告
```

三個任務共享同一組 JavaScript 模擬邏輯和介面，使用側邊導覽切換；各 task 目錄提供直達對應分頁的入口。

## 2. 三項任務的已實作功能

### Task 1 — CPU Scheduling（CPU 排程）

| 已實作功能 | 說明 |
|---|---|
| 自訂程序 | 可新增、移除 1–8 個 Process，設定 Arrival Time 和 Burst Time |
| FCFS | 依程序抵達順序執行，先抵達先服務 |
| SJF | 非搶先式：CPU 空閒時，從已抵達的程序中選擇 Burst Time 最短者 |
| Round Robin（RR） | 採用 Ready Queue 與時間片輪流執行；時間片可自訂 |
| Gantt Chart | 以彩色區段呈現 CPU 執行順序、開始與結束時間，也呈現 Idle |
| 結果統計 | Completion Time、Turnaround Time、Waiting Time、平均等待、平均周轉及 CPU 使用率 |
| 演算法比較 | 固定相同輸入，同時計算 FCFS、SJF 與 RR 的平均等待時間，使用長條圖比較 |

計算方式：

- Turnaround Time = Completion Time − Arrival Time
- Waiting Time = Turnaround Time − Burst Time
- Average Waiting Time = 所有程序等待時間總和 ÷ 程序數量
- CPU Utilization = 總 Burst Time ÷ 模擬經過時間 × 100%

本模擬不考慮 Context Switch 的額外時間；同時抵達的程序依輸入順序排列，RR 在時間片結束時先加入已抵達的程序，再重新排入尚未完成的程序。

### Task 2 — Process Synchronization（程序同步）

| 已實作功能 | 說明 |
|---|---|
| 兩個 Thread | T1 和 T2 共用 counter，初始值為 0 |
| LOAD / ADD / STORE | 可自行選擇 Thread 逐步操作，顯示其暫存器及共享值 |
| No Lock | 模擬未使用同步機制時的交錯執行與 Lost Update |
| Mutex | 一個 Thread 進入臨界區後，另一個 Thread 必須等待至 STORE 完成、釋放鎖 |
| 完整執行紀錄 | 顯示執行步驟、Thread、操作、Register、Counter |
| 示範與自動執行 | 一鍵重現 Lost Update、正確的 Mutex 更新，或自動完成執行 |
| 結果提示 | 兩個 Thread 完成時顯示正確結果或 Lost Update |

### Task 3 — Page Replacement（頁面置換）

| 已實作功能 | 說明 |
|---|---|
| 自訂 Reference String | 以逗號或空白輸入最多 40 筆非負整數頁面編號 |
| 自訂 Frame 數量 | 支援 1–8 個頁框 |
| FIFO | 置換最早載入記憶體的頁面，Hit 不變更載入順序 |
| LRU | 置換最久未被存取的頁面，每次存取都更新最近使用紀錄 |
| Frame Timeline | 以表格呈現每次存取後的 Frame 內容，以及 Hit / Fault |
| 統計 | Page Hit、Page Fault、Hit Rate |
| 逐步模擬 | 從頭開始、下一步或執行全部，顯示最新一次存取的置換原因 |
| 策略比較 | 同一組序列與 Frame 數量下比較 FIFO 和 LRU 的總 Page Fault |

## 3. 各模擬器的操作方式

### 3.1 CPU Scheduling

1. 從側邊選單進入 **CPU Scheduling**，亦可從 `task1/index.html` 直接進入。
2. 使用「＋ Process」新增程序，或點擊「×」移除程序。
3. 在 Arrival 和 Burst 欄位輸入各程序的抵達時間與執行時間（Arrival 0–50，Burst 1–30）。
4. 選擇 FCFS、SJF 或 RR；若選 RR，再設定 Time Quantum（1–30）。
5. 點擊「執行模擬」，觀察 Execution Timeline、等待時間、周轉時間與 CPU Utilization。
6. 使用 Algorithm Comparison 比較不同排程策略；按「重設」回復初始參數。

### 3.2 Process Synchronization

1. 進入 **Process Synchronization** 或 `task2/index.html`。
2. 選擇 No Lock 或 Mutex；切換模式會重新初始化 counter 與兩個 Thread。
3. 在 Thread 1 / Thread 2 面板選擇要執行的 LOAD、ADD 或 STORE。
4. 檢查各 Thread 的 Register、Shared Counter 及 Execution Trace。
5. 使用預設案例「重現 Lost Update（無鎖）」或「正確更新（Mutex）」比較兩種結果。
6. 在 Mutex 模式下，觀察另一 Thread 的按鈕被停用並顯示等待 Mutex，直到持鎖者釋放鎖。使用「重設」可以重新進行實驗。

### 3.3 Page Replacement

1. 進入 **Page Replacement** 或 `task3/index.html`。
2. 輸入 Reference String，例如 `1,2,3,1,4,1`，並設定 Frame 數量。
3. 選擇 FIFO 或 LRU。
4. 點擊「執行全部」查看完整結果，或點擊「從頭播放」後依序按「下一步」觀察每次存取。
5. 查看 Frame Timeline：H 表示 Hit，F 表示 Fault；下方顯示最新一次存取結果、是否置換與被置換頁面。
6. 比較 Page Hit、Page Fault、Hit Rate 與 Policy Comparison，也可以直接載入 Belady 異常案例。

## 4. 自行增加的創意功能

### 4.1 OS 專屬智慧實驗助理（AI Agent Demo）

我希望網站不只是一個模擬器，也能協助使用者理解為什麼得到某個結果，因此新增獨立的 AI Agent 頁面以及三個模擬器內的分析入口。

助理分為四種操作模式：

| 模式 | 功能與提問範例 |
|---|---|
| Ask | 知識問答，例如「FCFS、SJF、RR 有什麼差異？」 |
| Analyze | 讀取當前模擬狀態，分析等待時間、Page Fault 與 Thread 執行紀錄 |
| Experiment | 比較 RR 不同 Time Quantum，提供經驗證的 FIFO / LRU 差異案例與 Belady 異常反例 |
| Control | 理解特定指令後，切換 CPU 排程與 Quantum、重現 Lost Update，或載入 Belady 案例 |

其他創意設計：

- **Live Context：** 顯示三個模擬器的當前演算法、程序數量、平均等待時間、Counter 和缺頁次數。助理直接讀取 JavaScript 變數與計算結果，而不是自行猜測。
- **Algorithm Advisor：** 使用相同輸入比較 FCFS、SJF、RR 的數據，指出當前輸入下平均等待時間最低的策略。
- **Race Condition Detective：** 讀取 Thread 的完整執行紀錄，解釋 Lost Update 與 Mutex 如何避免更新被覆寫。
- **What-If 分析：** 針對 RR 時間片或指定 Frame 數量，使用相同資料重新計算結果，協助觀察參數改變的影響。
- **Counterexample Finder：** 提供 FIFO 與 LRU 缺頁差異案例，以及 Belady's Anomaly（在 FIFO 下增加 Frame 數量，Page Fault 反而增加）的經典反例，再以模擬器驗證。
- **自然語言操作：** 可輸入「切換 CPU 到 RR，Quantum 2」、「重現 Lost Update」、「載入 Belady 案例」等支援的文字指令，直接更改對應模擬器的狀態。

**實作範圍：** 目前是本機規則式 Agent Demo，透過關鍵字匹配、固定案例與確定性 JavaScript 函式實現結果分析及有限的操作控制；沒有串接 OpenAI API 或其他大型語言模型，也不是通用自然語言對話系統。使用者可以免費操作，不需要 API Key 或登入 AI 服務。未支援的指令會顯示可使用的範例。此架構將文字解釋與實際演算法計算分離，減少數字被猜測的可能性。

### 4.2 Deadlock 隱藏彩蛋

我希望加入一個與作業系統課程有關的小挑戰，因此將彩蛋入口藏在網站右下方的 **Secret challenge**。

- 題目為「下列哪一個情況會形成 Deadlock？」
- 提供四張 Wait-for Graph，假設每種資源只有一個實例。只有其中一張形成循環等待：P1 等待 P2、P2 等待 P3、P3 又等待 P1。
- 使用單選題與圖形化箭頭，讓使用者透過圖形理解 Deadlock 的 Circular Wait 條件。
- 答錯顯示幽默提示「這個都不會？去重修 OS 😂　再試一次！」，允許重新作答。
- 答對後解鎖獨立的感謝頁，解釋正確答案，顯示根據提供照片所生成的徐家銘老師 OS／計算機概論教學情境插畫，以及對老師的感謝文字。
- 感謝頁可返回實驗室或重新挑戰。

這個彩蛋兼具複習、互動與趣味性，讓學習不只是完成指定功能，也能以自己的方式表達對老師教學的感謝。

### 4.3 統一視覺化實驗介面

將三個任務與 AI Agent 放在同一操作平台，採用統一的分頁、指標卡片、彩色圖表及響應式版面。使用者切換分頁時可以保留目前實驗狀態（重新整理網頁會回復初始值）。這種設計讓不同章節可以用相同的操作習慣進行實驗。

## 5. 測試紀錄

以下預期結果先依各演算法規則手算，實際結果則以本專題的 JavaScript 函式進行自動化測試。測試日期：2026-12-29。可使用 Node.js 執行：

```bash
node tests/test-simulators.js
```

完整輸出請見 [tests/results.txt](tests/results.txt)。另已在原始網站 Demo 實際操作 RR 切換、Lost Update、Belady 案例、Agent 資料分析與彩蛋的答對／答錯流程。

### 5.1 CPU Scheduling — 測試組 1：不同抵達時間

輸入：

| Process | Arrival Time | Burst Time |
|---|---:|---:|
| P1 | 0 | 5 |
| P2 | 1 | 3 |
| P3 | 2 | 2 |

RR Time Quantum = 2。各欄等待時間依序為 P1、P2、P3。

| 演算法 | 預期結果（等待時間／平均等待） | 實際結果（等待時間／平均等待） | 判定 |
|---|---|---|---|
| FCFS | 0, 4, 6 / 3.33 | 0, 4, 6 / 3.33 | PASS |
| SJF | 0, 6, 3 / 3.00 | 0, 6, 3 / 3.00 | PASS |
| RR | 5, 5, 2 / 4.00 | 5, 5, 2 / 4.00 | PASS |

預期／實際 CPU Utilization 皆為 100%。

實際 Gantt Chart 執行序列：

- FCFS：P1 (0–5) → P2 (5–8) → P3 (8–10)
- SJF：P1 (0–5) → P3 (5–7) → P2 (7–10)
- RR：P1 (0–2) → P2 (2–4) → P3 (4–6) → P1 (6–8) → P2 (8–9) → P1 (9–10)

**結論：** 在本組資料及 RR 時間片為 2 的條件下，SJF 的平均等待時間最低，但不代表它在所有抵達情境中都一定最佳。

### 5.2 CPU Scheduling — 測試組 2：CPU Idle 與同時抵達

| Process | Arrival Time | Burst Time |
|---|---:|---:|
| P1 | 2 | 4 |
| P2 | 2 | 1 |
| P3 | 4 | 2 |

RR Time Quantum = 2；三個演算法的預期 CPU 利用率均為 7/9 × 100% = 77.78%。

| 演算法 | 預期等待時間／平均等待 | 實際等待時間／平均等待 | 預期／實際 CPU 利用率 | 判定 |
|---|---|---|---|---|
| FCFS | 0, 4, 3 / 2.33 | 0, 4, 3 / 2.33 | 77.78% / 77.78% | PASS |
| SJF | 1, 0, 3 / 1.33 | 1, 0, 3 / 1.33 | 77.78% / 77.78% | PASS |
| RR | 3, 2, 1 / 2.00 | 3, 2, 1 / 2.00 | 77.78% / 77.78% | PASS |

- FCFS：Idle (0–2) → P1 (2–6) → P2 (6–7) → P3 (7–9)
- SJF：Idle (0–2) → P2 (2–3) → P1 (3–7) → P3 (7–9)
- RR：Idle (0–2) → P1 (2–4) → P2 (4–5) → P3 (5–7) → P1 (7–9)

**結論：** 模擬器能正確處理 CPU 空閒、同時抵達與非搶先式 SJF 的選擇規則。

### 5.3 Process Synchronization — 三組測試

每個 Thread 均執行一次 LOAD、ADD、STORE，初始 Counter = 0。

| 測試 | 輸入／操作順序 | 預期結果 | 實際結果 | 判定 |
|---|---|---|---|---|
| SYNC-1 無鎖交錯 | T1 LOAD → T2 LOAD → T1 ADD → T2 ADD → T1 STORE → T2 STORE | Counter = 1，Lost Update | Counter = 1，兩個 Register 都為 1 | PASS |
| SYNC-2 Mutex | T1 LOAD；嘗試 T2 LOAD；T1 ADD → STORE；T2 LOAD → ADD → STORE | T2 首次 LOAD 被阻擋，Counter = 2 | 確認阻擋，Counter = 2，Mutex 已釋放 | PASS |
| SYNC-3 無鎖順序執行 | T1 LOAD → ADD → STORE；T2 LOAD → ADD → STORE | Counter = 2 | Counter = 2 | PASS |

實際 Counter 變化：

- SYNC-1：0 → 0 → 0 → 0 → 1 → 1。
- SYNC-2：0 → 0 → 1 → 1 → 1 → 2（被阻擋的嘗試不計入成功步驟）。

**結論：** 無鎖並不一定發生 Lost Update，而是取決於交錯順序；Mutex 可以保護整段臨界區，使兩次更新正確完成。

### 5.4 Page Replacement — 測試組 1：FIFO 與 LRU 的差異

Reference String = `1, 2, 3, 1, 4, 1`，Frame = 3。

| 演算法 | 預期 Hit / Fault | 實際 Hit / Fault | 實際 Hit / Fault 時序 | 判定 |
|---|---:|---:|---|---|
| FIFO | 1 / 5 | 1 / 5 | F F F H F F | PASS |
| LRU | 2 / 4 | 2 / 4 | F F F H F H | PASS |

**結論：** 第四步存取 Page 1 時，FIFO 不調整載入順序，而 LRU 會更新最近使用紀錄。因此加入 Page 4 時 FIFO 置換 Page 1，LRU 則保留 Page 1 並在最後一次存取命中。

### 5.5 Page Replacement — 測試組 2：Belady's Anomaly

Reference String = `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5`，比較 3 與 4 個 Frame。

| 演算法 | Frame | 預期 Hit / Fault | 實際 Hit / Fault | 判定 |
|---|---:|---:|---:|---|
| FIFO | 3 | 3 / 9 | 3 / 9 | PASS |
| FIFO | 4 | 2 / 10 | 2 / 10 | PASS |
| LRU | 3 | 2 / 10 | 2 / 10 | PASS |
| LRU | 4 | 4 / 8 | 4 / 8 | PASS |

**結論：** FIFO 在本組案例中增加 Frame 後，Page Fault 反而由 9 增至 10，重現 Belady 異常；LRU 在相同案例則由 10 降至 8。

### 5.6 創意功能測試

| 測試項目 | 輸入 | 預期結果 | 實際結果 | 判定 |
|---|---|---|---|---|
| Agent 資料查詢 | 比較目前 CPU 排程結果（第 1 組資料） | FCFS 3.33 / SJF 3.00 / RR 4.00 | 回傳相同數值與最低等待策略 | PASS（自動化） |
| Agent 操作 | 切換 CPU 到 RR，Quantum 3 | CPU 策略為 RR、q=3 | RR、q=3 | PASS（自動化） |
| Agent 呼叫同步模擬 | 重現 Lost Update | Counter = 1 | Counter = 1 | PASS（自動化） |
| Agent 反例分析 | 尋找 Belady 反例並解釋；載入 Belady 案例 | FIFO 3/4 Frames 分別為 9/10 Fault；載入資料 | 9/10 Fault，載入後 3 Frames、FIFO | PASS（自動化） |
| 彩蛋答錯 | 選擇不形成循環的 A，確認答案 | 顯示吐槽提示，不顯示感謝頁 | 顯示預期提示，可再作答 | PASS（原 Demo 瀏覽器） |
| 彩蛋答對 | 選擇形成循環的 B，確認答案 | 解鎖感謝頁、插畫和答案解析 | 感謝頁與 AI 插畫正確顯示 | PASS（原 Demo 瀏覽器） |
| 返回實驗室 | 點擊返回實驗室 | 顯示原模擬器 | 返回 CPU Scheduling | PASS（原 Demo 瀏覽器） |

## 6. AI 使用說明

使用工具：

- **ChatGPT：** 協助理解專題規格、建立網站初始架構、撰寫 HTML / CSS / JavaScript、完成核心互動功能、整理實驗及 README，並協助依不同階段整理 Git 版本。
- **ChatGPT 圖像生成：** 根據提供的老師照片，轉換為作業系統與計算機概論教學情境插畫，用於答對隱藏彩蛋後的感謝頁。

我的修改與驗證：

- 我自行修改 GPT 最初提供的專題方案，因為部分內容不符合專題需求。
- 我重新規劃了分頁結構，讓 CPU Scheduling、Process Synchronization、Page Replacement 與 AI Agent 成為獨立的操作區域。
- 我提出將 AI Agent 與課程中的 OS 概念結合，並增加可讀取目前模擬器資料、分析結果、控制實驗等創意設計。
- 我設計了與 Deadlock 有關的隱藏單選題、答錯提示及答對後感謝老師的彩蛋，並提供原始照片作為 AI 插畫參考。
- 我驗證了網站功能的實用性。ChatGPT 另外協助執行可重複的程式測試，將預期結果與實際結果逐一比較；相關測試程式與輸出皆保留在專題內。

AI 在本專題扮演開發輔助工具的角色，並未取代對作業系統原理及模擬結果的驗證。網站裡的 Agent 是規則式 Demo，與開發時使用的 ChatGPT 不同。

## 7. 參考資料與外部程式碼

- 課程提供的《OS_彈性學習_GitHub創意模擬器》專題說明 PDF：作為三個任務與功能規格的依據。
- 課程所列 NITK OS Simulator v2：僅為課程規格提供的設計參考名稱；本專題未直接複製其網站或外部原始碼。
- ChatGPT：協助原創網站程式、演算法解釋、實驗測試，以及 AI 插畫；使用情形已在第 6 節說明。
- 教師原始照片由專題作者提供，僅使用其 AI 轉化教學情境插畫於彩蛋；插畫不是實際課堂照片。

## 8. 開發紀錄與版本說明

為展示各階段的功能進展，將現有 Demo 依據其功能演進重新整理成三個獨立且可運作的 Git Commit，並以實際整理日期提交，沒有將 Commit 時間回填成較早日期。

1. 基礎版本：三項 OS 模擬器與視覺化操作。
2. Agent 版本：新增 OS 專屬本機規則式助理與各分頁分析入口。
3. 最終版本：新增 Deadlock 彩蛋、老師感謝頁、AI 插畫、完整報告與測試紀錄。

## 9. 本機執行

不須安裝套件即可開啟根目錄的 `index.html`，或透過本機伺服器測試：

```bash
python -m http.server 8000
```

開啟 http://localhost:8000/ 即可操作。

本專題使用純靜態頁面，可部署至 GitHub Pages 的 main 分支根目錄。
