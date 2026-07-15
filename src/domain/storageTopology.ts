import type { ComputeProduct, ProjectInput, StorageNetworkResult, StorageNicMode } from "./types";

export interface StorageTopologyNode {
  id: string;
  label: string;
  detail: string;
  x: number;
  y: number;
}

export interface StorageTopologyLink {
  from: string;
  to: string;
  label: string;
}

export interface StorageTopologyRegion {
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StorageTopologyModel {
  status: string;
  storageNicMode: StorageNicMode;
  computeProduct: ComputeProduct;
  portsPerLeaf: number;
  nodes: StorageTopologyNode[];
  links: StorageTopologyLink[];
  regions: StorageTopologyRegion[];
  summary: string[];
  legend: string[];
}

export function buildStorageTopology(input: ProjectInput, result: StorageNetworkResult): StorageTopologyModel {
  const { metrics } = result;

  if (!metrics.enabled) {
    return { status: "未配置存储网", storageNicMode: input.storageNicMode, computeProduct: input.computeProduct, portsPerLeaf: metrics.portsPerLeaf, nodes: [], links: [], regions: [], summary: [], legend: [] };
  }

  const regions: StorageTopologyRegion[] = [
    { label: "存储核心区", x: 80, y: 18, width: 620, height: 78 },
    { label: "存储接入区", x: 80, y: 120, width: 620, height: 100 },
    { label: "服务器存储接口", x: 80, y: 246, width: 620, height: 88 }
  ];

  const nodes: StorageTopologyNode[] = [
    { id: "leaf-1", label: "存储 LEAF 1", detail: `共 ${metrics.leaf} 台`, x: 260, y: 180 },
    { id: "leaf-2", label: "存储 LEAF 2", detail: `共 ${metrics.leaf} 台`, x: 520, y: 180 }
  ];
  const links: StorageTopologyLink[] = [];

  if (metrics.spine > 0) {
    nodes.push({ id: "spine", label: "存储 SPINE", detail: `${metrics.spine} 台`, x: 390, y: 58 });
    links.push({ from: "leaf-1", to: "spine", label: "400G" }, { from: "leaf-2", to: "spine", label: "400G" });
  }

  if (input.storageNicMode === "2x200g") {
    nodes.push(
      { id: "server-200g-a", label: "服务器 200G A", detail: "代表存储接口", x: 260, y: 300 },
      { id: "server-200g-b", label: "服务器 200G B", detail: "代表存储接口", x: 520, y: 300 }
    );
    links.push({ from: "server-200g-a", to: "leaf-1", label: "200G" }, { from: "server-200g-b", to: "leaf-2", label: "200G" });
  } else {
    nodes.push({ id: "server-400g", label: "服务器 400G", detail: "代表存储接口", x: 390, y: 300 });
    links.push({ from: "server-400g", to: "leaf-1", label: "400G" });
  }

  return {
    status: "存储网已生成",
    storageNicMode: input.storageNicMode,
    computeProduct: input.computeProduct,
    portsPerLeaf: metrics.portsPerLeaf,
    nodes,
    links,
    regions,
    summary: [`B300 ${input.b300Servers} 台`, `全闪 ${input.allFlashServers} 台`, `Leaf ${metrics.leaf} 台`, `Spine ${metrics.spine} 台`],
    legend: ["实线为代表链路", "图中仅展示代表设备，数量以摘要为准"]
  };
}
