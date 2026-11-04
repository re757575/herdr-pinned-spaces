# Pinned

和內建 `main` 一樣的雙欄視窗，多了「釘選 space」：左側 spaces 清單中，被釘選的 space 名稱旁有一顆圖釘；被釘選的 space 擋掉會讓整個 space 消失的關閉操作（`cmd-w`、右鍵 Close、指令面板的關閉項目）。釘選用右鍵選單或 `cmd-shift-k` 切換。它是防誤觸，不是鎖。

![Pinned](preview.png)

> `preview.png` 是 herdr-app 的實際截圖（已裁切），使用中性名稱的示範 space，拍攝時側邊欄只列出示範 space、agents 清單已隱藏以免顯示個人資料。`layouts/pinned.svg` 是設定畫面用的示意圖，不是截圖。

基準版本：herdr-app **0.1.12**。

**What you see:**

和內建 `main` layout 完全相同，只有 spaces 清單不同。從左到右：

- 左側欄（268px，可拖曳 44–480px，背景 `chrome`）：上方 46px 的 `workspace-chrome` 標題列；中間 spaces 清單與 agents 清單各佔一半高度（各至少 90px）；底部 69px 的 `workspace-chrome` footer。
- 右側：上方 42px 的分頁列（`tabs`）；中間是目前分頁的終端機（每個 pane 是帶 header 的圓角卡片）；右側有 368px 的 Files／Changes 面板，預設隱藏；底部 28px 的狀態列。
- spaces 清單每列：18px 的彩色方塊（space 名稱首字；worktree 子列改顯示分支圖示）、名稱，**名稱後面緊接一顆 12px 的圖釘（`pin.svg`，accent 色），只有已釘選的 space 才有**。
- 側欄窄於 160px 時改畫窄條（編號加狀態字元），已釘選的 space 在編號後面有一顆 9px 的圖釘。
- 狀態列右下角顯示指令面板的快捷鍵與「commands」字樣，例如 `⌘⇧P  commands`。

**How it behaves:**

- agents 清單、agent 狀態（working、blocked、done、idle）的顯示與內建 `main` 完全相同；spaces 清單本身不顯示 agent 狀態，這點沒有改。
- space 上按右鍵：選單是 Rename、**Pin space**（已釘選時為 **Unpin space**，圖示換成斜線圖釘）、（git repo 才有的 worktree 項目）、Close。**已釘選的 space 沒有 Close。** 點 Pin／Unpin 立即切換，圖釘即時出現或消失，不跳確認。
- `cmd-shift-k`：切換目前 space 的釘選，右上角跳出「已釘選」或「已取消釘選」的通知。
- `cmd-w`：關目前的 tab。**目前 space 已釘選且只剩最後一個 tab 時不關**，改跳警告通知「Space 已釘選」；已釘選但還有其他 tab 時照常關。
- `cmd-shift-p`（或點狀態列右下角）：開指令面板，行為與原生面板相同（模糊搜尋、↑↓、Enter、Esc），差別只在目前 space 已釘選時：不列 Close space；只剩最後一個 tab 時不列 Close tab；只剩最後一個 tab 且該 tab 只剩一個 pane 時不列 Close pane。
- 釘選清單只有一份，所有元件共用，改了其中一處其他處立即跟著變。

**Built from:**

釘選清單存在共用狀態 `shared("pinnedSpaces")`：space id 的陣列。所有元件都用這個 key 讀寫（`setShared("pinnedSpaces", …)`），改了會讓所有 mod 重新渲染。

*Layout* `layouts/pinned.json`：`herdr-app do layout.clone '{"name":"main","as":"pinned"}'` 複製 `main`，只改兩處：`spaces` 區塊的 `content.mod` 由 `spaces` 改成 `pinned-spaces`；`status` 區塊的 `content.mod` 由 `workspace-status` 改成 `pinned-status`。根節點加 `"preview": "layouts/pinned.svg"`。其他區塊（`brand`、`agents`、`tabs`、`main`、`files`、`changes`、`workspace-chrome` footer）維持內建的 mod。

*Mods*（全放 `mods/`，每個都要通過 `herdr-app check`）：

| 資料夾 | 來源 | 作法 |
| --- | --- | --- |
| `pinned-spaces` | `herdr-app do mod.clone '{"name":"spaces","as":"pinned-spaces"}'` | 三處修改，見下 |
| `pinned-menu` | `mod.clone` 複製 `menu` | 見下 |
| `pinned-status` | `mod.clone` 複製 `workspace-status` | 兩處修改，見下 |
| `pinned-palette` | 把 `~/.config/herdr-app/frame/palette/` 的 `main.js` 複製過來（`frame/` 下的不能 `mod.clone`） | 見下，另需 `mod.json` |
| `pinned-guard` | 全新 | 接管 `cmd-w` |
| `pinned-toggle` | 全新 | 接管 `cmd-shift-k` |

