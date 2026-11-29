import { useFileExplorerStore } from "@/store/fileExplorerStore";
import { useTabsStore } from "@/store/tabsStore";
import { X } from "lucide-react";

type Props = {
  path: string;
  name: string;
};

export const TabItem = ({
  path,
  name,
}: Props) => {
  const setSelected = useFileExplorerStore(
    (s) => s.setSelected
  );

  const isActive = useTabsStore(
    (s) => s.activePath === path
  );

  const setActive = useTabsStore((s) => s.setActive);
  const closeTab = useTabsStore((s) => s.closeTab);

  const handleOpen = () => {
    setActive(path);
    setSelected(path, "file");
  };

  const handleClose = () => {
    closeTab(path);

    const nextActivePath =
      useTabsStore.getState().activePath;

    setSelected(nextActivePath, "file");
  };

  return (
    <div
      className={`
        group
        flex items-center gap-1
        w-full min-w-0
        px-1.5 py-0.5
        rounded-[5px]
        text-text-primary text-[13px]
        hover:bg-button-muted-hover
        ${isActive ? "bg-button-hover" : ""}
      `}
      onAuxClick={(e) => {
        if (e.button === 1) handleClose();
      }}
    >
      {/* Tab Name */}
      <button
        onClick={handleOpen}
        className="flex-1 min-w-0 truncate text-left"
        title={name}
      >
        {name}
      </button>

      {/* Close Button */}
      <button
        onClick={handleClose}
        className={`
          flex items-center justify-center
          w-5 h-5 shrink-0
          rounded-[3px]
          text-text-muted
          hover:bg-button-muted-hover
          hover:text-text-primary
          group-hover:opacity-100
          focus-visible:opacity-100
          ${isActive ? "opacity-100" : "opacity-0"}
        `}
        title="Close Tab"
        aria-label={`Close ${name}`}
      >
        <X size={14} strokeWidth={1.7} />
      </button>
    </div>
  );
};