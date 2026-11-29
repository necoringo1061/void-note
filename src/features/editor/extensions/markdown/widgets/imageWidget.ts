import { EditorView, WidgetType } from "@codemirror/view";
import { convertFileSrc } from "@tauri-apps/api/core";
import { join } from "@tauri-apps/api/path";

export class ImageWidget extends WidgetType {
  constructor(
    readonly src: string,
    readonly alt: string,
    readonly baseDir: string
  ) {
    super();
  }

  eq(other: ImageWidget) {
    return (
      other.src === this.src &&
      other.alt === this.alt &&
      other.baseDir === this.baseDir
    );
  }

  toDOM() {
    const img = document.createElement("img");
    img.alt = this.alt;
    img.className = "cm-image";

    (async () => {
      if (/^(https?:|data:)/.test(this.src)) {
        img.src = this.src;
      } else if (this.baseDir) {
        const full = await join(this.baseDir, decodeURI(this.src));
        img.src = convertFileSrc(full); // ← これが無いと C:\... のまま
      }
    })();

    img.onload = () => EditorView.findFromDOM(img)?.requestMeasure();

    return img;
  }

  ignoreEvent() {
    return false; // クリックをエディタに渡して、カーソルを画像の境界に置かせる
  }
}