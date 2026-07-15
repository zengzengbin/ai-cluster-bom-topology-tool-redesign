import { ceilDivide, roundUpPowerOfTwo, roundUpToEven } from "./math";
import type { BomItem, ComputeProduct } from "./types";

export interface ComputeMetrics {
  supported: boolean;
  warning: string | null;
  b300Servers: number;
  product: ComputeProduct;
  cx8: number;
  serversPerPod: number;
  maximumServers: number;
  pods: number;
  leaf: number;
  spine: number;
  directSpine: boolean;
  virtualDualPlane: boolean;
  podLeafCounts: number[];
}

export function calculateComputeMetrics(b300Servers: number, product: ComputeProduct = "th5t"): ComputeMetrics {
  const b300 = Math.max(0, Math.trunc(b300Servers));
  const isTh5 = product === "th5";
  const directLimit = isTh5 ? 8 : 4;
  const virtualLimit = isTh5 ? 512 : 128;
  const maximum = isTh5 ? 960 : 224;
  const serversPerPod = isTh5 ? 64 : 32;
  const base = { b300Servers: b300, product, cx8: b300 * 8, serversPerPod, maximumServers: maximum };
  if (b300 > maximum) return { ...base, supported: false, warning: `B300数量超过${maximum}台，三层组网后续支持。`, pods: 0, leaf: 0, spine: 0, directSpine: false, virtualDualPlane: false, podLeafCounts: [] };
  if (b300 <= directLimit) return { ...base, supported: true, warning: null, pods: 1, leaf: 0, spine: 2, directSpine: true, virtualDualPlane: false, podLeafCounts: [0] };
  const pods = ceilDivide(b300, serversPerPod);
  if (b300 > virtualLimit) {
    const leaf = pods * 16;
    return { ...base, supported: true, warning: null, pods, leaf, spine: roundUpPowerOfTwo(leaf / 2), directSpine: false, virtualDualPlane: false, podLeafCounts: Array.from({ length: pods }, () => 16) };
  }
  const podLeafCounts = Array.from({ length: pods }, (_, index) => {
    const servers = Math.min(serversPerPod, b300 - index * serversPerPod);
    if (servers === serversPerPod) return 16;
    return isTh5
      ? roundUpPowerOfTwo(ceilDivide(servers * 8 * 2, 64))
      : roundUpPowerOfTwo(roundUpToEven(ceilDivide(servers * 16, 32)));
  });
  const leaf = podLeafCounts.reduce((sum, value) => sum + value, 0);
  return { ...base, supported: true, warning: null, pods, leaf, spine: roundUpPowerOfTwo(leaf / 2), directSpine: false, virtualDualPlane: true, podLeafCounts };
}

