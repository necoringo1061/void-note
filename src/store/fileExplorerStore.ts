import { create } from "zustand";
import { getFileType, type FileType } from "@/utils/getFileType";

type SelectedType = "file" | "folder" | null;
type CreateType = "file" | "folder";

type SelectedItem = {
  type: SelectedType;
  fileType: FileType;
  path: string | null;
};

type FileExplorerState = {
  vaultPath: string | null;
  selected: SelectedItem | null;

  creating: {
    parentPath: string;
    type: CreateType;
  } | null;

  renaming: {
    path: string;
    type: "file" | "folder";
  } | null;

  treeVersion: number;

  setVaultPath: (path: string | null) => void;
  setSelected: (
    path: string | null,
    type?: SelectedType
  ) => void;

  startCreating: (
    parentPath: string,
    type: CreateType
  ) => void;

  cancelCreating: () => void;

  startRenaming: (
    path: string,
    type: "file" | "folder"
  ) => void;

  cancelRenaming: () => void;
  reloadTree: () => void;
};

export const useFileExplorerStore =
  create<FileExplorerState>((set) => ({
    vaultPath: null,
    selected: null,
    creating: null,
    renaming: null,
    treeVersion: 0,

    setVaultPath: (path) =>
      set({ vaultPath: path }),

    setSelected: (path, type = null) =>
      set({
        selected:
          type === null || path === null
            ? null
            : {
                type,
                fileType:
                  type === "file"
                    ? getFileType(path)
                    : null,
                path,
              },
      }),

    startCreating: (parentPath, type) =>
      set({
        creating: { parentPath, type },
      }),

    cancelCreating: () =>
      set({ creating: null }),

    startRenaming: (path, type) =>
      set({
        creating: null,
        renaming: { path, type },
      }),

    cancelRenaming: () =>
      set({ renaming: null }),

    reloadTree: () =>
      set((state) => ({
        treeVersion: state.treeVersion + 1,
      })),
  }));