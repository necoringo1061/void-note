import { Ellipsis } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { selectVault } from "@/services/fileExplorerService";
import { saveVaultPath } from "@/services/vaultStorage";
import { useFileExplorerStore } from "@/store/fileExplorerStore";

export const MoreOptionsMenu = () => {
  
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const setVaultPath = useFileExplorerStore((s) => s.setVaultPath);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div ref={menuRef} className="relative flex items-center whitespace-nowrap">
      <button
        className="rounded-[5px] hover:bg-button-muted-hover p-0.5"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Ellipsis size={18} strokeWidth={1.7} />
      </button>
      
      {isOpen && (
        <div className="absolute top-full right-0 z-50 bg-menu flex flex-col border border-border-muted rounded-[5px] p-0.5">
          <button 
            onClick={async () => {
              const path = await selectVault();
              if (path) {
                await saveVaultPath(path);
                setVaultPath(path);
              }

              if (path === null) return;

              setVaultPath(path);
              console.log(path);
              setIsOpen(false);
            }}
            className="text-[14px] border-border px-1 rounded-[3px] hover:bg-button-hover">
            select vault
          </button>

          <div className="border-b border-border mt-0.5 mb-0.5" />
          <button className="text-[14px] border-border-muted px-1 rounded-[3px] hover:bg-button-hover">
            select vault
          </button>
        </div>
      )}
    </div>
  );
}
