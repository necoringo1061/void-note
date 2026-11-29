import { convertFileSrc } from "@tauri-apps/api/core";

type Props = {
  path: string;
  isActive: boolean;
};

export const VideoPreview = ({
  path,
  isActive,
}: Props) => {
  const src = convertFileSrc(path);

  return (
    <div
      className={`
        flex-1 min-h-0 min-w-0 w-full
        items-center justify-center
        overflow-hidden p-4
        ${isActive ? "flex" : "hidden"}
      `}
    >
      <video
        src={src}
        controls
        preload="metadata"
        className="
          max-w-full max-h-full
          object-contain rounded-[5px]
        "
      />
    </div>
  );
};