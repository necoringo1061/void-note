import { create } from "zustand";
import { load } from "@tauri-apps/plugin-store";

export type EditorSettings = {
  fontSize: number; // 本文の文字サイズ(px)
  lineHeight: number; // 行間
  contentWidth: number; // 本文カラムの幅(px)
  autosaveDelay: number; // 自動保存までの待ち時間(ms)
};

export const DEFAULT_SETTINGS: EditorSettings = {
  fontSize: 16,
  lineHeight: 1.8,
  contentWidth: 720,
  autosaveDelay: 500,
};

type SettingsState = EditorSettings & {
  update: (patch: Partial<EditorSettings>) => void;
  reset: () => void;
};

// CSS変数へ反映する(editor.css が参照する)
const applyToCss = (s: EditorSettings) => {
  const root = document.documentElement.style;
  root.setProperty("--editor-font-size", `${s.fontSize}px`);
  root.setProperty("--editor-line-height", String(s.lineHeight));
  root.setProperty("--editor-content-width", `${s.contentWidth}px`);
};

const persist = async (s: EditorSettings) => {
  try {
    const store = await load("settings.json", { defaults: {}, autoSave: true });
    await store.set("editorSettings", s);
    await store.save();
  } catch (e) {
    console.error("設定の保存に失敗:", e);
  }
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,

  update: (patch) => {
    set(patch);
    const { fontSize, lineHeight, contentWidth, autosaveDelay } = get();
    const current = { fontSize, lineHeight, contentWidth, autosaveDelay };
    applyToCss(current);
    void persist(current);
  },

  reset: () => {
    set({ ...DEFAULT_SETTINGS });
    applyToCss(DEFAULT_SETTINGS);
    void persist(DEFAULT_SETTINGS);
  },
}));

// 起動時に保存済み設定を読み込む
void (async () => {
  try {
    const store = await load("settings.json", { defaults: {}, autoSave: true });
    const saved = await store.get<Partial<EditorSettings>>("editorSettings");
    const merged = { ...DEFAULT_SETTINGS, ...(saved ?? {}) };
    useSettingsStore.setState(merged);
    applyToCss(merged);
  } catch (e) {
    console.error("設定の読み込みに失敗:", e);
  }
})();
