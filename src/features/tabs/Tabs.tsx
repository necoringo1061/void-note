import { useTabsStore } from "@/store/tabsStore";
import { TabItem } from "./TabItem";

export const Tabs = () => {
  const tabs = useTabsStore((s) => s.tabs);

  return (
    <div className="flex flex-col items-center h-full min-h-0 p-1">

      {/* Header */}
      <div className="flex items-center justify-between w-[90%] text-text-primary py-1 px-1.5 shrink-0">
        <p className="text-[12px] text-text-disabled font-semibold tracking-wider">
          Tabs
        </p>
      </div>

      {/* Divider */}
      <div className="w-[95%] border-b border-border-muted shrink-0" />

      {/* Content */}
      <div className="w-[95%] px-2 py-1 flex-1 min-h-0 flex flex-col gap-1 overflow-y-auto custom-scrollbar">

        <div className="flex flex-col gap-0.5 shrink-0 pl-3">
          {tabs.map((tab) => (
            <TabItem
              key={tab.path}
              path={tab.path}
              name={tab.name}
            />
          ))}
        </div>
      </div>
    </div>
  );
};