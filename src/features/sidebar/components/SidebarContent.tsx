import { NavigationItem } from "../types/types";
import { FileExplorer } from "@/features/file-explorer/components/FileExplorer";
import { Outline } from "@/features/outline/components/Outline";
import { Tabs } from "@/features/tabs/Tabs";
import { SettingsPanel } from "@/features/settings/components/SettingsPanel";
import { useTabsStore } from "@/store/tabsStore";

type Props = {
  activeItem: NavigationItem;
  width: number;
  outlineContent: string | null;
};

export const SidebarContent = ({
  activeItem,
  width,
  outlineContent,
}: Props) => {
  const isTabsVisible = useTabsStore((s) => s.isTabsVisible);

  return (
    <div
      className="h-full shrink-0 overflow-hidden flex flex-col"
      style={{ width }}
    >
      {/* FileExplorer / Outline */}
      <div
        className="flex-1 min-h-0 overflow-y-auto"
        style={{ minWidth: 180 }}
      >
        {activeItem === "folder" && (
          <FileExplorer />
        )}

        {activeItem === "outline" && (
          <Outline content={outlineContent} />
        )}

        {activeItem === "settings" && (
          <SettingsPanel />
        )}
      </div>

      {/* Tabs */}
      {isTabsVisible && (
        <div className="flex flex-col shrink-0 h-[50%] max-h-[50%] min-h-0 border-t border-border overflow-hidden">
          <Tabs />
        </div>
      )}
    </div>
  );
};
