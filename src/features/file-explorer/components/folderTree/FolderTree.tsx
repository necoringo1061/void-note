import { useState, useEffect } from "react";

import {
  getFolderTree,
  deleteEntry,
} from "@/services/fileExplorerService";
import type { ExplorerEntry } from "@/types/explorerEntry";
import { FolderItem } from "./FolderItem";
import { FileItem } from "./FileItem";
import { useFileExplorerStore } from "@/store/fileExplorerStore";
import { useTabsStore } from "@/store/tabsStore";
import { NewItemInput } from "../NewItemInput";
import { ask } from "@tauri-apps/plugin-dialog";
import { ImageItem } from "./ImageItem";
import { canDropOn, dropOn } from "../../utils/dragMove";

export const FolderTree = () => {
  const [items, setItems] = useState<ExplorerEntry[]>([]);

  const vaultPath = useFileExplorerStore((s) => s.vaultPath);
  const creating = useFileExplorerStore((s) => s.creating);
  const treeVersion = useFileExplorerStore((s) => s.treeVersion);
  const reloadTree = useFileExplorerStore((s) => s.reloadTree);
  const setSelected = useFileExplorerStore((s) => s.setSelected);

  const tabs = useTabsStore((s) => s.tabs);
  const closeTab = useTabsStore((s) => s.closeTab);
  const activePath = useTabsStore((s) => s.activePath);

  useEffect(() => {
    const onFocus = () => reloadTree();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  useEffect(() => {
    if (!vaultPath) {
      setItems([]);
      return;
    }

    let cancelled = false;

    const loadTree = async () => {
      try {
        const result = await getFolderTree(vaultPath);

        console.log("Vault Path:", vaultPath);
console.log("Folder Tree:", result);

        if (!cancelled) {
          setItems(result);
        }
      } catch (error) {
        console.error("Failed to load folder tree:", error);
      }
    };

    loadTree();

    return () => {
      cancelled = true;
    };
  }, [vaultPath, treeVersion]);

  const handleBackgroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // 子要素(フォルダ行やファイル行)のクリックは無視し、空きスペースだけ反応させる
    if (e.target !== e.currentTarget) return;
    if (!vaultPath) return;
    setSelected(vaultPath, "folder");
  };

  const openedPath = useFileExplorerStore((s) => s.selected?.path);

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Delete" && e.key !== "Backspace") return;

    // 入力欄(新規作成中など)での Backspace は無視
    if ((e.target as HTMLElement).tagName === "INPUT") return;

    

    // 未選択、またはルート自体は削除しない
    if (!openedPath || openedPath === vaultPath) return;

    e.preventDefault();

    const ok = await ask(`「${openedPath.split(/[/\\]/).pop()}」を削除しますか？`, {
      title: "削除の確認",
      kind: "warning",
    });
    if (!ok) return;

    try {
      await deleteEntry(openedPath);

      // 削除したもの自身、またはその中のパスかどうか
      // (区切り文字まで含めて比べないと、note と note2.md を取り違える)
      const isInside = (p: string) =>
        p === openedPath ||
        p.startsWith(openedPath + "/") ||
        p.startsWith(openedPath + "\\");

      // 削除した項目に含まれるタブをすべて閉じる
      for (const tab of tabs) {
        if (isInside(tab.path)) closeTab(tab.path);
      }

      // 開いていたファイルが消えた場合は、残ったタブの表示中のものに切り替える
      if (openedPath && isInside(openedPath)) {
        setSelected(activePath);
      }

      setSelected(null, null);
      reloadTree();
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  return (
    <div
      className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar py-1"
      onClick={handleBackgroundClick}
      onKeyDown={handleKeyDown}
      onDragOver={(e) => {
        // 空きスペースに重ねたときだけルートへの移動として受ける
        if (e.target !== e.currentTarget || !vaultPath) return;
        if (!canDropOn(vaultPath)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
      }}
      onDrop={(e) => {
        if (e.target !== e.currentTarget || !vaultPath) return;
        e.preventDefault();
        void dropOn(vaultPath);
      }}
    >
      {/* Folders */}
      {items
        .filter((item) => item.type === "folder")
        .map((folder) => (
          <FolderItem key={folder.path} folder={folder} />
        ))}

      {/* Files */}
      {items
        .filter((item) => item.type === "file")
        .map((file) => {
          switch (file.fileType) {
            case "textFile":
              return <FileItem key={file.path} file={file} />;

            case "imageFile":
              return <ImageItem key={file.path} file={file} />;

            case "pdfFile":
            case "audioFile":
              return <FileItem key={file.path} file={file} />;

            case "unknownFile":
              return <FileItem key={file.path} file={file} />;

            default:
              return null;
          }
        })}

      {creating && creating.parentPath === vaultPath && (
        <NewItemInput parentPath={vaultPath!} type={creating.type} />
      )}
    </div>
  );
};
