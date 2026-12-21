import { useEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, drawSelection } from "@codemirror/view";
import { history, historyKeymap, defaultKeymap } from "@codemirror/commands";
import { markdown } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { LanguageDescription } from "@codemirror/language";
import { GFM } from "@lezer/markdown";
import { markdownTheme, markdownHighlight, HighlightExtension } from "@/features/editor/extensions/markdown";
import {
  markdownDecorations,
  tableField,
} from "../extensions/markdown/markdownDecorations";
import { imagePasteExtension } from "../extensions/markdown/widgets/imagePaste";
import { mathField, MathParser } from "../extensions/math/mathExtension";
import "../styles/editor.css";
import { useEditorStore } from "@/store/editorStore";

type Props = {
  content: string;
  filePath: string; // 開いているノートのパス(画像の相対パスの基準)
  onChange: (value: string) => void;
};

// ファイルのパスから、あるフォルダのパスを求める(Windows の \ にも対応)
const dirOf = (path: string) =>
  path.slice(0, Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\")));

export const MarkdownEditor = ({ content, filePath, onChange }: Props) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

  // onChange が変わってもエディタを作り直さないため ref に入れておく
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // filePath も同じ理由で ref に入れる(拡張は getBaseDir 経由で最新の値を読む)
  const filePathRef = useRef(filePath);
  useEffect(() => {
    filePathRef.current = filePath;
  }, [filePath]);

  const getBaseDir = () => dirOf(filePathRef.current);

  // 拡張の配列は state の作成に何度も使うので関数にしておく
  const createState = (doc: string) =>
    EditorState.create({
      doc,
      extensions: [
        markdown({
          extensions: [GFM, HighlightExtension, MathParser],
          // ```js などのコードブロックを言語ごとに色付けする。
          // ```python:main.py のようなファイル名付き指定でも言語部分で判定する
          codeLanguages: (info: string) =>
            LanguageDescription.matchLanguageName(
              languages,
              info.split(":")[0],
              true
            ),
        }),
        history(),
        drawSelection(), // ウィジェットがあってもカーソル・選択を正しく描画する
        keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorView.lineWrapping,
        markdownTheme,
        markdownHighlight,
        markdownDecorations(getBaseDir),
        tableField, // 表の描画(block decoration は StateField で出す)
        imagePasteExtension(getBaseDir),
        mathField,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
          if (update.selectionSet || update.docChanged) {
            const head = update.state.selection.main.head;
            useEditorStore
              .getState()
              .setCursorLine(update.state.doc.lineAt(head).number);
          }
        }),
      ],
    });

  // エディタの作成(最初の1回だけ)
  useEffect(() => {
    if (!editorRef.current) return;

    const view = new EditorView({
      state: createState(content),
      parent: editorRef.current,
    });
    viewRef.current = view;
    // アウトラインからのジャンプ用に登録
    useEditorStore.getState().registerView(view);

    return () => {
      useEditorStore.getState().registerView(null);
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 外から content が変わったとき(ファイルを開いたとき)にエディタへ反映
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    // 入力による変更は、すでにエディタと同じ内容なのでスキップ
    if (view.state.doc.toString() === content) return;

    // state ごと作り直すと、取り消し履歴が前のファイルから切り離される
    view.setState(createState(content));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  return (
    <div
      ref={editorRef}
      className="w-full flex-1 min-h-0 min-w-0 overflow-y-hidden"
    />
  );
};