import { calculateComputeMetrics } from "./compute";
import type { ComputeProduct } from "./types";

export interface ComputeTopologyModel {
  mode: "双Spine直连" | "虚拟双平面" | "物理双平面" | "三层后续支持";
  b300Servers: number;
  product: ComputeProduct;
  serversPerPod: number;
  maximumServers: number;
  pods: number[];
  leaf: number;
  spine: number;
  cx8: number;
  supported: boolean;
  warning: string | null;
}

export function buildComputeTopology(b300Servers: number, product: ComputeProduct = "th5t"): ComputeTopologyModel {
  const metrics = calculateComputeMetrics(b300Servers, product);
  const mode = !metrics.supported ? "三层后续支持" : metrics.directSpine ? "双Spine直连" : metrics.virtualDualPlane ? "虚拟双平面" : "物理双平面";
  return { mode, b300Servers: metrics.b300Servers, product: metrics.product, serversPerPod: metrics.serversPerPod, maximumServers: metrics.maximumServers, pods: metrics.podLeafCounts, leaf: metrics.leaf, spine: metrics.spine, cx8: metrics.cx8, supported: metrics.supported, warning: metrics.warning };
}
