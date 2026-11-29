export const getTargetDir = (
  vaultPath: string,
  selectedPath: string | null = null,
  selectedType: string | null = null,
): string => {
  if (!selectedPath) return vaultPath ?? "";
  if (selectedType === "folder") return selectedPath;
  return selectedPath.replace(/[\\/][^\\/]+$/, ""); // ファイルなら親フォルダ
};
