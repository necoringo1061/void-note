import {
  Decoration,
  EditorView,
  ViewPlugin,
  WidgetType,
  type DecorationSet,
  type ViewUpdate,
} from "@codemirror/view";
import { StateField, type EditorState, type Range } from "@codemirror/state";
import { syntaxTree } from "@codemirror/language";
import { ImageWidget } from "./widgets/imageWidget";

// 非表示対象のMarkdown記号
const MARKDOWN_MARKS = new Set([
  "HeaderMark",
  "EmphasisMark",
  "StrikethroughMark",
  "CodeMark",
  "LinkMark",
  "HighlightMark",
  "URL", // [text](url) の url 部分
  "QuoteMark",
]);

// ![alt](url "title") から alt と url を取り出す
const IMAGE_SYNTAX = /^!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)$/;

const hideDecoration = Decoration.replace({});

class BulletWidget extends WidgetType {
  eq() {
    return true; // 全て同じ見た目なので使い回せる
  }
  toDOM() {
    const span = document.createElement("span");
    span.className = "cm-md-bullet";
    span.textContent = "•";
    return span;
  }
}

const bulletDecoration = Decoration.replace({ widget: new BulletWidget() });



/* ---------- コードブロックの言語/ファイル名ラベル ---------- */

// ```ts title="src/foo.ts" / ```python:main.py / ```js などを
// 「src/foo.ts · ts」「main.py · python」「js」のような表示にする
const codeInfoLabel = (info: string): string => {
  const t = info.trim();
  if (!t) return "";
  const title = /(?:title|filename)=["']([^"']+)["']/.exec(t)?.[1];
  const first = t.split(/\s+/)[0];
  const colon = first.indexOf(":");
  const lang = colon >= 0 ? first.slice(0, colon) : first;
  const file = title ?? (colon >= 0 ? first.slice(colon + 1) : undefined);
  if (file && lang && file !== lang) return `${file} · ${lang}`;
  return file ?? t;
};

class CodeLabelWidget extends WidgetType {
  constructor(readonly label: string) {
    super();
  }
  eq(other: CodeLabelWidget) {
    return other.label === this.label;
  }
  toDOM() {
    const span = document.createElement("span");
    span.className = "cm-md-codeblock-lang";
    span.textContent = this.label;
    return span;
  }
  ignoreEvent() {
    return false;
  }
}

/* ---------- 表ウィジェット ---------- */

// "| a | b |" をセルの配列にする(\| はエスケープとして残す)
const splitTableRow = (line: string): string[] => {
  let t = line.trim();
  if (t.startsWith("|")) t = t.slice(1);
  if (t.endsWith("|") && !t.endsWith("\\|")) t = t.slice(0, -1);
  return t.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
};

// セル内の簡単なインライン記法(**太字** *斜体* `コード` ~~打ち消し~~
// ==ハイライト== [リンク](url))を DOM にする。テキストは textNode で入れる
const renderInline = (parent: HTMLElement, text: string) => {
  const re =
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|~~[^~]+~~|==[^=]+==|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last)
      parent.appendChild(document.createTextNode(text.slice(last, m.index)));
    const tok = m[0];
    let el: HTMLElement;
    if (tok.startsWith("**")) {
      el = document.createElement("strong");
      el.textContent = tok.slice(2, -2);
    } else if (tok.startsWith("~~")) {
      el = document.createElement("s");
      el.textContent = tok.slice(2, -2);
    } else if (tok.startsWith("==")) {
      el = document.createElement("mark");
      el.textContent = tok.slice(2, -2);
    } else if (tok.startsWith("`")) {
      el = document.createElement("code");
      el.textContent = tok.slice(1, -1);
    } else if (tok.startsWith("[")) {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tok)!;
      el = document.createElement("a");
      el.textContent = link[1];
      (el as HTMLAnchorElement).href = link[2];
    } else {
      el = document.createElement("em");
      el.textContent = tok.slice(1, -1);
    }
    parent.appendChild(el);
    last = m.index + tok.length;
  }
  if (last < text.length)
    parent.appendChild(document.createTextNode(text.slice(last)));
};

