import { syntaxHighlighting, HighlightStyle } from "@codemirror/language";
import { Tag, tags } from "@lezer/highlight";
import type { MarkdownConfig } from "@lezer/markdown";

/* ---------- 独自記法: ==ハイライト== ---------- */

// 独自タグ
const highlightTag = Tag.define();

const HighlightDelim = { resolve: "Highlight", mark: "HighlightMark" };

// パーサー拡張(markdown({ extensions: [...] }) に渡す)
export const HighlightExtension: MarkdownConfig = {
  defineNodes: [
    { name: "Highlight", style: highlightTag },
    { name: "HighlightMark", style: tags.processingInstruction },
  ],
  parseInline: [
    {
      name: "Highlight",
      parse(cx, next, pos) {
        // "==" で、3つ以上続かない場合だけ対象にする
        if (
          next !== 61 /* = */ ||
          cx.char(pos + 1) !== 61 ||
          cx.char(pos + 2) === 61
        ) {
          return -1;
        }
        return cx.addDelimiter(HighlightDelim, pos, pos + 2, true, true);
      },
      after: "Emphasis",
    },
  ],
};

/* ---------- スタイル ---------- */

export const markdownHighlight = syntaxHighlighting(
  HighlightStyle.define([
    // H1~3 (# header)
    { tag: tags.heading1 /* class: "cm-md-h1" */ },
    { tag: tags.heading2 /* class: "cm-md-h2" */ },
    { tag: tags.heading3 /* class: "cm-md-h3" */ },
    { tag: tags.heading4 /* class: "cm-md-h4" */ },
    { tag: tags.heading5 /* class: "cm-md-h5" */ },
    { tag: tags.heading6 /* class: "cm-md-h6" */ },

    // bold text (**text**)
    { tag: tags.strong, class: "cm-md-strong" },

    // italic text (*text*)
    { tag: tags.emphasis, class: "cm-md-em" },

    // strikethrough (~~text~~)
    { tag: tags.strikethrough, class: "cm-md-strike" },

    // highlight (==text==)
    { tag: highlightTag, class: "cm-md-highlight" },

    // inline code (`code`)
    { tag: tags.monospace, class: "cm-md-code" },

    // quotation
    { tag: tags.quote, class: "cm-md-quote" },

    // link
    { tag: tags.link, class: "cm-md-link" },

    // url
    { tag: tags.url, class: "cm-md-url" },

    // markdown symbol
    { tag: tags.processingInstruction, class: "cm-md-syntax" },

    /* ---------- コードブロック内の色付け(赤紫パレット) ---------- */
    // キーワード(function / return / const など)
    {
      tag: [
        tags.keyword,
        tags.controlKeyword,
        tags.operatorKeyword,
        tags.definitionKeyword,
        tags.moduleKeyword,
        tags.modifier,
      ],
      color: "#ff6fa5",
    },
    // 文字列
    { tag: [tags.string, tags.special(tags.string), tags.regexp], color: "#e3a7f5" },
    // 数値・真偽値・null
    { tag: [tags.number, tags.bool, tags.null, tags.atom], color: "#c99bff" },
    // コメント
    {
      tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment],
      color: "#8d6f9c",
      fontStyle: "italic",
    },
    // 関数名・メソッド名
    {
      tag: [tags.function(tags.variableName), tags.function(tags.propertyName)],
      color: "#ffb0d9",
    },
    // 型・クラス
    { tag: [tags.typeName, tags.className, tags.namespace], color: "#f06fe0" },
    // プロパティ・属性名
    { tag: [tags.propertyName, tags.attributeName], color: "#f3c6ec" },
    // 変数・引数
    {
      tag: [tags.variableName, tags.definition(tags.variableName), tags.self],
      color: "#f2e7f5",
    },
    // 組み込み(console など)
    { tag: tags.standard(tags.variableName), color: "#ff9ecb" },
    // タグ名(HTML)
    { tag: tags.tagName, color: "#ff6fa5" },
    // 演算子・句読点は控えめに
    {
      tag: [tags.operator, tags.punctuation, tags.bracket, tags.separator],
      color: "#b18fc4",
    },
    // エスケープ・メタ情報(``` の言語名など)
    { tag: [tags.escape, tags.meta], color: "#c98bb8" },
  ])
);