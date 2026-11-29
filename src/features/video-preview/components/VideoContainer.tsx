import { useTabsStore } from "@/store/tabsStore";
import { VideoPreview } from "./VideoPreview";

export const VideoContainer = () => {
  const tabs = useTabsStore((s) => s.tabs);
  const activePath = useTabsStore((s) => s.activePath);

  const videoTabs = tabs.filter(
    (tab) =>
      tab.type === "file" &&
      tab.fileType === "videoFile"
  );

  return (
    <>
      {videoTabs.map((tab) => (
        <VideoPreview
          key={tab.path}
          path={tab.path}
          isActive={activePath === tab.path}
        />
      ))}
    </>
  );
};