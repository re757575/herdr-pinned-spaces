// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Alex.Dai

// cmd-w 的守門員：釘選的 space 只剩最後一個 tab 時，擋下 tab.close（避免整個 space 被關掉）。
// 其餘情況照常執行 tab.close。釘選清單存在 shared("pinnedSpaces")，由 pinned-toggle 切換。
import { View, div } from "gpui-kit";
import { run, props, closeOverlay, spaces, shared, notify } from "herdr";

export default class SpaceGuard extends View {
  init(_props, cx) {
    cx.spawn(async (cx) => {
      const sp = spaces().find((s) => s.active);
      const pinned = (shared("pinnedSpaces") ?? []).includes(sp?.id);
      const overlay = props()?.overlay;
      if (overlay) closeOverlay(overlay);
      if (sp && pinned && sp.tabs.length <= 1) {
        notify({ title: "Space 已釘選", body: `「${sp.name}」只剩最後一個 tab，cmd-w 已略過`, level: "warning", timeout: 2500 });
      } else {
        run("tab.close", {});
      }
    });
  }

  render() {
    return div();
  }
}