export function calculateComputeBom(b300Servers: number, product: ComputeProduct = "th5t"): BomItem[] {
  const metrics = calculateComputeMetrics(b300Servers, product);
  if (!metrics.supported) return [];
  const isTh5 = product === "th5";
  const model = isTh5 ? "RG-S6990-128QC2XS" : "RG-S6990-64QC2XS";
  const switchDescription = isTh5 ? "RG-S6990-128QC2XS主机，固化128口400G QSFP112接口，2口10G SFP+接口，4个电源插槽，5个风扇插槽。主机已满配4个RG-PA1600II-F电源和5个FAN80-180F风扇。" : "RG-S6990-64QC2XS 主机，固化 64 口 400G QSFP112 接口，2 口 10G SFP+ 接口，满配电源与风扇。";
  const descriptions = {
    lpo: "400G DR4 LPO 光模块，QSFP112 封装，MPO12/APC 接口，最大传输距离 500m。",
    sm10: "MPO 光纤跳线，MPO8/APC-MPO8/APC，Female，单模，OS2，B 型，8 芯，长度 10M。",
    sm50: "MPO 单模光纤跳线，MPO8/APC-MPO8/APC，OS2，B 型，长度 50m。",
    sm100: "MPO 单模光纤跳线，MPO8/APC-MPO8/APC，OS2，B 型，长度 100m。",
    vr4: "400G VR4 光模块，QSFP112 封装，MPO12/APC 接口，适配 OM4/OM3 多模光纤。",
    osfp800: "800G OSFP 2VR4 光模块，2xMPO-12/APC 接口，适配 B300 计算网 CX8。",
    om4: "MPO 多模光纤跳线，MPO8/APC-MPO8/APC，OM4，B 型，长度 30m。"
  };
  const row = (sequence: number, productName: string, rowModel: string, description: string, quantity: number, calculation: string): BomItem => ({ network: "计算网", sequence, productName, model: rowModel, description, quantity, calculation });
  const leafDown = metrics.cx8 * 2;
  const serverFibers = metrics.cx8 * 2;

  if (metrics.directSpine) return [
    row(1, "计算网SPINE交换机", model, switchDescription, metrics.spine, "固定 2 台，避免单点故障。"),
    row(3, "SPINE互联光模块", "400G-Q112-DR4-L", descriptions.lpo, metrics.cx8 * 2, "CX8 网卡数 × 2。"),
    row(4, "SPINE间互联光纤-50米", "MPO-MPO-SM-10M(APC)", descriptions.sm10, metrics.cx8, "SPINE 互联光模块 ÷ 2。"),
    row(5, "SPINE下联光模块", "400G-Q112-VR4-MM850", descriptions.vr4, leafDown, "CX8 网卡数 × 2。"),
    row(6, "服务器侧800G光模块", "800G-OSFP-RHS-2VR4-MM850", descriptions.osfp800, metrics.cx8, "CX8 网卡数。"),
    row(7, "交换机-服务器互联光纤", "MPO-MPO-OM4-30M(APC)", descriptions.om4, serverFibers, "CX8 网卡数 × 2。")
  ];

  const lpo = metrics.leaf * (isTh5 ? 64 : 32) * 2;
  const lpoCalculation = `LEAF 数量 × ${isTh5 ? 64 : 32} × 2。`;
  const leafCalculation = metrics.virtualDualPlane
    ? `Leaf 按 POD 分段汇总：满编 POD=16 台 Leaf；唯一/最后 POD 按剩余 B300 的 CX8×2/${isTh5 ? 64 : 32} 计算后向上取 2 的幂。`
    : `POD 数 × 16；POD 数 = B300 数量 ÷ ${metrics.serversPerPod} 向上取整。`;
  const rows = [
    row(1, "计算网SPINE交换机", model, switchDescription, metrics.spine, "LEAF 数量 ÷ 2，向上取 2 的幂。"),
    row(2, "计算网LEAF交换机", model, switchDescription, metrics.leaf, leafCalculation),
    row(3, "SPINE-LEAF互联LPO光模块", "400G-Q112-DR4-L", descriptions.lpo, lpo, lpoCalculation),
    row(4, "SPINE-LEAF互联光纤-50米", "MPO-MPO-SM-50M(APC)", descriptions.sm50, lpo / 4, "SPINE-LEAF 互联 LPO 光模块 ÷ 4。"),
    row(5, "SPINE-LEAF互联光纤-100米", "MPO-MPO-SM-100M(APC)", descriptions.sm100, lpo / 4, "SPINE-LEAF 互联 LPO 光模块 ÷ 4。"),
    row(6, "LEAF下联光模块", "400G-Q112-VR4-MM850", descriptions.vr4, leafDown, "CX8 总数 × 2。"),
    row(7, "服务器侧800G光模块", "800G-OSFP-RHS-2VR4-MM850", descriptions.osfp800, metrics.cx8, "CX8 总数。"),
    row(8, "交换机-服务器互联光纤", "MPO-MPO-OM4-30M(APC)", descriptions.om4, serverFibers, "CX8 总数 × 2。")
  ];
  if (!metrics.virtualDualPlane) rows.push(
    row(9, "SPINE逃生链路LPO光模块", "400G-Q112-DR4-L", descriptions.lpo, metrics.spine * 8, "Spine 数量 × 8。"),
    row(10, "SPINE逃生链路互联光纤-10米", "MPO-MPO-SM-10M(APC)", descriptions.sm10, metrics.spine * 4, "SPINE 逃生链路 LPO 光模块 ÷ 2。")
  );
  return rows;
}
