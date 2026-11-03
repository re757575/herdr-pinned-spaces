// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Alex.Dai

// 切換目前 space 的釘選狀態（釘選清單存在 shared("pinnedSpaces")）。
import { View, div } from "gpui-kit";
import { props, closeOverlay, spaces, shared, setShared, notify } from "herdr";

export default class SpacePin extends View {
  init(_props, cx) {
    cx.spawn(async (cx) => {
      const sp = spaces().find((s) => s.active);
      const overlay = props()?.overlay;
      if (overlay) closeOverlay(overlay);
      if (!sp) return;
      const list = shared("pinnedSpaces") ?? [];
      const pinned = list.includes(sp.id);
      setShared("pinnedSpaces", pinned ? list.filter((id) => id !== sp.id) : [...list, sp.id]);
      notify({ title: pinned ? "已取消釘選" : "已釘選", body: sp.name, level: "info", timeout: 2000 });
    });
  }

  render() {
    return div();
  }
}
