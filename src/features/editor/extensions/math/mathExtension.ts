import katex from "katex";
import "katex/dist/katex.min.css";
import { Decoration, DecorationSet, EditorView, WidgetType } from "@codemirror/view";
import { EditorState, Range, StateField } from "@codemirror/state";
import type { MarkdownConfig } from "@lezer/markdown";

// $...$ と $$...$$ を1つのノードとして認識させる。
// 中身は Markdown として解析されないので、_ * ~ ' などが装飾されない。
export const MathParser: MarkdownConfig = {
  defineNodes: [{ name: "InlineMath" }],
  parseInline: [
    {
      name: "InlineMath",
      before: "Emphasis", // 強調などの解析より先に動かす
      parse(cx, next, pos) {
        if (next !== 36) return -1; // 36 = "$"
        const rest = cx.slice(pos, cx.end);
        // buildDecorations の正規表現と同じ形にしておく
        const m = /^(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/.exec(rest);
        if (!m) return -1;
        return cx.addElement(cx.elt("InlineMath", pos, pos + m[0].length));
      },
    },
  ],
};

// 縦に大きくなる数式(行列・分数・和・積分など)
const TALL_TEX =
  /\\begin\{|\\frac|\\dfrac|\\sum|\\prod|\\int|\\binom|\\lim|\\sqrt|\\over/;

class MathWidget extends WidgetType {
  constructor(
    readonly tex: string,
    readonly display: boolean, // KaTeX の displayMode
    readonly block: boolean,   // 行全体を占めるブロックウィジェットか
    readonly len: number       // 置換範囲の全長($ を含む)
  ) {
    super();
  }

  eq(other: MathWidget) {
    return (
      other.tex === this.tex &&
      other.display === this.display &&
      other.block === this.block &&
      other.len === this.len
    );
  }

  // 測定前の仮の高さ(ブロックのみ。-1 は「不明」)
  get estimatedHeight() {
    return this.block ? 60 : -1;
  }

  toDOM(view: EditorView) {
    const el: HTMLElement = document.createElement(this.block ? "div" : "span");
    el.className = "cm-math-widget";
    if (!this.block && TALL_TEX.test(this.tex)) {
      el.classList.add("cm-math-tall"); // 縦に大きいインライン数式
    }

    katex.render(this.tex, el, {
      displayMode: this.display,
      throwOnError: false,
    });

    // フォント読み込み後・サイズ変更時に CodeMirror に高さを測り直させる
    document.fonts?.ready.then(() => view.requestMeasure());
    const ro = new ResizeObserver(() => view.requestMeasure());
    ro.observe(el);
    (el as any)._ro = ro;

    // クリックでソース表示に切り替え、カーソルを数式の中に置く
    el.addEventListener("mousedown", (e) => {
      // スクロールバー上のクリックは、ブラウザ標準のドラッグに任せる
      const onVScroll = e.offsetX >= el.clientWidth;
      const onHScroll = e.offsetY >= el.clientHeight;
      if (e.target === el && (onVScroll || onHScroll)) return;

      e.preventDefault();
      const from = view.posAtDOM(el);
      const to = from + this.len;
      const delim = this.display ? 2 : 1; // "$$" or "$"
      const rect = el.getBoundingClientRect();
      const atEnd = this.block
        ? e.clientY > rect.top + rect.height / 2
        : e.clientX > rect.left + rect.width / 2;
      view.dispatch({
        selection: { anchor: atEnd ? to - delim : from + delim },
        scrollIntoView: true,
      });
      view.focus();
    });
    return el;
  }

  destroy(dom: HTMLElement) {
    (dom as any)._ro?.disconnect();
  }

  ignoreEvent() {
    return true; // mousedown は上で自前処理する
  }
}

function buildDecorations(state: EditorState): DecorationSet {
  const text = state.doc.toString();
  const ranges = state.selection.ranges;
  const decos: Range<Decoration>[] = [];

  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;

  for (const m of text.matchAll(re)) {
    const from = m.index!;
    const to = from + m[0].length;
    const display = m[1] !== undefined;

    // カーソル/選択が範囲に触れていたら、ソース(記号つき)を表示
    if (ranges.some((r) => r.to >= from && r.from <= to)) {
      const len = display ? 2 : 1;
      const mark = Decoration.mark({ class: "cm-math-delim" });
      decos.push(mark.range(from, from + len));
      decos.push(mark.range(to - len, to));
      continue;
    }

    // $$ が行頭から行末までを占めるときだけブロックにする
    const ownLines =
      state.doc.lineAt(from).from === from && state.doc.lineAt(to).to === to;
    const block = display && ownLines;

    const tex = (m[1] ?? m[2]).trim();
    decos.push(
      Decoration.replace({
        widget: new MathWidget(tex, display, block, m[0].length),
        block,
      }).range(from, to)
    );
  }
  return Decoration.set(decos, true);
}

export const mathField = StateField.define<DecorationSet>({
  create: buildDecorations,
  update(deco, tr) {
    return tr.docChanged || tr.selection ? buildDecorations(tr.state) : deco;
  },
  provide: (f) => [
    EditorView.decorations.from(f),
    // 置換されている範囲(widget を持つもの)だけを原子的に扱う
    EditorView.atomicRanges.of((view) =>
      view.state.field(f).update({
        filter: (_from, _to, value) => !!value.spec.widget,
      })
    ),
  ],
});