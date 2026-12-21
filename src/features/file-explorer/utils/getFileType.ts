import type { FileType } from "@/types/explorerEntry";

export const getFileType = (fileName: string): FileType => {
  const extension = fileName.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "md":
    case "markdown":
    case "txt":
    case "json":
    case "ts":
    case "tsx":
    case "js":
    case "jsx":
    case "css":
    case "html":
      return "textFile";

    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "webp":
    case "svg":
    case "bmp":
    case "avif":
      return "imageFile";

    case "pdf":
      return "pdfFile";

    case "mp3":
    case "wav":
    case "ogg":
    case "m4a":
    case "aac":
    case "flac":
    case "opus":
      return "audioFile";

    default:
      return "unknownFile";
  }
};