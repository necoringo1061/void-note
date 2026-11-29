export type FolderEntry = {
  type: "folder";
  name: string;
  path: string;
  children: ExplorerEntry[];
}

export type FileType =
  | "textFile"
  | "imageFile"
  | "pdfFile"
  | "unknownFile";

export type FileEntry = {
  type: "file";
  fileType: FileType;
  name: string;
  path: string;
}

export type ExplorerEntry =
  | FolderEntry
  | FileEntry;
