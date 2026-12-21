import { invoke } from "@tauri-apps/api/core";


import { readDir } from "@tauri-apps/plugin-fs";

export const createFolder = (parentPath: string, name: string) => {
  return invoke<string>("create_folder", { parentPath, name });
};


export const readTextFile = (path: string) => {
  return invoke<string>("read_text_file", { path });
};

export const writeTextFile = (path: string, content: string) => {
  return invoke<void>("write_text_file", { path, content });
};

export const createFile = (parentPath: string, name: string) => {
  return invoke<string>("create_file", { parentPath, name });
};

export const deleteEntry = (path: string) => {
  return invoke<void>("delete_entry", { path });
};

export const renameItem = (oldPath: string, newName: string): Promise<string> =>
  invoke<string>("rename_item", { oldPath, newName });

export const moveEntry = (oldPath: string, destDir: string): Promise<string> =>
  invoke<string>("move_entry", { oldPath, destDir });

import { join } from "@tauri-apps/api/path";
import { open } from "@tauri-apps/plugin-dialog";

import type { ExplorerEntry } from "@/types/explorerEntry";
import { getFileType } from "@/features/file-explorer/utils/getFileType";

export const selectVault = async (): Promise<string | null> => {
  const selected = await open({
    directory: true,
    multiple: false,
    title: "Select Vault",
  });

  return selected;
}

const collator = new Intl.Collator("ja", {
  numeric: true,       // note2 < note10 になる
  sensitivity: "base", // 大文字小文字を区別しない
});

const sortEntries = (entries: ExplorerEntry[]): ExplorerEntry[] =>
  [...entries].sort((a, b) => {
    // フォルダを先、ファイルを後
    if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
    return collator.compare(a.name, b.name);
  });

export const getFolderTree = async (
  parentPath: string
): Promise<ExplorerEntry[]> => {
  const entries = await readDir(parentPath);

  const result = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory || entry.isFile)
      .map(async (entry): Promise<ExplorerEntry> => {
        const path = await join(parentPath, entry.name);

        if (entry.isDirectory) {
          return {
            type: "folder",
            name: entry.name,
            path,
            children: await getFolderTree(path),
          };
        }

        return { type: "file", name: entry.name, path, fileType: getFileType(entry.name) };
      })
  );

  return sortEntries(result);
};
