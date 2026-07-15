import type { ComputeTopologyModel } from "./computeTopology";
import type { StorageTopologyModel } from "./storageTopology";
import type { ManagementNetworkResult, ProjectInput } from "./types";

export interface OverviewTopologyModel {
  nodes: Array<{ id: string; label: string; detail: string; x: number; y: number }>;
  links: Array<{ from: string; to: string; label: string }>;
  summary: string[];
}

export function buildOverviewTopology(input: ProjectInput, compute: ComputeTopologyModel, storage: StorageTopologyModel, inband: ManagementNetworkResult, outOfBand: ManagementNetworkResult): OverviewTopologyModel {
  const totalServers = input.b300Servers + input.allFlashServers + input.hybridStorageServers + input.managementServers;
  const nodes = [
    { id: "servers", label: "服务器集群", detail: `B300 ${input.b300Servers} / 全闪 ${input.allFlashServers} / 其他 ${input.hybridStorageServers + input.managementServers}`, x: 120, y: 220 },
    { id: "compute", label: "计算网", detail: compute.supported ? `Leaf ${compute.leaf} / Spine ${compute.spine}` : "三层组网待支持", x: 355, y: 110 },
    { id: "storage", label: "存储网", detail: storage.nodes.length ? `Leaf ${storage.summary.find((item) => item.startsWith("Leaf"))?.replace("Leaf ", "").replace(" 台", "")} / Spine ${storage.summary.find((item) => item.startsWith("Spine"))?.replace("Spine ", "").replace(" 台", "")}` : "未配置", x: 355, y: 325 },
    { id: "inband", label: "带内管理网", detail: `Leaf ${inband.metrics.leaf} / 核心 2`, x: 620, y: 150 },
    { id: "oob", label: "带外管理网", detail: `接入 ${outOfBand.metrics.access} / 汇聚 2`, x: 620, y: 300 }
  ];
  const links = [
    { from: "servers", to: "compute", label: "800G 计算" },
    ...(storage.nodes.length ? [{ from: "servers", to: "storage", label: input.storageNicMode === "2x200g" ? "2×200G 存储" : "400G 存储" }] : []),
    { from: "servers", to: "inband", label: "25G 带内" },
    { from: "servers", to: "oob", label: "管理口" },
    { from: "compute", to: "oob", label: "设备管理口" },
    ...(storage.nodes.length ? [{ from: "storage", to: "oob", label: "设备管理口" }] : []),
    { from: "inband", to: "oob", label: "设备管理口" }
  ];
  return { nodes, links, summary: [`服务器 ${totalServers} 台`, compute.supported ? `计算设备 ${compute.leaf + compute.spine} 台` : "计算网超限", storage.nodes.length ? storage.summary.find((item) => item.startsWith("Leaf")) ?? "存储网已生成" : "未配置存储网", `带内 Leaf ${inband.metrics.leaf} 台`, `带外接入 ${outOfBand.metrics.access} 台`] };
}
