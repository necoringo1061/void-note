import { getCurrentWindow } from "@tauri-apps/api/window";
import {
  X,
  Minus,
  Maximize
} from 'lucide-react'

export const AppTitlebar = () => {

  const appWindow = getCurrentWindow();

  const minimize = () => {
    appWindow.minimize();  
  }

  const maximize = async () => {
    let maximizeState = await appWindow.isMaximized();

    if (!maximizeState) {
      await appWindow.maximize();
    } else {
      await appWindow.unmaximize();
    }
  }

  const close = async () => {
    await appWindow.close();
  }

  return (
    <header className="h-6 bg-background text-text-primary select-none">
      <nav
        data-tauri-drag-region
        className="mx-auto flex items-center justify-between"
      >
        {/* Brand Area */}
        <div
          data-tauri-drag-region
          className="flex gap-3 items-center ml-3"
        >
          {/* 元のアイコン(icon.png)を赤紫に加工して表示 */}
          <img
            data-tauri-drag-region
            src="/icon.png"
            alt=""
            aria-hidden="true"
            className="h-4 w-4 shrink-0"
            style={{
              filter:
                "hue-rotate(105deg) saturate(1.35) brightness(1.05) drop-shadow(0 0 5px rgba(227, 79, 208, 0.55))",
            }}
          />
          <p
            data-tauri-drag-region
            className="text-[14px] text-text-title font-semibold tracking-[1px]"
          >
            VOID Note
          </p>
        </div>

        <ul className="flex">
          <li>
            {/* Minimaze Button */}
            <button
              onClick={minimize}
              className="
                h-6 w-11 hover:bg-button-hover 
                flex items-center justify-center 
                window-control-button
              "
            >
              <Minus size="16" />
            </button>
          </li>
          <li>
            {/* Maximize Button */}
            <button
              onClick={maximize}
              className="
                h-6 w-11 hover:bg-button-hover
                flex items-center justify-center
                window-control-button
              "
            >
              <Maximize size="16" />                         
            </button>
          </li>
          <li>
            {/* Close App Button */}
            <button
              onClick={close}
              className="
                h-6 w-11 hover:bg-danger
                flex items-center justify-center
                window-control-button
              "
            >
              <X size="16" />
            </button>
          </li>
        </ul>
      </nav>
    </header>
  );
}
