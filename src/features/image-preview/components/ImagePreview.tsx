
import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState, useRef } from "react";

type Props = {
  path: string;
};

export const ImagePreview = ({ path }: Props) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [scale, setScale] = useState(1);

  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragStart = useRef({ x: 0, y: 0 });
  const positionStart = useRef({ x: 0, y: 0 });

  // 画像読み込み
  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    const loadImage = async () => {
      try {
        const bytes = await invoke<number[]>("read_image", { path });

        const blob = new Blob(
          [new Uint8Array(bytes)],
          { type: getMimeType(path) }
        );

        objectUrl = URL.createObjectURL(blob);

        if (!cancelled) {
          setImageUrl(objectUrl);
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      } catch (error) {
        console.error("画像の読み込みに失敗:", error);
      }
    };

    setImageUrl(null);
    setScale(1);
    setPosition({ x: 0, y: 0 });

    loadImage();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path]);

  // ホイールで拡大・縮小
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();

    setScale((prev) => {
      const next = prev - e.deltaY * 0.001;
      return Math.min(5, Math.max(0.1, next));
    });
  };

  // ドラッグ開始
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;

    setIsDragging(true);

    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
    };

    positionStart.current = position;
  };

  // ドラッグ移動
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;

    setPosition({
      x: positionStart.current.x + e.clientX - dragStart.current.x,
      y: positionStart.current.y + e.clientY - dragStart.current.y,
    });
  };

  // ドラッグ終了
  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // 倍率リセット
  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  if (!imageUrl) {
    return <div>画像を読み込み中...</div>;
  }

  return (
    <div
      className="flex-1 min-h-0 w-full flex flex-col overflow-hidden"
      onWheel={handleWheel}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-center gap-3 p-2 border-b border-border">
        <button onClick={() => setScale((s) => Math.max(0.1, s - 0.1))}>
          −
        </button>

        <span className="text-sm">
          {Math.round(scale * 100)}%
        </span>

        <button onClick={() => setScale((s) => Math.min(5, s + 0.1))}>
          +
        </button>

        <button onClick={resetZoom}>
          リセット
        </button>
      </div>

      {/* Image Area */}
      <div
        className="flex-1 min-h-0 flex items-center justify-center overflow-hidden"
        onMouseDown={handleMouseDown}
        onDoubleClick={resetZoom}
        style={{
          cursor: isDragging ? "grabbing" : "grab",
        }}
      >
        <img
          src={imageUrl}
          alt="Image Preview"
          draggable={false}
          className="max-w-full max-h-full object-contain select-none"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: "center",
          }}
        />
      </div>
    </div>
  );
};

const getMimeType = (path: string): string => {
  const extension = path.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "png": return "image/png";
    case "jpg":
    case "jpeg": return "image/jpeg";
    case "gif": return "image/gif";
    case "webp": return "image/webp";
    case "svg": return "image/svg+xml";
    case "bmp": return "image/bmp";
    case "avif": return "image/avif";
    default: return "application/octet-stream";
  }
};
