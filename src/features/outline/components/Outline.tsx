import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
} from "lucide-react";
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

  // 閉じている見出しのキー(レベル+テキスト+同名の何番目か)
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());

  const keys = useMemo(() => {
    const seen = new Map<string, number>();
    return headings.map((h) => {
      const base = `${h.level}:${h.text}`;
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      return `${base}#${n}`;
    });
  }, [headings]);

  // 子見出しを持つか(次の見出しが自分より深いか)
  const hasChildren = useMemo(
    () =>
      headings.map(
        (h, i) => i + 1 < headings.length && headings[i + 1].level > h.level
      ),
    [headings]
  );

  // 閉じた見出しの配下は隠す
  const visible = useMemo(() => {
    const result: boolean[] = [];
    let hideBelowLevel: number | null = null;
    headings.forEach((h, i) => {
      if (hideBelowLevel !== null && h.level > hideBelowLevel) {
        result.push(false);
        return;
      }
      hideBelowLevel = null;
      result.push(true);
      if (collapsed.has(keys[i])) hideBelowLevel = h.level;
    });
    return result;
  }, [headings, keys, collapsed]);

  // カーソル位置より前にある最後の見出しを「現在位置」とする
  const activeIndex = useMemo(() => {
    let index = -1;
    headings.forEach((h, i) => {
      if (h.line <= cursorLine) index = i;
    });
    return index;
  }, [headings, cursorLine]);

  const toggle = (key: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const collapseAll = () =>
    setCollapsed(new Set(keys.filter((_, i) => hasChildren[i])));
  const expandAll = () => setCollapsed(new Set());

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-3 pb-2 shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
          Outline
          {headings.length > 0 && (
            <span className="ml-2 normal-case tracking-normal text-text-disabled">
              {headings.length}
            </span>
          )}
        </p>
        {headings.length > 0 && (
          <div className="flex items-center gap-0.5">
            <button
              onClick={expandAll}
              title="すべて開く"
              className="rounded-[5px] p-1 text-text-muted hover:bg-button-hover hover:text-text-primary"
            >
              <ChevronsUpDown size={15} strokeWidth={1.7} />
            </button>
            <button
              onClick={collapseAll}
              title="すべて閉じる"
              className="rounded-[5px] p-1 text-text-muted hover:bg-button-hover hover:text-text-primary"
            >
              <ChevronsDownUp size={15} strokeWidth={1.7} />
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-1.5 pb-2">
        {content === null ? (
          <p className="text-[12px] leading-relaxed text-text-muted px-2 py-1">
            Markdownファイルを開くと見出しが表示されます
          </p>
        ) : headings.length === 0 ? (
          <p className="text-[12px] leading-relaxed text-text-muted px-2 py-1">
            見出しがありません
          </p>
        ) : (
          <ul className="flex flex-col">
            {headings.map((h, i) => {
              if (!visible[i]) return null;
              const isActive = i === activeIndex;
              const isCollapsed = collapsed.has(keys[i]);
              return (
                <li key={keys[i]} className="relative">
                  {/* 階層のガイド線 */}
                  {h.level > 1 && (
                    <span
                      aria-hidden
                      className="absolute top-0 bottom-0 border-l border-border-muted"
                      style={{ left: `${8 + (h.level - 2) * 14 + 7}px` }}
                    />
                  )}
                  <div
                    className={`
                      group flex items-center rounded-md pr-1
                      transition-colors
                      ${isActive ? "bg-button-active" : "hover:bg-button-hover"}
                    `}
                    style={{
                      marginLeft: `${(h.level - 1) * 14}px`,
                      boxShadow: isActive
                        ? "inset 2px 0 0 var(--primary)"
                        : undefined,
                    }}
                  >
                    {hasChildren[i] ? (
                      <button
                        onClick={() => toggle(keys[i])}
                        title={isCollapsed ? "開く" : "閉じる"}
                        className="shrink-0 rounded p-0.5 text-text-muted hover:text-text-primary"
                      >
                        {isCollapsed ? (
                          <ChevronRight size={14} strokeWidth={1.8} />
                        ) : (
                          <ChevronDown size={14} strokeWidth={1.8} />
                        )}
                      </button>
                    ) : (
                      <span className="w-[18px] shrink-0" />
                    )}
                    <button
                      onClick={() => jumpTo(h.pos)}
                      title={h.text}
                      className={`
                        min-w-0 flex-1 truncate py-1 text-left leading-snug
                        ${
                          h.level === 1
                            ? "text-[13.5px] font-semibold text-text-primary"
                            : h.level === 2
                              ? "text-[13px] text-text-primary"
                              : "text-[12.5px] text-text-secondary group-hover:text-text-primary"
                        }
                        ${isActive ? "text-text-primary" : ""}
                      `}
                    >
                      <span className="mr-1.5 text-[10px] font-medium text-primary opacity-70">
                        {"#".repeat(h.level)}
                      </span>
                      {h.text || "(無題の見出し)"}
                      {isCollapsed && (
                        <span className="ml-1.5 text-[11px] text-text-disabled">
                          …
                        </span>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};