**`pinned-spaces`**（複製自 `spaces`）：
1. `menu(w)` 裡 `openOverlay({ mod: "menu", … })` 的 `mod` 改成 `"pinned-menu"`。
2. `row()` 中名稱那個 `div`（`.child(div()…child(w.name))`）之後、`gitTail` 之前，加：

   ```js
   .when((shared("pinnedSpaces") ?? []).includes(w.id), el => el.child(svg("mods/workspace-chrome/pin.svg").size(12).flex_none().text_color(t.accent)))
   ```
3. `compact()` 中編號的 `div` 之後、狀態字元之前，加同一段但 `.size(9)`。

**`pinned-menu`**（複製自 `menu`）：
1. 從 `herdr` 多 import `shared`、`setShared`；檔案頂端加 `isPinned(id)`（讀清單）與 `setPinned(id, pinned)`（去重後寫回清單）。
2. `items()` 的 `case "space"`：`Rename` 之後插入 `isPinned(tg.id) ? ["Unpin space", "space.pin", { id: tg.id, pinned: false }] : ["Pin space", "space.pin", { id: tg.id, pinned: true }]`；最後的 Close 改成 `...(isPinned(tg.id) ? [] : [["Close", "space.close", { id: tg.id }]])`。
3. `menuIcon(command, args)` 多收 `args`，`command === "space.pin"` 時回傳 `mods/workspace-chrome/${args.pinned ? "pin" : "pin-off"}.svg`；`render()` 呼叫處改傳 `(it[1], it[2])`。
4. `choose()` 最前面加：`if (it[1] === "space.pin") setPinned(it[2].id, it[2].pinned);`，原本的 `if (it[1] === "worktree")` 改成 `else if`。`"space.pin"` 不是 herdr 指令，由本 mod 自己處理。

**`pinned-status`**（複製自 `workspace-status`）：`hint()` 找按鍵的條件 `k.action === "app.palette"` 改成 `"mod.open:pinned-palette"`；點擊的 `run("app.palette")` 改成 `run("mod.open", { name: "pinned-palette" })`。

**`pinned-palette`**（複製自 `frame/palette/main.js`）：
1. 從 `herdr` 多 import `spaces`。
2. 檔案頂端加：

   ```js
   function hiddenForPinned() {
     const sp = spaces().find((s) => s.active);
     if (!sp || !(shared("pinnedSpaces") ?? []).includes(sp.id)) return () => false;
     const lastTab = sp.tabs.length <= 1;
     const tab = sp.tabs.find((t) => t.active);
     const lastPane = lastTab && (tab?.panes ?? 1) <= 1;
     return (name) => name === "space.close" || (name === "tab.close" && lastTab) || (name === "pane.close" && lastPane);
   }
   ```
3. `entries()` 結尾的 `return list.map(…)` 改成先過濾：`const hidden = hiddenForPinned(); return list.filter((e) => !hidden(e.name)).map(…)`。
4. `mod.json`：`{ "place": "none", "title": "Command palette", "overlay": { "kind": "popup", "at": "top", "offset": 40, "width": 640, "height": 0.85 } }`。原生 `app.palette` 的尺寸寫在 binary 裡，用 `mod.open` 開時要由 `mod.json` 描述。

**`pinned-guard`**（`mod.json`：`{ "place": "none", "overlay": { "width": 1, "height": 1 } }`）：`View` 的 `init(_props, cx)` 裡用 `cx.spawn(async (cx) => { … })`：取 `spaces().find(s => s.active)`，判斷是否在 `shared("pinnedSpaces")`；先 `closeOverlay(props().overlay)`；若已釘選且 `sp.tabs.length <= 1` 就 `notify({ title: "Space 已釘選", body: …, level: "warning", timeout: 2500 })`，否則 `run("tab.close", {})`。`render()` 回傳空的 `div()`。

**`pinned-toggle`**（`mod.json` 同上）：同樣在 `init` 的 `cx.spawn` 裡：取目前 space，先 `closeOverlay`，然後切換它在 `pinnedSpaces` 中的有無，再 `notify` 一則 info 通知。`render()` 回傳空的 `div()`。

*按鍵* `keys.json`（`global` 區段，合併進使用者的）：

| 按鍵 | 值 |
| --- | --- |
| `cmd-w` | `mod.open:pinned-guard` |
| `cmd-shift-k` | `mod.open:pinned-toggle` |
| `cmd-shift-p` | `mod.open:pinned-palette` |

*內建元件與資產*：`workspace-chrome`（標題列、footer，以及 `pin.svg`、`pin-off.svg`、`branch.svg` 等圖示）、`agents`、`tabs`、`pane`、`files`、`changes`、`worktree`（右鍵選單的 worktree 項目開啟）、`prompt`（指令面板的 Duplicate mod）。

*herdr 函式與指令*：`spaces()`、`shared()`、`setShared()`、`run()`、`notify()`、`openOverlay()`、`closeOverlay()`、`props()`、`keys()`；指令 `tab.close`、`mod.open`。

