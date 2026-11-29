import {
  useRef,
  useState,
  useLayoutEffect,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import "./styles/tooltip.css";

type Position = "top" | "bottom" | "left" | "right";

type Props = {
  children: ReactNode;
  text: string;
  shortcut?: string;
  position?: Position;
};

const GAP = 8;
const PADDING = 8;

const OPPOSITE: Record<Position, Position> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

export const Tooltip = ({
  children,
  text,
  shortcut,
  position = "right",
}: Props) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const isVisible = hovered || focused;

  const [coords, setCoords] = useState({
    top: 0,
    left: 0,
  });

  useLayoutEffect(() => {
    if (!isVisible) return;

    const updatePosition = () => {
      const wrapper = wrapperRef.current;
      const tooltip = tooltipRef.current;

      if (!wrapper || !tooltip) return;

      const rect = wrapper.getBoundingClientRect();
      const { width, height } =
        tooltip.getBoundingClientRect();

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // 各方向の利用可能な余白
      const space: Record<Position, number> = {
        top: rect.top,
        bottom: viewportHeight - rect.bottom,
        left: rect.left,
        right: viewportWidth - rect.right,
      };

      // 表示できるか判定
      const canFit = (pos: Position) => {
        const required =
          pos === "left" || pos === "right"
            ? width
            : height;

        return space[pos] >= required + GAP + PADDING;
      };

      // 優先位置 → 反対側 → その他の位置
      const positions: Position[] = [
        position,
        OPPOSITE[position],
        "right",
        "left",
        "bottom",
        "top",
      ];

      const actualPosition =
        positions.find(canFit) ?? position;

      let top = 0;
      let left = 0;

      switch (actualPosition) {
        case "right":
          top = rect.top + (rect.height - height) / 2;
          left = rect.right + GAP;
          break;

        case "left":
          top = rect.top + (rect.height - height) / 2;
          left = rect.left - width - GAP;
          break;

        case "top":
          top = rect.top - height - GAP;
          left = rect.left + (rect.width - width) / 2;
          break;

        case "bottom":
          top = rect.bottom + GAP;
          left = rect.left + (rect.width - width) / 2;
          break;
      }

      // 画面外へのはみ出しを防止
      top = Math.max(
        PADDING,
        Math.min(top, viewportHeight - height - PADDING)
      );

      left = Math.max(
        PADDING,
        Math.min(left, viewportWidth - width - PADDING)
      );

      setCoords({ top, left });
    };

    updatePosition();

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isVisible, position, text, shortcut]);

  return (
    <div
      ref={wrapperRef}
      className="tooltip-wrapper"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      {children}

      {isVisible &&
        createPortal(
          <div
            ref={tooltipRef}
            className="tooltip"
            role="tooltip"
            style={{
              top: coords.top,
              left: coords.left,
            }}
          >
            <span>{text}</span>

            {shortcut && (
              <span className="tooltip-shortcut">
                {shortcut}
              </span>
            )}
          </div>,
          document.body
        )}
    </div>
  );
};