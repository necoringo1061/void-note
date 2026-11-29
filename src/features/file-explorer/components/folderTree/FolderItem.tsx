import { ChevronDown, ChevronRight, Folder as FolderIcon } from "lucide-react";
import { useState, useEffect } from "react";

import type { FolderEntry } from "@/types/explorerEntry";

import { FileItem } from "./FileItem";
import { NewItemInput } from "../NewItemInput";
import { useFileExplorerStore } from "@/store/fileExplorerStore";

type Props = {
  folder: FolderEntry;
};

export const FolderItem = ({ folder }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const isSelected = useFileExplorerStore((s) => s.selected?.path === folder.path);
  
  const creating = useFileExplorerStore((s) => s.creating);
  const isCreatingHere = creating?.parentPath === folder.path;

  // フォルダが閉じていたら開く(入力欄が見えるように)
  useEffect(() => {
    if (isCreatingHere) setIsOpen(true);
  }, [isCreatingHere]);

  const isRenaming = useFileExplorerStore((s) => s.renaming?.path === folder.path);
  const startRenaming = useFileExplorerStore((s) => s.startRenaming);
  const setSelected = useFileExplorerStore((s) => s.setSelected);

  if (isRenaming) {
    return (
      <NewItemInput
        parentPath={folder.path}
        type="folder"
        changeName={folder.name}
        oldPath={folder.path}
      />
    )
  }

  return (
    <div>

      {/* Folder */}
      <button
        onDoubleClick={() => {
          startRenaming(folder.path, "folder");
        }}
        onClick={() => {
          setIsOpen((prev) => !prev);
          setSelected(folder.path, "folder");
        }}
        className={`
          flex items-center gap-0.5
          w-full min-w-0 rounded-[5px]
          hover:bg-button-hover
          text-text-primary text-left
          px-0.5
          ${isSelected ? "bg-button-hover" : ""}
        `}
      >
        {isOpen ? (
          <ChevronDown size={18} strokeWidth={1.7} className="shrink-0" />
        ) : (
          <ChevronRight size={18} strokeWidth={1.7} className="shrink-0" />
        )}

        <FolderIcon size={15} className="shrink-0" />

        <p className="text-[14px] truncate">
          {folder.name}
        </p>
      </button>

      {/* Children */}
      {isOpen && (
        <div className="pl-4">
          {isCreatingHere && (
            <NewItemInput parentPath={folder.path} type={creating.type} depth={1} />
          )}

          {folder.children.map((item) => (
            item.type === "folder" ? (
              <FolderItem
                key={item.path}
                folder={item}
              />
            ) : (
              <FileItem
                key={item.path}
                file={item}
              />
            )
          ))}
        </div>
      )}
    </div>
  );
};
