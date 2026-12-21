import { FileText, FileType2, Music2 } from "lucide-react";
import { useFileExplorerStore } from "@/store/fileExplorerStore";
import { NewItemInput } from "../NewItemInput";
import type { FileEntry } from "@/types/explorerEntry";
import { useTabsStore } from "@/store/tabsStore";
import { startDrag, endDrag } from "../../utils/dragMove";

type Props = {
  file: FileEntry;
}

export const FileItem = ({ file }: Props) => {

  const isSelected = useFileExplorerStore((s) => s.selected?.path === file.path);
  const isRenaming = useFileExplorerStore((s) => s.renaming?.path === file.path);
  const startRenaming = useFileExplorerStore((s) => s.startRenaming);
  const setSelected = useFileExplorerStore((s) => s.setSelected);

  const openTab = useTabsStore((s) => s.openTab);

  if (isRenaming) {
    return (
      <NewItemInput
        parentPath={file.path}
        type="file"
        changeName={file.name}
        oldPath={file.path}
      />
    )
  }

  return (
    <div className="min-w-0">
      <button
        draggable
        onDragStart={(e) => {
          startDrag({ path: file.path, name: file.name, type: "file" });
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", file.path);
        }}
        onDragEnd={endDrag}
        onDoubleClick={() => {
          startRenaming(file.path, "file");
        }}
        onClick={() => {
          setSelected(file.path, "file");
          openTab(file.path, file.name);
        }}
        className={`
          flex items-center gap-1
          w-full min-w-0
          px-0.5
          text-left text-text-primary
          hover:bg-button-hover
          rounded-[5px]
          ${isSelected ? "bg-button-hover" : ""}
        `}
      >
        {file.fileType === "audioFile" ? (
          <Music2 size={15} strokeWidth={1.7} className="shrink-0 ml-2" />
        ) : file.fileType === "pdfFile" ? (
          <FileType2 size={15} strokeWidth={1.7} className="shrink-0 ml-2" />
        ) : (
          <FileText size={15} strokeWidth={1.7} className="shrink-0 ml-2" />
        )}

        <span className="text-[14px] truncate">
          {file.name}
        </span>
      </button>
    </div>
  );
};
