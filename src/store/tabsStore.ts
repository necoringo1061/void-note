import { create } from "zustand";
import { getFileType, type FileType } from "@/utils/getFileType";

export type TabItem = {
  path: string;
  name: string;
  fileType: FileType;
};

type TabsState = {
  isTabsVisible: boolean;
  tabs: TabItem[];
  activePath: string | null;

  setTabsVisible: (visible: boolean) => void;

  openTab: (
    path: string,
    name: string,
  ) => void;

  closeTab: (path: string) => void;
  setActive: (path: string) => void;
  renameTab: (oldPath: string, newPath: string, name: string) => void;
};

export const useTabsStore = create<TabsState>((set) => ({
  isTabsVisible: true,
  tabs: [],
  activePath: null,

  setTabsVisible: (visible) =>
    set({ isTabsVisible: visible }),

  // タブを開く
  openTab: (path, name) => {
    set((state) => {
      const exists = state.tabs.some(
        (tab) => tab.path === path
      );

      return {
        tabs: exists
          ? state.tabs
          : [
              ...state.tabs,
              {
                path,
                name,
                fileType: getFileType(path),
              },
            ],
        activePath: path,
      };
    });
  },

  // タブを閉じる
  closeTab: (path) => {
    set((state) => {
      const index = state.tabs.findIndex(
        (tab) => tab.path === path
      );

      if (index === -1) return state;

      const tabs = state.tabs.filter(
        (tab) => tab.path !== path
      );

      let activePath = state.activePath;

      if (state.activePath === path) {
        activePath =
          (tabs[index] ?? tabs[index - 1])?.path ?? null;
      }

      return { tabs, activePath };
    });
  },

  // アクティブタブを変更
  setActive: (path) =>
    set({ activePath: path }),

  // 名前変更に合わせてタブのパスと表示名を付け替える。
  // フォルダの名前変更では、その中を開いているタブもまとめて追従する
  renameTab: (oldPath, newPath, name) => {
    const moved = (path: string): string | null => {
      if (path === oldPath) return newPath;
      if (path.startsWith(oldPath + "/") || path.startsWith(oldPath + "\\")) {
        return newPath + path.slice(oldPath.length);
      }
      return null;
    };
    set((state) => ({
      tabs: state.tabs.map((tab) => {
        const next = moved(tab.path);
        if (!next) return tab;
        return {
          ...tab,
          path: next,
          name: tab.path === oldPath ? name : tab.name,
          fileType: getFileType(next),
        };
      }),
      activePath: state.activePath
        ? (moved(state.activePath) ?? state.activePath)
        : state.activePath,
    }));
  },
}));