*會執行的程式與讀取的檔案*（安裝前必須告知使用者）：複製自內建的 `pinned-spaces` 與 `pinned-menu` 會透過 `exec` 對各 space 所在資料夾執行 `git`（`status --porcelain=v2`、`rev-parse`，用來顯示分支、ahead／behind 與判斷 worktree），`pinned-spaces` 另用 `hc` 查詢與重新連線其他機器（例如 `hc machine ls --json`），並用 `watchFolder` 監看 space 的 repo 資料夾。這些行為和內建 `spaces`／`menu` 相同，本 layout 沒有新增。**沒有任何元件連網**（沒有 `fetch`）；`pinned-guard`、`pinned-toggle`、`pinned-palette`、`pinned-status` 不執行任何程式。

*美術*：`layouts/pinned.svg`（320×200 的示意圖，深色背景、左側欄四個 space 其中兩個帶圖釘）；`preview.png`（1800×1000）是 herdr-app 0.1.12 在 `pinned` layout 下的截圖，裁成左上角：側欄有四個示範 space（`api-server`、`web-app`、`docs`、`scratch`），前兩個已釘選，目前顯示 `api-server`，終端機提示字元為 `$`。

**Watch out:**

- **`keys.json` 的 `<mod>.<command>` 只送到畫面上已顯示的 mod**，而內建 layout 唯讀，沒辦法放常駐 mod，所以 `cmd-w` 與 `cmd-shift-k` 一定要用 `mod.open:<mod>` 臨時開一個 overlay，由 mod 在 `init` 裡完成工作並立刻關閉自己。`pinned-guard`、`pinned-toggle` 的 overlay 尺寸設成 1×1 並讓 `render()` 回傳空元素，避免閃出畫面。
- 三個按鍵可能與使用者既有的綁定衝突（尤其 `cmd-w` 預設是 `tab.close`、`cmd-shift-p` 預設是 `app.palette`）：合併 `keys.json` 時要先問，不要直接覆蓋。
- 圖釘與選單圖示用的是內建 `workspace-chrome` 的 `pin.svg`、`pin-off.svg`；若使用者的 herdr-app 版本沒有這兩個檔，圖示會缺。
- `pinned-palette` 是 `frame/palette` 的複本，那個檔案每次啟動由 app 重寫，所以必須另存；app 更新了面板（新指令、新版面）不會自動帶進來，要重新複製再套一次修改。
- 釘選清單以 space id 記錄；重啟 herdr-app 後 id 是否不變**尚未驗證**。
- 只擋「使用者操作」的路徑。擋不住：`herdr-app do space.close`、`herdr-app do app.palette`、`terminals` layout 的工具列面板按鈕。tab 列上的 × 是否繞過 `pinned-guard`，**尚未驗證**。
- `herdr-app check` 只檢查初始畫面，不會跑按鍵與點擊的邏輯，所以「Done when」裡的互動項目要在 app 裡手動做。
- 對 repo 內的 mod 資料夾跑 `check` 會自動寫入 `gpui-kit.d.ts` 與 `jsconfig.json`，不要把它們放進分享的套件。
- 複製品基準是 0.1.12；其他版本的內建 `spaces`、`menu`、`workspace-status`、`frame/palette` 可能不同，請重新 `mod.clone` 後照上面的修改重做，不要直接複製這裡的檔案。

**Done when:**

1. 六個 mod（`pinned-spaces`、`pinned-menu`、`pinned-status`、`pinned-palette`、`pinned-guard`、`pinned-toggle`）各自 `herdr-app check mods/<name>` 通過，`herdr-app status` 的 `errors` 是空陣列。
2. `herdr-app do layout.switch '{"name":"pinned"}'` 之後，視窗外觀與內建 `main` 一致，spaces 清單正常顯示。
3. 按 `cmd-shift-k`：目前 space 名稱旁出現圖釘並跳「已釘選」通知，`shared.json` 的 `pinnedSpaces` 含該 space 的 id；再按一次圖釘消失，id 從陣列移除。
4. 右鍵未釘選的 space：選單含 Pin space 與 Close。右鍵已釘選的 space：含 Unpin space，**不含 Close**。點 Pin space 後圖釘立即出現。
5. 已釘選且只有一個 tab 的 space 按 `cmd-w`：tab 與 space 都還在，跳「Space 已釘選」警告。未釘選的 space 按 `cmd-w`：tab 被關掉。
6. 已釘選且有兩個以上 tab 的 space 按 `cmd-w`：關掉目前的 tab，space 還在。
7. 對已釘選的 space 按 `cmd-shift-p` 輸入 `close`：沒有 Close space；只剩一個 tab 時也沒有 Close tab。對未釘選的 space 輸入 `close`：有 Close space 與 Close tab。
8. 狀態列右下角顯示 `pinned-palette` 綁定的按鍵（例如 `⌘⇧P  commands`），點擊後開出的是 `pinned-palette`。
9. 把側欄拖窄到小於 160px：已釘選的 space 在編號後有較小的圖釘。
