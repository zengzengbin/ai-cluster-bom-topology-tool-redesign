import { ceilDivide, roundUpPowerOfTwo, roundUpToEven } from "./math";
import type { BomItem, ProjectInput, StorageMetrics, StorageNetworkResult } from "./types";

const equivalent400PortsPerServer = {
  none: 0,
  "1x400g": 1,
  "2x400g": 2,
  "2x200g": 1
} as const;

export function getStorageMetrics(input: ProjectInput): StorageMetrics {
  const isTh5 = input.computeProduct === "th5";
  const portsPerLeaf = isTh5 ? 64 : 32;
  const directLeafThreshold = isTh5 ? 128 : 64;
  const storageServerCount = input.b300Servers + input.allFlashServers;
  const equivalent400Ports = storageServerCount * equivalent400PortsPerServer[input.storageNicMode];
  const enabled = equivalent400Ports > 0;
  const directLeafPair = enabled && equivalent400Ports <= directLeafThreshold;
  const leaf = !enabled ? 0 : directLeafPair ? 2 : roundUpToEven(ceilDivide(equivalent400Ports, portsPerLeaf));
  const spine = !enabled || directLeafPair ? 0 : roundUpPowerOfTwo(leaf / 2);

  return {
    enabled,
    storageServerCount,
    equivalent400Ports,
    physical200Ports: input.storageNicMode === "2x200g" ? storageServerCount * 2 : 0,
    leaf,
    spine,
    directLeafPair,
    portsPerLeaf
  };
}

function item(
  sequence: number,
  productName: string,
  model: string,
  description: string,
  quantity: number,
  calculation: string
): BomItem {
  return { network: "存储网", sequence, productName, model, description, quantity, calculation };
}

export function calculateStorage(input: ProjectInput): StorageNetworkResult {
  const metrics = getStorageMetrics(input);
  const isTh5 = input.computeProduct === "th5";
  const switchModel = isTh5 ? "RG-S6990-128QC2XS" : "RG-S6990-64QC2XS";
  const switchDescription = isTh5 ? "RG-S6990-128QC2XS主机，固化128口400G QSFP112接口，2口10G SFP+接口，4个电源插槽，5个风扇插槽。主机已满配4个RG-PA1600II-F电源和5个FAN80-180F风扇。" : "固化64口400G QSFP112接口的存储网交换机。";

  if (!metrics.enabled) {
    return { metrics, items: [], notes: ["未配置存储网，不生成存储网设备与物料。"] };
  }

  const items: BomItem[] = [];
  let sequence = 1;

  if (metrics.directLeafPair) {
    items.push(
      item(sequence++, "存储网Leaf交换机", switchModel, switchDescription, metrics.leaf, `400G等效接入口不超过${isTh5 ? 128 : 64}时，固定为2台Leaf横联。`),
      item(sequence++, "LEAF互联光模块", "400G-Q112-DR4-L", "400G DR4 LPO光模块，QSFP112封装，MPO12/APC接口。", metrics.equivalent400Ports, "400G等效接入口数。"),
      item(sequence++, "LEAF互联光纤", "MPO-MPO-SM-10M(APC)", "MPO单模光纤跳线，MPO8/APC-MPO8/APC，OS2，B型，长度10M。", metrics.equivalent400Ports / 2, "LEAF互联光模块数量 / 2。")
    );
  } else {
    items.push(
      item(sequence++, "存储网Spine交换机", switchModel, switchDescription, metrics.spine, "Leaf数量 / 2，向上取2的幂。"),
      item(sequence++, "存储网Leaf交换机", switchModel, switchDescription, metrics.leaf, `400G等效接入口 / ${metrics.portsPerLeaf}，向上取偶数。`),
      item(sequence++, "SPINE-LEAF互联光模块", "400G-Q112-DR4-L", "400G DR4 LPO光模块，QSFP112封装，MPO12/APC接口。", metrics.leaf * metrics.portsPerLeaf * 2, `Leaf数量 × ${metrics.portsPerLeaf} × 2。`),
      item(sequence++, "SPINE-LEAF互联光纤", "MPO-MPO-SM-50M(APC)", "MPO单模光纤跳线，MPO8/APC-MPO8/APC，OS2，B型，长度50M。", metrics.leaf * metrics.portsPerLeaf, "SPINE-LEAF互联光模块数量 / 2。")
    );
  }

  if (input.storageNicMode === "2x200g") {
    items.push(
      item(sequence++, "LEAF下联模块", "400G-Q112-SR8-MM850", "400G SR8光模块，Q112封装，MPO16/APC接口，波长850nm，最大传输距离100m(OM4)＆70m(OM3)，电口侧4*100G，光口侧8*50G。", metrics.physical200Ports / 2, "存储网200G总接口需求数 / 2。"),
      item(sequence++, "服务器侧200G模块", "200G-Q56-SR4-MM850(D)", "200G SR4光模块，QSFP56封装，MPO12/APC接口，波长850nm，配套MPO多模光纤使用，最大传输距离100m(OM4)＆70m(OM3)。支持CMIS4.0协议。", metrics.physical200Ports, "存储网200G总接口数。"),
      item(sequence++, "LEAF与服务器互联线缆", "MPO16-2MPO8-MM-30M", "MPO光纤跳线，16芯多模MPO转2个8芯MPO组，MPO16/APC-2*MPO8/APC，Female，多模OM4，B型号，总长30M，主干长度固定2M，分支线长度28M。", metrics.physical200Ports / 2, "存储网200G总接口数 / 2。")
    );
  } else {
    items.push(
      item(sequence++, "LEAF下联模块", "400G-Q112-VR4-MM850", "400G VR4光模块，QSFP112封装，MPO12/APC接口，适配OM4/OM3多模光纤。", metrics.equivalent400Ports, "400G等效接入口数。"),
      item(sequence++, "服务器侧400G模块", "400G-OSFP-VR4-MM850", "400G OSFP VR4光模块，MPO12/APC接口，适配服务器侧400G存储端口。", metrics.equivalent400Ports, "400G等效接入口数。"),
      item(sequence++, "LEAF与服务器互联线缆", "MPO-MPO-OM4-30M(APC)", "MPO多模光纤跳线，MPO8/APC-MPO8/APC，OM4，B型，长度30M。", metrics.equivalent400Ports / 2, "400G等效接入口数 / 2。")
    );
  }

  return { metrics, items, notes: [`400G等效接入口：${metrics.equivalent400Ports}。`] };
}
