import { EditorView } from "@codemirror/view";
import { join } from "@tauri-apps/api/path";
import { mkdir, writeFile } from "@tauri-apps/plugin-fs";

// 画像をノートの隣の attachments フォルダに保存し、ノートからの相対パスを返す
const saveImage = async (file: File, baseDir: string) => {
  const ext = file.type.split("/")[1] || "png";
  const name = `pasted-${Date.now()}.${ext}`; // 空白を入れない(記法が途切れるため)
  const dir = await join(baseDir, "attachments");
  await mkdir(dir, { recursive: true });
  await writeFile(await join(dir, name), new Uint8Array(await file.arrayBuffer()));
  return `attachments/${name}`;
};

const findImage = (files?: FileList | null) =>
  Array.from(files ?? []).find((f) => f.type.startsWith("image/"));

export const imagePasteExtension = (getBaseDir: () => string) =>
  EditorView.domEventHandlers({
    // クリップボードの画像を貼り付け
    paste(event, view) {
      const file = findImage(event.clipboardData?.files);
      if (!file) return false; // 画像でなければ通常の貼り付け

      event.preventDefault();
      saveImage(file, getBaseDir()).then((rel) => {
        view.dispatch(view.state.replaceSelection(`![](${rel})`));
      });
      return true;
    },

    // 画像ファイルのドラッグ&ドロップ
    drop(event, view) {
      const file = findImage(event.dataTransfer?.files);
      if (!file) return false;

      event.preventDefault();
      const pos = view.posAtCoords({ x: event.clientX, y: event.clientY }) ?? view.state.selection.main.head;
      saveImage(file, getBaseDir()).then((rel) => {
        view.dispatch({ changes: { from: pos, insert: `![](${rel})` } });
      });
      return true;
    },
  });