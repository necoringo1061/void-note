import { FolderPlus } from "lucide-react";
import { useFileExplorerStore } from "@/store/fileExplorerStore";
import { getTargetDir } from "@/features/file-explorer/utils/getTargetDir";

export const CreateFolderButton = () => {
  const vaultPath = useFileExplorerStore((s) => s.vaultPath);
  const selectedPath = useFileExplorerStore((s) => s.selected?.path);
  const selectedType = useFileExplorerStore((s) => s.selected?.type);
  const startCreating = useFileExplorerStore((s) => s.startCreating);
  
  return (
    <button
      className="rounded-[5px] hover:bg-button-muted-hover p-0.5"
      onClick={() => {
        if(!vaultPath) return;
        startCreating(
          getTargetDir(vaultPath, selectedPath, selectedType),
          "file"
        );
      }}
    >
      <FolderPlus size={18} strokeWidth={1.7} />
    </button>
  );
}
