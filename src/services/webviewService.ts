import { invoke } from "@tauri-apps/api/core";

type BrowserAction =
  | "back"
  | "forward"
  | "reload"
  | "navigate";

export const browserAction = (
  label: string,
  action: BrowserAction,
  url?: string
) => {
  return invoke<void>("browser_action", {
    label,
    action,
    url: url ?? null,
  });
};
