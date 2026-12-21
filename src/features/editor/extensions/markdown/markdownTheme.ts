import { EditorView } from "@codemirror/view";

export const markdownTheme = EditorView.theme({
  // エディタ全体
  "&": {
    height: "100%",
    backgroundColor: "transparent", // 周りのパネル背景と同じにする
    color: "var(--text-primary)",
    fontSize: "16px",
  },

  // 入力領域
  ".cm-content": {
    fontFamily: "inherit",
    padding: "24px",
    caretColor: "var(--primary)",
  },

  // スクロール領域
  ".cm-scroller": {
    overflow: "auto",
    fontFamily: "inherit",
  },

  // フォーカス時の枠線
  "&.cm-focused": {
    outline: "none",
  },

  // 選択範囲
  ".cm-selectionBackground": {
    backgroundColor: "var(--hover)",
  },

  // カーソル行
  ".cm-activeLine": {
    backgroundColor: "transparent",
  },

  // 行番号などの余白
  ".cm-gutters": {
    display: "none",
  },
});
