import { convertFileSrc } from "@tauri-apps/api/core";
import { Music2 } from "lucide-react";

type Props = {
  path: string;
};

export const AudioPreview = ({ path }: Props) => {
  const src = convertFileSrc(path);
  const name = path.split(/[/\\]/).pop();

  return (
    <div className="
      flex-1 min-h-0 min-w-0 w-full
      flex flex-col items-center justify-center
      gap-4 p-4
    ">
      <div className="
        w-32 h-32
        flex items-center justify-center
        rounded-[10px]
        bg-button-muted-hover
        text-text-muted
      ">
        <Music2 size={64} strokeWidth={1.2} />
      </div>

      <p className="
        max-w-full truncate
        text-[14px] text-text-primary
      ">
        {name}
      </p>

      <audio
        key={path}
        src={src}
        controls
        preload="metadata"
        className="w-full max-w-100"
        onError={(e) => {
          console.error(
            "Failed to load audio:",
            e.currentTarget.error
          );
        }}
      />
    </div>
  );
};