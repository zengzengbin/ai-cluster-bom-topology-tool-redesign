import { useMemo, useState } from "react";
import { BomTable } from "./components/BomTable";
import { InputPanel } from "./components/InputPanel";
import { StorageTopology } from "./components/StorageTopology";
import { ComputeTopology } from "./components/ComputeTopology";
import { ParticleBackground } from "./components/ParticleBackground";
import { ProductHome } from "./components/ProductHome";
import { ManagementTopology } from "./components/ManagementTopology";
import { OverviewTopology } from "./components/OverviewTopology";
import { calculateStorage } from "./domain/storage";
import { buildStorageTopology } from "./domain/storageTopology";
import { buildComputeTopology } from "./domain/computeTopology";
import { calculateComputeBom } from "./domain/compute";
import { calculateInband, calculateOutOfBand } from "./domain/management";
import { buildOverviewTopology } from "./domain/overviewTopology";
import type { ProjectInput } from "./domain/types";

const defaultInput: ProjectInput = {
  computeProduct: "th5t",
  b300Servers: 128,
  allFlashServers: 8,
  hybridStorageServers: 16,
  managementServers: 8,
  storageNicMode: "2x200g"
};

export function App() {
  const [input, setInput] = useState(defaultInput);
  const [atHome, setAtHome] = useState(true);
  const storage = useMemo(() => calculateStorage(input), [input]);
  const topology = useMemo(() => buildStorageTopology(input, storage), [input, storage]);
  const computeTopology = useMemo(() => buildComputeTopology(input.b300Servers, input.computeProduct), [input.b300Servers, input.computeProduct]);
  const computeBom = useMemo(() => calculateComputeBom(input.b300Servers, input.computeProduct), [input.b300Servers, input.computeProduct]);
  const inband = useMemo(() => calculateInband(input), [input]);
  const outOfBand = useMemo(() => calculateOutOfBand(input, inband), [input, inband]);
  const overviewTopology = useMemo(() => buildOverviewTopology(input, computeTopology, topology, inband, outOfBand), [input, computeTopology, topology, inband, outOfBand]);
  const fourNetworkDevices = (computeTopology.supported ? computeTopology.leaf + computeTopology.spine : 0) + storage.metrics.leaf + storage.metrics.spine + inband.metrics.deviceCount + outOfBand.metrics.access + outOfBand.metrics.aggregation;

  if (atHome) return <ProductHome onSelect={(computeProduct) => { setInput((current) => ({ ...current, computeProduct })); setAtHome(false); }} />;

  return (
    <><ParticleBackground /><main className="app-shell">
      <header className="workspace-header"><div><p className="eyebrow">本地离线工作台</p><h1>智算配置工具</h1><p>当前计算网产品：<strong>{input.computeProduct === "th5" ? "TH5" : "TH5T"}</strong></p></div><button className="back-home" type="button" onClick={() => setAtHome(true)}>返回首页</button></header>
      <InputPanel input={input} onChange={setInput} />
      <section className="summary-card"><span>四网网络设备总数</span><strong>{fourNetworkDevices} 台</strong><span>网络设备；计算 / 存储 / 带内 / 带外均由当前输入计算</span></section>
      <section className="result-card"><div><h2>计算网 BOM</h2><p>{computeTopology.supported ? "由当前产品的统一计算结果生成。" : computeTopology.warning}</p></div><BomTable items={computeBom} emptyText="当前规模不生成计算网 BOM" /></section>
      <section className="result-card"><div><h2>计算网拓扑</h2><p>{computeTopology.mode}</p></div><ComputeTopology topology={computeTopology} /></section>
      <section className="summary-card"><span>存储网400G等效接口</span><strong>{storage.metrics.equivalent400Ports}</strong><span>Leaf {storage.metrics.leaf} 台 / Spine {storage.metrics.spine} 台</span></section>
      <section className="result-card"><div><h2>存储网 BOM</h2><p>{storage.notes[0]}</p></div><BomTable items={storage.items} /></section>
      <section className="result-card"><div><h2>存储网拓扑</h2><p>{topology.status}</p></div><StorageTopology topology={topology} /></section>
      <section className="result-card"><div><h2>带内管理网 BOM</h2><p>{inband.notes[0]}</p></div><BomTable items={inband.items} /></section>
      <section className="result-card"><div><h2>带内管理网拓扑</h2><p>服务器 25G 管理接入。</p></div><ManagementTopology title="带内管理网" result={inband} layers={[{ label: "服务器", detail: `${inband.metrics.totalServers} 台 / ${inband.metrics.ports25} 口` }, { label: "带内 Leaf", detail: `${inband.metrics.leaf} 台` }, { label: "管理核心", detail: "2 台" }, { label: "Border / 防火墙", detail: "2 / 2 台" }]} /></section>
      <section className="result-card"><div><h2>带外管理网 BOM</h2><p>{outOfBand.notes[0]}</p></div><BomTable items={outOfBand.items} /></section>
      <section className="result-card"><div><h2>带外管理网拓扑</h2><p>服务器与网络设备管理口统一接入。</p></div><ManagementTopology title="带外管理网" result={outOfBand} layers={[{ label: "管理口", detail: `${outOfBand.metrics.oobPorts} 个` }, { label: "带外接入", detail: `${outOfBand.metrics.access} 台` }, { label: "带外汇聚", detail: "2 台" }]} /></section>
      <section className="result-card"><div><h2>统一大拓扑</h2><p>服务器与四网的代表关系。</p></div><OverviewTopology topology={overviewTopology} /></section>
    </main></>
  );
}
