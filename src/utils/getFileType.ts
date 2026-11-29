export type FileType =
  | "textFile"
  | "imageFile"
  | "videoFile"
  | "audioFile"
  | "pdfFile"
  | "unknownFile"
  | null;

const textExtensions = [
  "md",
  "markdown",
  "txt",
  "json",
  "csv",
];

const imageExtensions = [
  "png",
  "jpeg",
  "jpg",
  "svg",
  "gif",
  "webp",
  "bmp",
];

const videoExtensions = [
  "mp4",
  "webm",
  "mov",
  "avi",
  "mkv",
  "m4v",
  "ogv",
];

const audioExtensions = [
  "mp3",
  "wav",
  "ogg",
  "m4a",
  "aac",
  "flac",
  "opus",
];

export const getFileType = (
  path: string | null
): FileType => {
  if (!path) return null;

  const fileName = path.split(/[/\\]/).pop() || "";
  const lastDot = fileName.lastIndexOf(".");

  const extension =
    lastDot > 0
      ? fileName.slice(lastDot + 1).toLowerCase()
      : "";

  if (textExtensions.includes(extension)) {
    return "textFile";
  }

  if (imageExtensions.includes(extension)) {
    return "imageFile";
  }

  if (videoExtensions.includes(extension)) {
    return "videoFile";
  }

  if (audioExtensions.includes(extension)) {
    return "audioFile";
  }

  if (extension === "pdf") {
    return "pdfFile";
  }

  return "unknownFile";
};