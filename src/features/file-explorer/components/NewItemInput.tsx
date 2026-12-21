import { useEffect, useRef, useState } from "react";
import { Folder, FileText } from "lucide-react";
import {
  createFolder,
  createFile,
  renameItem,
} from "@/services/fileExplorerService";
import { useFileExplorerStore } from "@/store/fileExplorerStore";
import { useTabsStore } from "@/store/tabsStore";

type Props = {
  parentPath: string;
  type: "file" | "folder"; // 何を作るか
  depth?: number; // インデントの深さ(ルート直下は 0)
  changeName?: string; // 名前変更時の元の名前
  oldPath?: string; // 名前変更時の元のパス(渡されたら名前変更として処理)
};

export const NewItemInput = ({
  parentPath,
  type,
  depth = 0,
  changeName = "",
  oldPath,
}: Props) => {
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const Icon = type === "file" ? FileText : Folder;

  const cancelRenaming = useFileExplorerStore((s) => s.cancelRenaming);
  const cancelCreating = useFileExplorerStore((s) => s.cancelCreating);
  const setSelected = useFileExplorerStore((s) => s.setSelected);
  const reloadTree = useFileExplorerStore((s) => s.reloadTree);

  const openTab = useTabsStore((s) => s.openTab);
  const renameTab = useTabsStore((s) => s.renameTab);

  // 表示時にフォーカスして文字を選択状態にする
  useEffect(() => {
    // ダブルクリックの mouseup に選択を上書きされないよう、1フレーム遅らせる
    const id = requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();

      // ファイルは拡張子を除いた部分だけ選択、それ以外は全選択
      const dot = changeName.lastIndexOf(".");
      if (type === "file" && dot > 0) {
        el.setSelectionRange(0, dot);
      } else {
        el.select();
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const close = () => {
    // 入力欄が消えるときの onBlur で submit が走らないようにする
    submitting.current = true;
    cancelCreating();
    cancelRenaming();
  };

  const submit = async (rawName: string) => {
    if (submitting.current) return;

    const name = rawName.trim();

    // 空のまま、または名前が変わっていないなら、キャンセル扱い
    if (name === "" || name === changeName) {
      close();
      return;
    }

    submitting.current = true;
    try {
      if (oldPath) {
        // 名前変更(開いているパスは変更前に控えておく)
        const openedPath = useFileExplorerStore.getState().selected?.path;
        const newPath = await renameItem(oldPath, name);

        // 開いているタブのパスも新しい名前に追従させる
        // (フォルダの名前変更では中身のタブもまとめて付け替える)
        renameTab(oldPath, newPath, name);

        if (openedPath === oldPath) {
          setSelected(newPath, type);
        } else if (
          openedPath?.startsWith(oldPath + "/") ||
          openedPath?.startsWith(oldPath + "\\")
        ) {
          setSelected(newPath + openedPath.slice(oldPath.length));
        } else {
          setSelected(newPath, type);
        }
      } else if (type === "file") {
        const path = await createFile(parentPath, name);
        setSelected(path, "file");
        openTab(path, name);
      } else {
        const path = await createFolder(parentPath, name);
        setSelected(path, "folder");
      }
      close();
      reloadTree();
    } catch (e) {
      setError(String(e)); // 入力欄は残してエラーを表示
      submitting.current = false;
    }
  };

  return (
    <div className="min-w-0 mt-1 mb-1" style={{ paddingLeft: depth * 12 }}>
      <div className="flex items-center gap-1 px-0.5">
        <Icon size={15} strokeWidth={1.7} className="shrink-0 ml-1 text-text-primary" />
        <input
          ref={inputRef}
          placeholder={type === "file" ? "新しいノート" : "新しいフォルダ"}
          defaultValue={changeName}
          className="
            flex-1 min-w-0 px-1
            text-[14px] text-text-primary
            bg-button-hover outline-none
            rounded-[5px]
            select-text
          "
          onChange={() => setError(null)}
          onKeyDown={(e) => {
            // 日本語入力の変換確定の Enter は無視する
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Enter") submit(e.currentTarget.value);
            if (e.key === "Escape") close();
          }}
          onBlur={(e) => {
            // 入力欄の外をクリックしたら確定(空・未変更ならキャンセル)
            submit(e.currentTarget.value);
          }}
        />
      </div>
      {error && (
        <p className="ml-6 mt-0.5 text-[12px] text-red-400">{error}</p>
      )}
    </div>
  );
};