import { create } from "zustand";
import { EditorView } from "@codemirror/view";

/**
 * アウトライン等からエディタへ飛ぶための小さな橋渡し。
 * EditorView 本体は再レンダリング対象にしないため、
 * ストアの外(ref 相当)に保持し、カーソル行だけを state にする。
 */
let currentView: EditorView | null = null;

type EditorState = {
  /** カーソルのある行番号(1始まり)。アウトラインの現在位置表示用 */
  cursorLine: number;
  registerView: (view: EditorView | null) => void;
  setCursorLine: (line: number) => void;
  /** 指定位置(文字オフセット)へカーソルを移してスクロールする */
  jumpTo: (pos: number) => void;
};

export const useEditorStore = create<EditorState>((set) => ({
  cursorLine: 1,

  registerView: (view) => {
    currentView = view;
  },

  setCursorLine: (line) =>
    set((state) =>
      state.cursorLine === line ? state : { cursorLine: line }
    ),

  jumpTo: (pos) => {
    const view = currentView;
    if (!view) return;

    const clamped = Math.max(
      0,
      Math.min(pos, view.state.doc.length)
    );

    view.dispatch({
      selection: { anchor: clamped },
      effects: EditorView.scrollIntoView(clamped, {
        y: "start",
        yMargin: 24,
      }),
    });
    view.focus();
  },
}));
