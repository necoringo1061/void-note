import { useSettingsStore, DEFAULT_SETTINGS } from "@/store/settingsStore";
import { selectVault } from "@/services/fileExplorerService";
import { saveVaultPath } from "@/services/vaultStorage";
import { useFileExplorerStore } from "@/store/fileExplorerStore";

type SliderProps = {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
};

const Slider = ({ label, value, display, min, max, step, onChange }: SliderProps) => (
  <label className="flex flex-col gap-1">
    <span className="flex items-baseline justify-between text-[13px] text-text-primary">
      {label}
      <span className="text-text-muted text-[12px]">{display}</span>
    </span>
    <input
      type="range"
      className="w-full accent-primary"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.currentTarget.value))}
    />
  </label>
);

export const SettingsPanel = () => {
  const fontSize = useSettingsStore((s) => s.fontSize);
  const lineHeight = useSettingsStore((s) => s.lineHeight);
  const contentWidth = useSettingsStore((s) => s.contentWidth);
  const autosaveDelay = useSettingsStore((s) => s.autosaveDelay);
  const update = useSettingsStore((s) => s.update);
  const reset = useSettingsStore((s) => s.reset);

  const vaultPath = useFileExplorerStore((s) => s.vaultPath);
  const setVaultPath = useFileExplorerStore((s) => s.setVaultPath);

  return (
    <div className="flex flex-col gap-4 p-3">
      <h2 className="text-[14px] font-semibold text-text-primary">設定</h2>

      <Slider
        label="文字サイズ"
        value={fontSize}
        display={`${fontSize}px`}
        min={13}
        max={20}
        step={0.5}
        onChange={(v) => update({ fontSize: v })}
      />
      <Slider
        label="行間"
        value={lineHeight}
        display={lineHeight.toFixed(2)}
        min={1.4}
        max={2.2}
        step={0.05}
        onChange={(v) => update({ lineHeight: v })}
      />
      <Slider
        label="本文の幅"
        value={contentWidth}
        display={`${contentWidth}px`}
        min={560}
        max={1000}
        step={20}
        onChange={(v) => update({ contentWidth: v })}
      />
      <Slider
        label="自動保存までの時間"
        value={autosaveDelay}
        display={`${(autosaveDelay / 1000).toFixed(1)}秒`}
        min={200}
        max={3000}
        step={100}
        onChange={(v) => update({ autosaveDelay: v })}
      />

      <div className="border-t border-border pt-3 flex flex-col gap-2">
        <span className="text-[13px] text-text-primary">Vault</span>
        <span className="text-[12px] text-text-muted break-all">
          {vaultPath ?? "未選択"}
        </span>
        <button
          className="self-start text-[13px] px-2 py-1 rounded-[5px] bg-button-hover hover:bg-button-muted-hover text-text-primary"
          onClick={async () => {
            const path = await selectVault();
            if (!path) return;
            await saveVaultPath(path);
            setVaultPath(path);
          }}
        >
          Vaultを変更
        </button>
      </div>

      <button
        className="self-start text-[13px] px-2 py-1 rounded-[5px] hover:bg-button-hover text-text-muted"
        onClick={reset}
      >
        初期値に戻す（{DEFAULT_SETTINGS.fontSize}px / {DEFAULT_SETTINGS.lineHeight} /{" "}
        {DEFAULT_SETTINGS.contentWidth}px）
      </button>
    </div>
  );
};
