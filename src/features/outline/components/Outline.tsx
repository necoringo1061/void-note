import { useMemo } from "react";
import { useEditorStore } from "@/store/editorStore";

export type OutlineHeading = {
  level: number; // 1..6
  text: string;
  line: number; // 1始まり
  pos: number; // 行頭の文字オフセット
};

/**
 * Markdown 本文から見出しを抜き出す。
 * - ATX 見出し(# 〜 ######)と Setext 見出し(=== / --- の下線)に対応
 * - コードブロック(``` / ~~~)の中は見出しとして扱わない
 */
export const parseHeadings = (content: string): OutlineHeading[] => {
  const headings: OutlineHeading[] = [];
  const lines = content.split("\n");

  let pos = 0; // 現在行の先頭オフセット
  let fence: string | null = null; // コードブロックの開始記号

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const lineStart = pos;
    pos += raw.length + 1; // "\n" の分

    const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(raw);
    if (fenceMatch) {
      if (fence === null) {
        fence = fenceMatch[1][0];
      } else if (raw.trimStart().startsWith(fence)) {
        fence = null;
      }
      continue;
    }
    if (fence !== null) continue;

    // ATX: # 見出し ##(末尾の # は落とす)
    const atx = /^(\s{0,3})(#{1,6})\s+(.+?)\s*#*\s*$/.exec(raw);
    if (atx) {
      headings.push({
        level: atx[2].length,
        text: stripInline(atx[3]),
        line: i + 1,
        pos: lineStart,
      });
      continue;
    }

    // Setext: 次の行が === なら H1、--- なら H2
    const next = lines[i + 1];
    if (
      raw.trim() !== "" &&
      next !== undefined &&
      /^\s{0,3}(=+|-+)\s*$/.test(next)
    ) {
      headings.push({
        level: next.trimStart().startsWith("=") ? 1 : 2,
        text: stripInline(raw.trim()),
        line: i + 1,
        pos: lineStart,
      });
      // 下線の行は読み飛ばす
      pos += next.length + 1;
      i++;
    }
  }

  return headings;
};

// 見出し内の装飾記号を落として素のテキストにする
const stripInline = (text: string): string =>
  text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|\*|_|~~|==|`)/g, "")
    .trim();

type Props = {
  /** 開いている Markdown の本文。md 以外・未選択なら null */
  content: string | null;
};

export const Outline = ({ content }: Props) => {
  const headings = useMemo(
    () => (content === null ? [] : parseHeadings(content)),
    [content]
  );
  const cursorLine = useEditorStore((s) => s.cursorLine);
  const jumpTo = useEditorStore((s) => s.jumpTo);

  // カーソル位置より前にある最後の見出しを「現在位置」とする
  const activeIndex = useMemo(() => {
    let index = -1;
    headings.forEach((h, i) => {
      if (h.line <= cursorLine) index = i;
    });
    return index;
  }, [headings, cursorLine]);

  return (
    <div className="flex flex-col h-full min-h-0 p-1">
      {/* Header */}
      <div className="flex items-center justify-between w-[90%] mx-auto text-text-primary py-1 px-1.5 shrink-0">
        <p className="text-[12px] text-text-disabled font-semibold tracking-wider">
          Outline
        </p>
      </div>

      {/* Divider */}
      <div className="w-[95%] mx-auto border-b border-border-muted shrink-0" />

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-2 py-1.5">
        {content === null ? (
          <p className="text-[12px] text-text-muted px-2 py-1">
            Markdownファイルを開くと見出しが表示されます
          </p>
        ) : headings.length === 0 ? (
          <p className="text-[12px] text-text-muted px-2 py-1">
            見出しがありません
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {headings.map((h, i) => (
              <li key={`${h.line}-${h.pos}`}>
                <button
                  onClick={() => jumpTo(h.pos)}
                  title={h.text}
                  className={`
                    w-full text-left truncate rounded-md
                    px-2 py-1 text-[13px] leading-snug
                    transition-colors
                    ${
                      i === activeIndex
                        ? "bg-button-active text-text-primary"
                        : "text-text-secondary hover:bg-button-hover hover:text-text-primary"
                    }
                    ${h.level === 1 ? "font-semibold" : ""}
                  `}
                  style={{
                    paddingLeft: `${8 + (h.level - 1) * 14}px`,
                    boxShadow:
                      i === activeIndex
                        ? "inset 2px 0 0 var(--primary)"
                        : undefined,
                  }}
                >
                  <span className="text-primary text-[11px] mr-1.5">
                    {"#".repeat(h.level)}
                  </span>
                  {h.text || "(無題の見出し)"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
