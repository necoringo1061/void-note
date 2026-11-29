import React, { useEffect, useRef, useState } from "react";

import { Sidebar } from "../features/sidebar/components/Sidebar";
import { MarkdownEditor } from "@/features/editor/components/MarkdownEditor";
import { VideoContainer } from "@/features/video-preview/components/VideoContainer";

import { ImagePreview } from "@/features/image-preview/components/ImagePreview";
import { AudioPreview } from "@/features/audio-preview/components/AudioPreview";

import {
  readTextFile,
  writeTextFile,
} from "@/services/fileExplorerService";

import { loadVaultPath } from "@/services/vaultStorage";

import { useFileExplorerStore } from "@/store/fileExplorerStore";
import { useTabsStore } from "@/store/tabsStore";

export const AppMain = () => {

  // ==============================
  // Store
  // ==============================

  const setVaultPath = useFileExplorerStore(
    (s) => s.setVaultPath
  );

  const activeTab = useTabsStore((s) =>
    s.tabs.find((tab) => tab.path === s.activePath)
  );

  const activePath = activeTab?.path ?? null;
  const selectedFileType = activeTab?.fileType ?? null;


  // ==============================
  // Sidebar
  // ==============================

  const [sidebarViewWidth, setSidebarViewWidth] =
    useState(200);

  const isResizing = useRef(false);
  const startX = useRef(0);
  const startWidth = useRef(0);

  // 閉じる前の幅を記憶
  const lastWidth = useRef(200);

  useEffect(() => {
    if (sidebarViewWidth > 0) {
      lastWidth.current = sidebarViewWidth;
    }
  }, [sidebarViewWidth]);

  const openSidebar = () => {
    setSidebarViewWidth(lastWidth.current);
  };

  const closeSidebar = () => {
    setSidebarViewWidth(0);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();

    isResizing.current = true;
    startX.current = e.clientX;
    startWidth.current = sidebarViewWidth;
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;

      const diff = e.clientX - startX.current;
      const newWidth = startWidth.current + diff;

      setSidebarViewWidth(
        Math.min(500, Math.max(180, newWidth))
      );
    };

    const handleMouseUp = () => {
      isResizing.current = false;
    };

    window.addEventListener(
      "mousemove",
      handleMouseMove
    );

    window.addEventListener(
      "mouseup",
      handleMouseUp
    );

    return () => {
      window.removeEventListener(
        "mousemove",
        handleMouseMove
      );

      window.removeEventListener(
        "mouseup",
        handleMouseUp
      );
    };
  }, []);


  // ==============================
  // Editor
  // ==============================

  const [content, setContent] = useState("");

  // 読み込み済みのファイルパス
  const [loadedPath, setLoadedPath] =
    useState<string | null>(null);

  // 読み込み状態
  const [isLoading, setIsLoading] = useState(false);


  // ==============================
  // Vault Restore
  // ==============================

  useEffect(() => {
    const restoreVault = async () => {
      try {
        const path = await loadVaultPath();

        if (path) {
          setVaultPath(path);
        }

      } catch (error) {
        console.error(
          "Failed to restore vault:",
          error
        );
      }
    };

    restoreVault();
  }, [setVaultPath]);


  // ==============================
  // File Loading
  // ==============================

  useEffect(() => {

    let cancelled = false;

    const loadFile = async () => {
      setIsLoading(true);
      setContent("");
      setLoadedPath(null);

      try {

        // テキストファイルだけ読み込む
        if (selectedFileType === "textFile" && activePath != null) {
          const text = await readTextFile(activePath);

          if (cancelled) return;

          setContent(text);
        }

        // 画像は ImagePreview に任せる
        if (cancelled) return;

        setLoadedPath(activePath);

      } catch (error) {
        if (cancelled) return;

        console.error(
          "Failed to read file:",
          error
        );

        setContent("");
        setLoadedPath(null);

      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadFile();

    return () => {
      cancelled = true;
    };

  }, [
    activePath,
    selectedFileType,
  ]);


  // ==============================
  // Auto Save
  // ==============================

  useEffect(() => {

    // ファイルタブのテキストファイルのみ保存
    if (
      selectedFileType !== "textFile" ||
      isLoading ||
      !activePath ||
      loadedPath !== activePath
    ) {
      return;
    }

    const timer = setTimeout(() => {
      writeTextFile(activePath, content)
        .catch((error) => {
          console.error(
            "Failed to save file:",
            error
          );
        });
    }, 500);

    return () => clearTimeout(timer);

  }, [
    content,
    activePath,
    loadedPath,
    isLoading,
    selectedFileType,
  ]);


  // ==============================
  // Render
  // ==============================

  return (
    <main className="
      flex-1 min-h-0 min-w-0
      bg-background flex
      px-1 pt-0.5 pb-1
      select-none overflow-hidden
    ">

      {/* Sidebar */}
      <div className="
        w-fit min-h-0 shrink-0
        border border-border
        rounded-[10px]
        flex overflow-hidden
        bg-surface
      ">
        <Sidebar
          sidebarViewWidth={sidebarViewWidth}
          isOpen={sidebarViewWidth > 0}
          onOpen={openSidebar}
          onClose={closeSidebar}
        />
      </div>

      {/* Sidebar Resize */}
      <div
        className="
          w-2 shrink-0
          cursor-e-resize rounded-full
        "
        onMouseDown={handleMouseDown}
      />

      {/* Content Area */}
      <div className="
        relative
        flex-1 min-h-0 min-w-0
        border border-border
        rounded-[10px]
        flex items-center flex-col
        overflow-hidden
        bg-surface
      ">

        <VideoContainer />

          <>
            {activePath &&
            loadedPath === activePath &&
            !isLoading ? (

              <>
                {selectedFileType === "textFile" && (
                  <MarkdownEditor
                    key={activePath}
                    content={content}
                    filePath={activePath}
                    onChange={setContent}
                  />
                )}

                {selectedFileType === "imageFile" && (
                  <ImagePreview path={activePath} />
                )}


                {selectedFileType === "audioFile" && (
                  <AudioPreview path={activePath} />
                )}

                {(
                  selectedFileType === "pdfFile" ||
                  selectedFileType === "unknownFile"
                ) && (
                  <div className="flex-1 flex items-center justify-center text-text-muted">
                    このファイル形式には対応していません
                  </div>
                )}
              </>

            ) : isLoading ? (

              <div className="flex-1 flex items-center justify-center text-text-muted">
                読み込み中...
              </div>

            ) : (

              <div className="flex-1 flex items-center justify-center text-text-muted">
                ファイルが開かれていません
              </div>

            )}
          </>
        )

      </div>
    </main>
  );
};