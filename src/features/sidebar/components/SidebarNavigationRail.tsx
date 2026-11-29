import { Folders, Summary, PanelTop, Settings } from "lucide-react";
import { NavigationItem } from "../types/types";
import { useTabsStore } from "@/store/tabsStore";
import { ToggleButton } from "@/components/ToggleButton";
import { Button } from "@/components/Button";

type Props = {
  activeItem: NavigationItem;
  setActiveItem: (item: NavigationItem) => void;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
};

export const SidebarNavigationRail = ({
  activeItem,
  setActiveItem,
  isOpen,
  onOpen,
  onClose,
}: Props) => {
  const isTabsVisible = useTabsStore((s) => s.isTabsVisible);
  const setTabsVisible = useTabsStore((s) => s.setTabsVisible);

  const handleClick = (item: NavigationItem) => {
    if (isOpen && activeItem === item) {
      onClose();
      return;
    }

    setActiveItem(item);
    if (!isOpen) onOpen();
  };

  const isActive = (item: NavigationItem) =>
    isOpen && activeItem === item;

  return (
    <nav className={`h-full flex flex-col flex-1 ${isOpen ? "border-r border-border" : ""}`}>
     <ul className="flex flex-col flex-1 gap-1 p-1.5">

        {/* Tabs */}
        <li>
          <ToggleButton
            className="w-8 h-8"
            isActive={isTabsVisible}
            tooltip="Tabs"
            onClick={() => {
              setTabsVisible(!isTabsVisible)
              handleClick("tabs");
            }}
          >
            <PanelTop size={24} strokeWidth={1.7} />
          </ToggleButton>
        </li>

        {/* Folder */}
        <li>
          <ToggleButton
            onClick={() => handleClick("folder")}
            isActive={isActive("folder")}
            className="w-8 h-8"
            tooltip="Folder"
          >
            <Folders size={24} strokeWidth={1.7} />
          </ToggleButton>
        </li>

        {/* Outline */}
        <li>
          <ToggleButton
            onClick={() => handleClick("outline")}
            isActive={isActive("outline")}
            className="w-8 h-8"
            tooltip="Outline"
          >
            <Summary size={24} strokeWidth={1.7} />
          </ToggleButton>
        </li>

        <li className="mt-auto">
          <Button
            className="w-8 h-8"
            tooltip="settings"
          >
            <Settings size={24} strokeWidth={1.7} />
          </Button>
        </li>
      </ul>
    </nav>
  );
};