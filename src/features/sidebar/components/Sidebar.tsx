import { useState } from "react";
import { SidebarNavigationRail } from "./SidebarNavigationRail";
import { SidebarContent } from "./SidebarContent";
import type { NavigationItem } from "../types/types"

type Props = {
  sidebarViewWidth: number;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  outlineContent: string | null;
}

export const Sidebar = ({
  sidebarViewWidth,
  isOpen,
  onOpen,
  onClose,
  outlineContent,
}: Props) => {

  const [activeNavigationItem, setActiveNavigationItem] =
    useState<NavigationItem>("folder");

  return (
    <aside className="flex-1 flex min-h-0 items-center">
      <SidebarNavigationRail
        activeItem={activeNavigationItem}
        setActiveItem={setActiveNavigationItem}
        isOpen={isOpen}
        onOpen={onOpen}
        onClose={onClose}
      />
      <SidebarContent
        activeItem={activeNavigationItem}
        width={sidebarViewWidth}
        outlineContent={outlineContent}
      />
    </aside>
  );
}