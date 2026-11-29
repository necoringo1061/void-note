import { FolderTree } from "./folderTree/FolderTree"
import { CreateFileButton } from "./CreateFileButton";
import { CreateFolderButton } from "./CreateFolderButton";
import { MoreOptionsMenu } from "./MoreOptionsMenu";

export const FileExplorer = () => {
  return (
    <div className="flex flex-col items-center h-full min-h-0 p-1">
      <div className="flex items-center justify-between w-[90%] text-text-primary px-1.5 pb-1">
        <p className="text-[12px] text-text-disabled font-semibold tracking-wider">
          Explorer
        </p>
        
        <div className="flex items-center">
          <CreateFolderButton />
          <CreateFileButton />
          <MoreOptionsMenu />
        </div>
      </div>

      <div className="w-[95%] border-b border-border-muted" />

      {/* content */}
      <div className="w-[95%] px-2 py-1 flex-1 min-h-0 flex flex-col">
        <FolderTree />
      </div>
    </div>
  );
}
