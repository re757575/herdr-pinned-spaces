# Pinned：herdr-app 的釘選 space

為 [herdr-app](https://herdr.dev) 加上「釘選 space」：被釘選的 space 在側邊欄名稱旁顯示圖釘，並且擋掉會讓整個 space 消失的關閉操作，避免誤按 `cmd-w` 或從選單、指令面板關掉。

![Pinned](preview.png)

> 上圖是 herdr-app 的實際截圖（已裁切），使用示範用的 space 名稱（`api-server`、`web-app`、`docs`、`scratch`），其中 `api-server` 與 `web-app` 已釘選。為了不顯示個人資料，拍攝時側邊欄只列出這四個示範 space，並隱藏了 agents 清單；這不影響本套件的行為。

herdr-app 沒有內建這個功能：內建的 `terminal.pin` 只能釘選 agent，`space.close` 也沒有鎖定的參數。這個套件是一個 layout 加七個 mod，其中五個是複製內建元件後修改的。另外附帶一個方便操作 agent 的小功能：在 agents 清單上按右鍵，可以複製該 agent 的 terminal ID、`hc send` 指令或 Claude Code 的 session ID。

## 使用

| 操作 | 效果 |
| --- | --- |
| space 上按右鍵 → Pin space／Unpin space | 切換釘選；已釘選的 space 選單不顯示 Close |
| `cmd-shift-k` | 切換目前 space 的釘選，會跳通知 |
| `cmd-w` | 一般 space 照常關 tab；已釘選的 space 只剩最後一個 tab 時擋下並跳警告 |
| `cmd-shift-p` | 指令面板：已釘選的 space 不顯示 Close space，只剩最後一個 tab／pane 時也不顯示 Close tab／Close pane |
| agents 清單的 agent 上按右鍵 | 選單顯示該 agent 的 terminal ID（`HC_TERMINAL_ID`），可複製 ID、`hc send <ID> `（結尾有空格，貼上後直接打字）或該 agent 正在跑的 Claude Code session ID |

## 安裝

### 請 agent 安裝

把這個 repo 的網址（或 herdr.dev 上的頁面）給你的 agent，請它依 herdr-app 的 `AGENTS.md` 中「Layouts and mods other people made」的步驟安裝。agent 會讀 `RECIPE.md`、告知下面「會做什麼」的內容，複製檔案、遇到同名時改名、合併按鍵，並跑 `herdr-app check`。

### 手動安裝

需求：herdr-app 0.1.21。**不要覆蓋既有檔案**：先確認下面這些名稱在你的資料夾裡不存在。

```sh
cd <這個 repo>
cp layouts/pinned.json layouts/pinned.svg ~/.config/herdr-app/layouts/
cp -R mods/pinned-agents mods/pinned-guard mods/pinned-menu mods/pinned-palette \
      mods/pinned-spaces mods/pinned-status mods/pinned-toggle ~/.config/herdr-app/mods/
```

接著把 `keys.json` 的三筆加進 `~/.config/herdr-app/keys.json` 的 `"global"`。`cmd-w` 與 `cmd-shift-p` 預設已有綁定（`tab.close`、`app.palette`），要換成這個套件的版本才有效；若你已改過，請自行決定是否覆蓋。

```json
"cmd-w": "mod.open:pinned-guard",
"cmd-shift-k": "mod.open:pinned-toggle",
"cmd-shift-p": "mod.open:pinned-palette"
```

最後檢查並切換 layout（也可以按 `cmd-shift-l`）：

```sh
for m in pinned-agents pinned-guard pinned-menu pinned-palette pinned-spaces pinned-status pinned-toggle; do
  herdr-app check ~/.config/herdr-app/mods/$m
done
herdr-app do layout.switch '{"name":"pinned"}'
```

安裝後不會自動切換 layout，你原本的 layout 不受影響。

## 會做什麼

安裝前請先知道：

- `pinned-spaces` 與 `pinned-menu` 是內建 `spaces`、`menu` 的複製品，行為相同：透過 `exec` 對各 space 的資料夾執行 `git`（`status`、`rev-parse`），並用 `watchFolder` 監看 repo 資料夾；`pinned-spaces` 另用 `hc` 查詢與重新連線其他機器。這些不是這個套件新增的，但仍會在你的機器上執行。
- `pinned-agents` 是內建 `agents` 的複製品。右鍵選單打開時，會用 `hc get` 查出該 agent 前景程式的 pid，再讀取 Claude Code 寫的 `~/.claude/sessions/<pid>.json` 取出 session ID；其他機器上的 agent 則透過 herdr-core 在那台機器執行 `cat` 讀同一個檔案。只讀不寫，也只在你按右鍵時執行。
- **沒有任何元件連網。** `pinned-guard`、`pinned-toggle`、`pinned-palette`、`pinned-status` 不執行任何程式。
- 釘選清單存在 herdr-app 的共用狀態 `shared("pinnedSpaces")`（`shared.json`），以 space id 記錄。

## 限制

- 只擋「使用者操作」的路徑：`cmd-w`、右鍵選單、`cmd-shift-p` 與狀態列的面板入口。`herdr-app do space.close`、`herdr-app do app.palette`、`terminals` layout 工具列的面板按鈕都擋不住。**這是防誤觸，不是真正的鎖。**
- 已釘選但還有多個 tab 的 space，`cmd-w` 仍可關掉其中一個 tab，只擋會讓整個 space 消失的最後一個。
- 釘選以 space id 記錄；重啟 herdr-app 後 id 是否不變，尚未驗證。tab 列上的 × 是否繞過守門員，也尚未驗證。
- 複製品不會跟著 app 更新：`pinned-spaces`、`pinned-menu`、`pinned-status`、`pinned-palette` 以 herdr-app **0.1.12** 為基準（在 0.1.21 上仍可使用），`pinned-agents` 以 **0.1.21** 為基準。
- `~/.claude/sessions/<pid>.json` 是 Claude Code 的內部檔案，Claude Code 改版後「複製 Claude session ID」可能失效；選單會顯示「不是 Claude Code」。其他版本請照 [`RECIPE.md`](RECIPE.md) 重新複製與修改，不要直接複製這裡的檔案。

## 內容

| 路徑 | 說明 |
| --- | --- |
| `layouts/pinned.json` | 複製自 `main`，改用 `pinned-spaces`、`pinned-agents`、`pinned-status` |
| `layouts/pinned.svg` | 設定畫面顯示的縮圖（示意圖） |
| `mods/pinned-spaces/` | 複製自 `spaces`：名稱旁的圖釘，右鍵改開 `pinned-menu` |
| `mods/pinned-menu/` | 複製自 `menu`：Pin／Unpin，已釘選時隱藏 Close |
| `mods/pinned-agents/` | 複製自 `agents`：右鍵 agent 複製 terminal ID、`hc send` 指令或 Claude session ID |
| `mods/pinned-palette/` | 複製自 `frame/palette`：過濾會關掉已釘選 space 的項目 |
| `mods/pinned-status/` | 複製自 `workspace-status`：指令面板入口改走 `pinned-palette` |
| `mods/pinned-guard/` | 接管 `cmd-w` |
| `mods/pinned-toggle/` | 接管 `cmd-shift-k` |
| `keys.json` | 要合併的三個按鍵 |
| `RECIPE.md` | 從零重建的說明，也是各複製品相對原版改動的完整記錄 |
| `LICENSE`、`NOTICE` | Apache License 2.0 全文，以及內建元件修改版複本的來源與修改聲明 |

## 移除

刪除 `~/.config/herdr-app/mods/` 下七個 `pinned-*` 資料夾與 `layouts/pinned.json`、`layouts/pinned.svg`，把 `keys.json` 的三筆改回原值（`cmd-w` → `tab.close`、`cmd-shift-p` → `app.palette`，`cmd-shift-k` 刪除），再按 `cmd-shift-l` 切回內建的 `main`。

## 授權

本套件以 [Apache License 2.0](LICENSE) 授權。

- **內含 herdr-app 內建檔案的修改版複本。** `pinned-spaces`、`pinned-menu`、`pinned-status`、`pinned-palette` 與 `layouts/pinned.json` 是 herdr-app 0.1.12 內建的 `spaces`、`menu`、`workspace-status`、`frame/palette`、`main` layout 的複本；`pinned-agents` 是 herdr-app 0.1.21 內建 `agents` 的複本。[herdr-app](https://github.com/herdrdev/herdr-app) 本身是 Apache License 2.0，`LICENSE` 就是隨 app 附的那份標準全文，所以整個套件沿用同一個授權。
- **依 Apache 2.0 第 4 條的做法：** 附上授權全文；五個複製品的 `main.js` 開頭標明來源與「已修改」；layout 是 JSON、不能放註解，改在 [`NOTICE`](NOTICE) 列出；`mod.json` 的 `cloned_from` 記錄來源版本；各項修改的細節見 [`RECIPE.md`](RECIPE.md)。
- **非官方：** 本套件與 Herdr 專案沒有隸屬關係，也未獲其背書。「Herdr」一詞只用來指出相容的對象。
- **套件檔案不含官方圖示、字型或其他附帶資產。** 圖釘是執行時讀取你自己安裝的 herdr-app 內的 `workspace-chrome/pin.svg`、`pin-off.svg`；`layouts/pinned.svg` 是自繪的示意圖。`preview.png` 是 herdr-app 介面的截圖，畫面中會看到 Herdr 的介面與標誌，僅用來說明本套件的外觀。
- 依 Apache 2.0，本套件依「現狀」提供，不附帶任何擔保。
