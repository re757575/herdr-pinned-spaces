# 更版流程

版號只用 **git tag 與 GitHub release** 表示，格式 `vX.Y.Z`。**不要**在 `mod.json` 或 layout 檔裡加 `version` 欄位：herdr 的檔案格式沒有這個欄位，也沒測過多的欄位會不會被拒絕，社群套件也沒人這樣做。`mod.json` 的 `cloned_from.version` 是**複製來源的 herdr-app 版本**，不是本套件的版本，不要混用。

herdr.dev 不讀版本，收錄靠 repo 的 topic（`herdr-layout`、`herdr-mod`）與最後推送時間。

## 1. 決定版號

目前是 `0.x`，依下表升：

| 情況 | 升 | 例 |
| --- | --- | --- |
| 修 bug、只改文件或預覽圖、不改行為 | patch | `v0.1.0` → `v0.1.1` |
| 新功能、新按鍵、改變既有行為 | minor | `v0.1.1` → `v0.2.0` |
| **相容的 herdr-app 版本改變**（照 `RECIPE.md` 重做到新版） | minor | `v0.2.0` → `v0.3.0` |

## 2. 修改與驗證

1. 在 repo 內修改。動到五個複製品（`pinned-spaces`、`pinned-menu`、`pinned-status`、`pinned-palette`、`pinned-agents`）或 `layouts/pinned.json` 時，同步更新 `RECIPE.md` 的改動說明，並確認每個複製品的檔頭仍標明來源、基準版本與修改內容；新增或移除複製品時也要更新 `NOTICE` 的清單（Apache 2.0 第 4 條）。
2. 每個 mod 跑 `herdr-app check mods/<name>`，`herdr-app status` 的 `errors` 要是空的。`check` 會在 mod 資料夾寫入 `gpui-kit.d.ts` 與 `jsconfig.json`（已在 `.gitignore`），確認它們沒有被 `git add`。
3. `check` 不會跑按鍵與點擊，互動項目要在 herdr-app 裡手動驗證，逐條對照 `RECIPE.md` 的「Done when」。驗證前備份 `keys.json` 並記下目前的 layout、space 與釘選清單，驗證完全部還原並逐項核對。
4. 要換 `preview.png`：只用中性名稱的示範 space，不得出現專案名稱、對話標題、使用者名稱或主機名稱；提交前用 `strings -n 4 preview.png` 掃一次內嵌字串。

## 3. 相容的 herdr-app 版本變了

基準版本出現在這些地方，**要一起改**：

- `README.md`：「需求」與「限制」
- `RECIPE.md`：「基準版本」、「美術」、「Watch out」
- `NOTICE`：`based on herdr-app x.y.z`
- 五個複製品 `main.js` 檔頭的 `based on herdr-app x.y.z`
- `mod.json` 與 layout 的 `cloned_from`（重新 `mod.clone`／`layout.clone` 會自動產生）

## 4. Commit 與推送

1. 同一件事合併成一次 commit，用 `/generating-commit-messages` 產生訊息（繁體中文，不加出處標記）。
2. 作者身分用這個 repo 的本機設定（`git config --local user.email` 是個人信箱），不要用全域的公司信箱。
3. `git fetch` 後確認沒有落後遠端，再 `git push origin main`（一般 fast-forward，不 force）。

## 5. Tag 與 release

```sh
# 附註 tag，指向目前的 HEAD
git tag -a vX.Y.Z -m "vX.Y.Z: <一句話摘要>，相容 herdr-app A.B.C"
git push origin vX.Y.Z        # 只推這個 tag，不要用 --tags

gh release create vX.Y.Z --repo re757575/herdr-pinned-spaces \
  --verify-tag --title "vX.Y.Z" --notes-file <notes.md> --latest
```

release notes 的結構（可沿用上一版 `gh release view <上一版> --json body -q .body`）：

1. 第一行英文：`**Compatible with herdr-app A.B.C.**`
2. **相容性**：驗證過的 herdr-app 版本；其他版本請照 `RECIPE.md` 重做，不要直接複製檔案。
3. **變更**：自上一版以來改了什麼，可由 `git log <上一版 tag>..HEAD --oneline` 整理。相容版本有變時要寫在最前面。
4. **安裝**、**安裝前請先知道**（若 mod 會執行的程式或讀取的檔案有變，一定要更新）、**已知限制**。

## 6. 發佈後確認

```sh
gh release view vX.Y.Z --repo re757575/herdr-pinned-spaces --json tagName,isDraft,isPrerelease,url
git ls-remote --tags origin 'vX.Y.Z*'     # ^{} 那行的 commit 要等於 git rev-parse HEAD
curl -s https://herdr.dev/layouts/re757575/herdr-pinned-spaces/ | grep -o "<title>[^<]*</title>"
```

最後一行：標題是 `Herdr: no two look alike` 表示 herdr.dev 還沒收錄（官方說「within the hour」，索引是定期快照）；收錄後會變成這個套件自己的標題。

## 7. 更新自己機器上的安裝

repo 與 `~/.config/herdr-app` 是各自獨立的複本。把改動的 mod 檔複製到 `~/.config/herdr-app/mods/<name>/`（herdr-app 會即時重新載入），再對該 mod 跑 `herdr-app check`。

## 不要做的事

- 不要 force-push `main`，也不要刪除或移動已發佈的 tag。tag 打錯了就用新的版號重發，因為別人可能已經依賴那個 tag。
- 不要提交 `gpui-kit.d.ts`、`jsconfig.json`、個人路徑、公司信箱或任何對話內容。
- 不要把 `/tmp` 的暫存檔（notes、測試截圖）放進 repo。
