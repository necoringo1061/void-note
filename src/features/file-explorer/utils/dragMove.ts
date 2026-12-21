import { message } from "@tauri-apps/plugin-dialog";
import { moveEntry } from "@/services/fileExplorerService";
import { useFileExplorerStore } from "@/store/fileExplorerStore";
import { useTabsStore } from "@/store/tabsStore";

// ドラッグ中の項目(dataTransferはdragover中は中身が読めないので別に持つ)
export type DraggedItem = {
  path: string;
  name: string;
  type: "file" | "folder";
};

let dragged: DraggedItem | null = null;

export const startDrag = (item: DraggedItem) => {
  dragged = item;
};

export const endDrag = () => {
  dragged = null;
};

const parentOf = (path: string) => path.replace(/[\\/][^\\/]+$/, "");

// destDir へ落とせるか(自分自身・自分の子孫・今いる場所は不可)
export const canDropOn = (destDir: string): boolean => {
  if (!dragged) return false;
  if (destDir === dragged.path) return false;
  if (
    destDir.startsWith(dragged.path + "/") ||
    destDir.startsWith(dragged.path + "\\")
  ) {
    return false;
  }
  if (parentOf(dragged.path) === destDir) return false;
  return true;
};

// ドロップ確定: 移動して、タブと選択を新しいパスに追従させる
export const dropOn = async (destDir: string) => {
  const item = dragged;
  if (!item || !canDropOn(destDir)) {
    dragged = null;
    return;
  }
  dragged = null;

  try {
    const newPath = await moveEntry(item.path, destDir);
    if (newPath === item.path) return;

    useTabsStore.getState().renameTab(item.path, newPath, item.name);

    const { selected, setSelected, reloadTree } =
      useFileExplorerStore.getState();
    if (selected?.path && selected.path === item.path) {
      setSelected(newPath, item.type);
    } else if (
      selected?.path &&
      (selected.path.startsWith(item.path + "/") ||
        selected.path.startsWith(item.path + "\\"))
    ) {
      setSelected(newPath + selected.path.slice(item.path.length));
    }
    reloadTree();
  } catch (e) {
    await message(String(e), { title: "移動できません", kind: "error" });
  }
};
