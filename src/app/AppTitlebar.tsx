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
          {/* 赤紫グラデーションのブランドアイコン */}
          <svg
            data-tauri-drag-region
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{
              filter:
                "drop-shadow(0 0 5px rgba(227, 79, 208, 0.65))",
            }}
          >
            <defs>
              <linearGradient
                id="void-icon-gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#ff4d8d" />
                <stop offset="55%" stopColor="#e34fd0" />
                <stop offset="100%" stopColor="#9b5cff" />
              </linearGradient>
            </defs>
            <path
              d="M12 2 L21 12 L12 22 L3 12 Z"
              fill="none"
              stroke="url(#void-icon-gradient)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle
              cx="12"
              cy="12"
              r="3"
              fill="url(#void-icon-gradient)"
            />
          </svg>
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
