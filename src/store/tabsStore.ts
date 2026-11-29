import { create } from "zustand";
import { getFileType, type FileType } from "@/utils/getFileType";

export type TabItem = {
  path: string;
  name: string;
  fileType: FileType;
  url?: string;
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
  renameTab: (path: string, name: string) => void;
};

export const useTabsStore = create<TabsState>((set) => ({
  isTabsVisible: true,
  tabs: [],
  activePath: null,

  setTabsVisible: (visible) =>
    set({ isTabsVisible: visible }),

  // タブを開く
  openTab: (path, name, type = "file") => {
    set((state) => {

      // ブラウザタブ
      if (type === "browser") {
        const id = `browser-${crypto.randomUUID()}`;

        return {
          tabs: [
            ...state.tabs,
            {
              path: id,
              name,
              type,
              fileType: null,
              url: path,
            },
          ],
          activePath: id,
        };
      }

      // ファイルタブ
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
                type,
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

  // タブ名を変更
  renameTab: (path, name) => {
    set((state) => ({
      tabs: state.tabs.map((tab) =>
        tab.path === path
          ? { ...tab, name }
          : tab
      ),
    }));
  },
}));