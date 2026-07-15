import type { ComputeProduct, ProjectInput, StorageNicMode } from "../domain/types";

interface InputPanelProps {
  input: ProjectInput;
  onChange: (input: ProjectInput) => void;
}

const serverFields: Array<{ key: "b300Servers" | "allFlashServers" | "hybridStorageServers" | "managementServers"; label: string }> = [
  { key: "b300Servers", label: "B300 GPU服务器" },
  { key: "allFlashServers", label: "全闪存储服务器" },
  { key: "hybridStorageServers", label: "混闪存储服务器" },
  { key: "managementServers", label: "管理服务器" }
];

const storageModes: Array<{ value: StorageNicMode; label: string }> = [
  { value: "none", label: "不配置存储网" },
  { value: "1x400g", label: "1×400G" },
  { value: "2x400g", label: "2×400G" },
  { value: "2x200g", label: "2×200G" }
];

export const serverLimits: Record<ComputeProduct, { b300Servers: { min: number; max: number }; otherServers: { min: number; max: number } }> = {
  th5t: { b300Servers: { min: 1, max: 224 }, otherServers: { min: 0, max: 64 } },
  th5: { b300Servers: { min: 1, max: 960 }, otherServers: { min: 0, max: 128 } }
};

export function clampServerValue(key: (typeof serverFields)[number]["key"], value: number, product: ComputeProduct) {
  const limit = key === "b300Servers" ? serverLimits[product].b300Servers : serverLimits[product].otherServers;
  return Math.min(limit.max, Math.max(limit.min, Math.trunc(value) || 0));
}

export function InputPanel({ input, onChange }: InputPanelProps) {
  function updateServer(key: (typeof serverFields)[number]["key"], value: string) {
    onChange({ ...input, [key]: clampServerValue(key, Number(value), input.computeProduct) });
  }

  return (
    <section className="input-panel" aria-label="参数输入">
      <h2>参数输入</h2>
      <p>存储网卡模式同时作用于 B300 与全闪服务器。</p>
      <div className="field-grid">
        {serverFields.map((field) => (
          <label key={field.key}>
            <span>{field.label}</span>
            <span className="number-input-wrap">
              <input aria-label={field.label} type="number" min={field.key === "b300Servers" ? serverLimits[input.computeProduct].b300Servers.min : serverLimits[input.computeProduct].otherServers.min} max={field.key === "b300Servers" ? serverLimits[input.computeProduct].b300Servers.max : serverLimits[input.computeProduct].otherServers.max} value={input[field.key]} onChange={(event) => updateServer(field.key, event.target.value)} />
              <span className="input-watermark" aria-hidden="true">{field.key === "b300Servers" ? `范围 ${serverLimits[input.computeProduct].b300Servers.min}–${serverLimits[input.computeProduct].b300Servers.max}` : `范围 ${serverLimits[input.computeProduct].otherServers.min}–${serverLimits[input.computeProduct].otherServers.max}`}</span>
            </span>
          </label>
        ))}
        <label>
          <span>存储网卡模式</span>
          <select aria-label="存储网卡模式" value={input.storageNicMode} onChange={(event) => onChange({ ...input, storageNicMode: event.target.value as StorageNicMode })}>
            {storageModes.map((mode) => <option key={mode.value} value={mode.value}>{mode.label}</option>)}
          </select>
        </label>
      </div>
    </section>
  );
}
