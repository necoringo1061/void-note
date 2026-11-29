import { load } from "@tauri-apps/plugin-store";

const store = await load("settings.json", {
  defaults: {},
  autoSave: true,
});

const VAULT_KEY = "vaultPath";

// 保存
export const saveVaultPath = async (path: string) => {
  await store.set(VAULT_KEY, path);
  await store.save();
};

// 読み込み
export const loadVaultPath = async (): Promise<string | null> => {
  return await store.get<string>(VAULT_KEY) ?? null;
};

// 削除
export const removeVaultPath = async () => {
  await store.delete(VAULT_KEY);
  await store.save();
};
