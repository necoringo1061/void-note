import { convertFileSrc } from "@tauri-apps/api/core";

type Props = {
  path: string;
};

// PDFはWebView組み込みのビューアで表示する(拡大・検索・ページ移動つき)
export const PdfPreview = ({ path }: Props) => {
  const src = convertFileSrc(path);
  const name = path.split(/[/\\]/).pop();

  return (
    <div className="flex-1 min-h-0 min-w-0 w-full flex flex-col overflow-hidden">
      <iframe
        key={path}
        src={src}
        title={name}
        className="flex-1 min-h-0 w-full border-0 bg-surface"
      />
    </div>
  );
};