class TableWidget extends WidgetType {
  constructor(readonly source: string) {
    super();
  }

  eq(other: TableWidget) {
    return other.source === this.source;
  }

  get estimatedHeight() {
    return (this.source.split("\n").length - 1) * 37 + 20;
  }

  toDOM(view: EditorView) {
    const wrap = document.createElement("div");
    wrap.className = "cm-md-table-widget";

    const lines = this.source.split("\n").filter((l) => l.trim() !== "");
    const header = splitTableRow(lines[0] ?? "");
    const aligns = splitTableRow(lines[1] ?? "").map((c) =>
      c.startsWith(":") && c.endsWith(":")
        ? "center"
        : c.endsWith(":")
          ? "right"
          : "left"
    );
    const rows = lines.slice(2).map(splitTableRow);

    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const htr = document.createElement("tr");
    header.forEach((cell, i) => {
      const th = document.createElement("th");
      th.style.textAlign = aligns[i] ?? "left";
      renderInline(th, cell);
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    for (const row of rows) {
      const tr = document.createElement("tr");
      header.forEach((_, i) => {
        const td = document.createElement("td");
        td.style.textAlign = aligns[i] ?? "left";
        renderInline(td, row[i] ?? "");
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    wrap.appendChild(table);

    // クリックでソース表示に切り替えて編集できるようにする
    wrap.addEventListener("mousedown", (e) => {
      e.preventDefault();
      const from = view.posAtDOM(wrap);
      view.dispatch({ selection: { anchor: from + 2 }, scrollIntoView: true });
      view.focus();
    });
    return wrap;
  }

  ignoreEvent() {
    return true; // mousedown は上で自前処理する
  }
}


// 表の装飾。block: true の置換は ViewPlugin では指定できない
// (RangeError になって表示が壊れる)ので、数式と同じく StateField で出す
const buildTableDecorations = (state: EditorState): DecorationSet => {
  const decos: Range<Decoration>[] = [];
  const ranges = state.selection.ranges;
  syntaxTree(state).iterate({
    enter(node) {
      if (node.name !== "Table") return;
      const firstLine = state.doc.lineAt(node.from);
      const lastLine = state.doc.lineAt(Math.max(node.from, node.to - 1));
      const active = ranges.some(
        (r) => r.from <= node.to && r.to >= node.from
      );
      if (active) {
        // 編集中はソースのまま、行にだけ印を付ける
        for (let n = firstLine.number; n <= lastLine.number; n++) {
          decos.push(
            Decoration.line({ class: "cm-md-table-line" }).range(
              state.doc.line(n).from
            )
          );
        }
      } else {
        decos.push(
          Decoration.replace({
            widget: new TableWidget(
              state.doc.sliceString(firstLine.from, lastLine.to)
            ),
            block: true,
          }).range(firstLine.from, lastLine.to)
        );
      }
      return false; // 中の記号は処理しない
    },
  });
  return Decoration.set(decos, true);
};

export const tableField = StateField.define<DecorationSet>({
  create: buildTableDecorations,
  // 構文解析が進んだときも dispatch が来るので、毎回作り直す
  update: (_deco, tr) => buildTableDecorations(tr.state),
  provide: (f) => [
    EditorView.decorations.from(f),
    EditorView.atomicRanges.of((view) =>
      view.state.field(f).update({
        filter: (_from, _to, value) => !!value.spec.widget,
      })
    ),
  ],
});

const buildDecorations = (
  view: EditorView,
  getBaseDir: () => string
): DecorationSet => {
  // RangeSetBuilder は追加順が厳密で、visibleRanges の重なりで例外になるため、
  // 配列に集めて最後に並べ替える
  const decos: Range<Decoration>[] = [];
  const seen = new Set<string>(); // 同じ範囲・同じ種類の二重追加を防ぐ
  const { state } = view;
  const ranges = state.selection.ranges;

  // 範囲がカーソル/選択に触れているか(境界も含む)
  const touchesSelection = (from: number, to: number) =>
    view.hasFocus && ranges.some((r) => r.from <= to && r.to >= from);

  // 範囲の装飾(置換など)を追加
  const add = (from: number, to: number, deco: Decoration, tag: string) => {
    if (to <= from) return; // 長さ0の置換は追加しない
    const key = `${tag}:${from}:${to}`;
    if (seen.has(key)) return;
    seen.add(key);
    decos.push(deco.range(from, to));
  };

  // 行の装飾を追加
  const addLine = (pos: number, deco: Decoration, tag: string) => {
    const key = `${tag}:${pos}`;
    if (seen.has(key)) return;
    seen.add(key);
    decos.push(deco.range(pos));
  };

  // 範囲内の全行に同じ line decoration を付ける(引用・コードブロック等)
  const addLineRange = (
    from: number,
    to: number,
    className: string,
    tag: string
  ) => {
    let line = state.doc.lineAt(from);
    const last = state.doc.lineAt(Math.max(from, to - 1)).number;
    while (line.number <= last) {
      addLine(line.from, Decoration.line({ class: className }), tag);
      if (line.number >= state.doc.lines) break;
      line = state.doc.line(line.number + 1);
    }
  };


  // 表示範囲だけを走査(パフォーマンス対策)
  for (const { from, to } of view.visibleRanges) {
    syntaxTree(state).iterate({
      from,
      to,
      enter(node) {
        // 見出し行にline decorationを付与
        const heading = /^ATXHeading(\d)$/.exec(node.name);
        if (heading) {
          const line = state.doc.lineAt(node.from);
          addLine(
            line.from,
            Decoration.line({ class: `cm-heading-${heading[1]}` }),
            "heading"
          );
          return;
        }

        // 引用・コードブロック・表: 行全体に面の装飾を付ける
        if (node.name === "Blockquote") {
          addLineRange(node.from, node.to, "cm-md-quote-line", "quote-line");
          // 中の QuoteMark の非表示処理は続ける
        }
        if (node.name === "FencedCode" || node.name === "CodeBlock") {
          // パネルの角丸のため、最初と最後の行に印を付ける
          const first = state.doc.lineAt(node.from).number;
          const last = state.doc.lineAt(Math.max(node.from, node.to - 1)).number;
          // カーソルがブロックの外なら ``` を隠す(編集中は見せる)。
          // 言語やファイル名の指定があるときは、パネル上部のラベルとして残す
          const active = touchesSelection(node.from, node.to);
          const isFence = (text: string) => /^\s*(```+|~~~+)/.test(text);
          const infoNode =
            node.name === "FencedCode"
              ? node.node.getChild("CodeInfo")
              : null;
          const label = infoNode
            ? codeInfoLabel(state.doc.sliceString(infoNode.from, infoNode.to))
            : "";
          for (let n = first; n <= last; n++) {
            const line = state.doc.line(n);
            let cls = "cm-md-codeblock-line";
            if (n === first) cls += " cm-md-codeblock-first";
            if (n === last) cls += " cm-md-codeblock-last";
            const fenceLine =
              node.name === "FencedCode" &&
              (n === first || n === last) &&
              isFence(line.text);
            if (fenceLine) {
              cls += " cm-md-codeblock-fence";
              if (!active) {
                if (n === first && label && infoNode) {
                  // ``` だけ隠して、指定をラベルとして表示する
                  add(line.from, infoNode.from, hideDecoration, "hide-fence");
                  add(
                    infoNode.from,
                    line.to,
                    Decoration.replace({
                      widget: new CodeLabelWidget(label),
                    }),
                    "code-label"
                  );
                } else {
                  add(line.from, line.to, hideDecoration, "hide-fence");
                }
              }
            }
            addLine(line.from, Decoration.line({ class: cls }), "code-line");
          }
          return false; // コードの中身は記号として扱わない
        }
        if (node.name === "Table") {
          return false; // 表は tableField(StateField)側で描画する
        }
        if (node.name === "HorizontalRule") {
          const line = state.doc.lineAt(node.from);
          const active = touchesSelection(line.from, line.to);
          addLine(
            line.from,
            Decoration.line({
              class: active ? "cm-md-hr-line cm-md-hr-active" : "cm-md-hr-line",
            }),
            "hr-line"
          );
          return;
        }

        // 画像: カーソルが記法に触れていなければ、全体を画像に置き換える
        // (LinkMark などを隠す処理より前に置く)
        if (node.name === "Image") {
          if (touchesSelection(node.from, node.to)) return; // 編集中は元の文字を見せる

          const m = IMAGE_SYNTAX.exec(state.doc.sliceString(node.from, node.to));
          if (!m) return;

          add(
            node.from,
            node.to,
            Decoration.replace({
              widget: new ImageWidget(m[2], m[1], getBaseDir()),
            }),
            "image"
          );
          return false; // 中の LinkMark や URL は処理しない
        }

        // 箇条書き: カーソルが行の外なら "-" "*" "+" を「•」に置き換える
        if (node.name === "ListMark") {
          const text = state.doc.sliceString(node.from, node.to);
          const line = state.doc.lineAt(node.from);

          // 番号付きリスト("1." など)は置き換えない
          if (/^[-*+]$/.test(text) && !touchesSelection(line.from, line.to)) {
            add(node.from, node.to, bulletDecoration, "bullet");
          }
          return;
        }

        if (!MARKDOWN_MARKS.has(node.name)) return;

        const parent = node.node.parent;
        if (!parent) return;

        // 親要素にカーソルがあれば記号を表示
        // (色などの見た目は HighlightStyle の cm-md-syntax が担当)
        if (touchesSelection(parent.from, parent.to)) return;

        // URL は Link の中にある場合のみ隠す(画像等の別用途と区別)
        if (node.name === "URL" && parent.name !== "Link") return;

        let end = node.to;
        // 見出しの "# " は後ろのスペースも一緒に隠す
        if (
          node.name === "HeaderMark" &&
          state.doc.sliceString(end, end + 1) === " "
        ) {
          end += 1;
        }

        add(node.from, end, hideDecoration, "hide");
      },
    });
  }

  // true: 位置順に並べ替える(追加順が前後していてもエラーにならない)
  return Decoration.set(decos, true);
};

export const markdownDecorations = (getBaseDir: () => string) =>
  ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;

      constructor(view: EditorView) {
        this.decorations = this.safeBuild(view);
      }

      update(update: ViewUpdate) {
        if (
          update.docChanged ||
          update.selectionSet ||
          update.viewportChanged ||
          update.focusChanged
        ) {
          this.decorations = this.safeBuild(update.view, this.decorations);
        }
      }

      // 例外が出てもプラグインが止まらないようにする(失敗時は直前の装飾を残す)
      safeBuild(view: EditorView, fallback?: DecorationSet): DecorationSet {
        try {
          return buildDecorations(view, getBaseDir);
        } catch (e) {
          console.error("[decorations] 構築に失敗", e);
          return fallback ?? Decoration.none;
        }
      }
    },
    {
      decorations: (plugin) => plugin.decorations,
      // 置換(非表示の記号・画像・「•」)の範囲をカーソルが1つの塊として飛び越えるようにする
      provide: (plugin) =>
        EditorView.atomicRanges.of((view) =>
          (view.plugin(plugin)?.decorations ?? Decoration.none).update({
            filter: (from, to, value) =>
              !!value.spec.widget || (to > from && !value.spec.class),
          })
        ),
    }
  );