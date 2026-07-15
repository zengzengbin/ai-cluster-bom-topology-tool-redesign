import { useMemo, useState } from "react";
import { BomTable } from "./components/BomTable";
import { InputPanel } from "./components/InputPanel";
import { clampServerValue } from "./components/InputPanel";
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

type WorkspacePage = "compute" | "storage" | "inband" | "outofband" | "overview";

const workspacePages: Array<{ id: WorkspacePage; label: string }> = [
  { id: "compute", label: "计算网" },
  { id: "storage", label: "存储网" },
  { id: "inband", label: "带内管理网" },
  { id: "outofband", label: "带外管理网" },
  { id: "overview", label: "统一拓扑" }
];

export function App() {
  const [input, setInput] = useState(defaultInput);
  const [atHome, setAtHome] = useState(true);
  const [activePage, setActivePage] = useState<WorkspacePage>("compute");
  const storage = useMemo(() => calculateStorage(input), [input]);
  const topology = useMemo(() => buildStorageTopology(input, storage), [input, storage]);
  const computeTopology = useMemo(() => buildComputeTopology(input.b300Servers, input.computeProduct), [input.b300Servers, input.computeProduct]);
  const computeBom = useMemo(() => calculateComputeBom(input.b300Servers, input.computeProduct), [input.b300Servers, input.computeProduct]);
  const inband = useMemo(() => calculateInband(input), [input]);
  const outOfBand = useMemo(() => calculateOutOfBand(input, inband), [input, inband]);
  const overviewTopology = useMemo(() => buildOverviewTopology(input, computeTopology, topology, inband, outOfBand), [input, computeTopology, topology, inband, outOfBand]);
  const fourNetworkDevices = (computeTopology.supported ? computeTopology.leaf + computeTopology.spine : 0) + storage.metrics.leaf + storage.metrics.spine + inband.metrics.deviceCount + outOfBand.metrics.access + outOfBand.metrics.aggregation;

  if (atHome) return <ProductHome onSelect={(computeProduct) => { setInput((current) => ({ ...current, computeProduct, b300Servers: clampServerValue("b300Servers", current.b300Servers, computeProduct), allFlashServers: clampServerValue("allFlashServers", current.allFlashServers, computeProduct), hybridStorageServers: clampServerValue("hybridStorageServers", current.hybridStorageServers, computeProduct), managementServers: clampServerValue("managementServers", current.managementServers, computeProduct) })); setAtHome(false); }} />;

  return (
    <><ParticleBackground /><main className="app-shell">
      <header className="workspace-header"><div><p className="eyebrow">本地离线工作台</p><h1>智算配置工具</h1><p>当前计算网产品：<strong>{input.computeProduct === "th5" ? "TH5" : "TH5T"}</strong></p></div><button className="back-home" type="button" onClick={() => setAtHome(true)}>返回首页</button></header>
      <InputPanel input={input} onChange={setInput} />
      <section className="summary-card"><span>四网网络设备总数</span><strong>{fourNetworkDevices} 台</strong><span>网络设备；计算 / 存储 / 带内 / 带外均由当前输入计算</span></section>
      <nav className="workspace-tabs" aria-label="工作台子页面" role="tablist">
        {workspacePages.map((page) => <button key={page.id} id={`${page.id}-tab`} type="button" role="tab" aria-selected={activePage === page.id} aria-controls={`${page.id}-page`} onClick={() => setActivePage(page.id)}>{page.label}</button>)}
      </nav>
      {activePage === "compute" && <section className="workspace-page" id="compute-page" role="tabpanel" aria-labelledby="compute-tab">
        <section className="result-card"><div><h2>计算网 BOM</h2><p>{computeTopology.supported ? "由当前产品的统一计算结果生成。" : computeTopology.warning}</p></div><BomTable items={computeBom} emptyText="当前规模不生成计算网 BOM" /></section>
        <section className="result-card"><div><h2>计算网拓扑</h2><p>{computeTopology.mode}</p></div><ComputeTopology topology={computeTopology} /></section>
      </section>}
      {activePage === "storage" && <section className="workspace-page" id="storage-page" role="tabpanel" aria-labelledby="storage-tab">
        <section className="summary-card"><span>存储网400G等效接口</span><strong>{storage.metrics.equivalent400Ports}</strong><span>Leaf {storage.metrics.leaf} 台 / Spine {storage.metrics.spine} 台</span></section>
        <section className="result-card"><div><h2>存储网 BOM</h2><p>{storage.notes[0]}</p></div><BomTable items={storage.items} /></section>
        <section className="result-card"><div><h2>存储网拓扑</h2><p>{topology.status}</p></div><StorageTopology topology={topology} /></section>
      </section>}
      {activePage === "inband" && <section className="workspace-page" id="inband-page" role="tabpanel" aria-labelledby="inband-tab">
        <section className="result-card"><div><h2>带内管理网 BOM</h2><p>{inband.notes[0]}</p></div><BomTable items={inband.items} /></section>
        <section className="result-card"><div><h2>带内管理网拓扑</h2><p>边界、防火墙、Border、核心、接入对与服务器的完整代表关系。</p></div><ManagementTopology title="带内管理网" result={inband} mode="inband" input={input} /></section>
      </section>}
      {activePage === "outofband" && <section className="workspace-page" id="outofband-page" role="tabpanel" aria-labelledby="outofband-tab">
        <section className="result-card"><div><h2>带外管理网 BOM</h2><p>{outOfBand.notes[0]}</p></div><BomTable items={outOfBand.items} /></section>
        <section className="result-card"><div><h2>带外管理网拓扑</h2><p>汇聚、接入、服务器 BMC 与四网设备管理口的完整代表关系。</p></div><ManagementTopology title="带外管理网" result={outOfBand} mode="outofband" input={input} managedDevices={fourNetworkDevices - outOfBand.metrics.access - outOfBand.metrics.aggregation} /></section>
      </section>}
      {activePage === "overview" && <section className="workspace-page" id="overview-page" role="tabpanel" aria-labelledby="overview-tab">
        <section className="result-card"><div><h2>统一大拓扑</h2><p>服务器源区、四张网络与管理对象的代表关系。</p></div><OverviewTopology topology={overviewTopology} input={input} /></section>
      </section>}
    </main></>
  );
}
