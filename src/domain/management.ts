import { ceilDivide, roundUpToEven } from "./math";
import { calculateComputeMetrics } from "./compute";
import { getStorageMetrics } from "./storage";
import type { BomItem, ManagementNetworkResult, ProjectInput } from "./types";

const descriptions = {
  s6510: "RG-S6510-48VS8CQ，48 个 10G/25G SFP28 端口，8 个 40G/100G QSFP28 端口，满配风扇与电源。",
  firewall: "RG-WALL 1600-Z8680 防火墙，含接口扩展、电源、硬盘与安全特征库授权配置。",
  s6000: "RG-S6000C-48GT4XS-E，48 个千兆电口，4 个 1G/10G SFP+ 光口，满配电源与风扇。"
};

function item(network: string, sequence: number, productName: string, model: string, description: string, quantity: number, calculation: string): BomItem {
  return { network, sequence, productName, model, description, quantity, calculation };
}

export function calculateInband(input: ProjectInput): ManagementNetworkResult {
  const totalServers = input.b300Servers + input.allFlashServers + input.hybridStorageServers + input.managementServers;
  const ports25 = totalServers * 2;
  const leaf = roundUpToEven(ceilDivide(ports25, 44));
  const leafCoreModules = leaf * 4 + 8;
  const items = [
    item("带内管理网", 1, "边界交换机", "RG-S6510-48VS8CQ", `${descriptions.s6510} 含100G AOC线缆2条。`, 2, "固定为 2。"),
    item("带内管理网", 2, "防火墙", "RG-WALL 1600-Z8680", `${descriptions.firewall} 含10G AOC线缆2条。`, 2, "固定为 2。"),
    item("带内管理网", 3, "带内Border交换机", "RG-S6510-48VS8CQ", `${descriptions.s6510} 含100G AOC线缆2条。`, 2, "固定为 2。"),
    item("带内管理网", 4, "带内管理网核心交换机", "RG-S6921-4C", "RG-S6921-4C机箱，含业务卡扩展槽*4、满配电源和风扇，实配32*100G业务卡一张；含100G AOC线缆2条。", 2, "固定为 2。"),
    item("带内管理网", 5, "带内管理网Leaf交换机", "RG-S6510-48VS8CQ", `${descriptions.s6510} 含100G AOC线缆2条。`, leaf, "25G 接口数 ÷ 44，向上取偶数。"),
    item("带内管理网", 6, "带内Leaf-核心100G互联模块", "100G-QSFP-SR-MM850", "100G SR光模块，QSFP28封装，MPO接口，适配多模光纤。", leafCoreModules, "Leaf×4 + 8。"),
    item("带内管理网", 7, "带内Leaf-核心100G互联光纤", "MPO-MPO-OM4-50M", "MPO多模光纤跳线，MPO8/UPC-MPO8/UPC，OM4，B型，长度50M。", leafCoreModules / 2, "100G 互联模块 ÷ 2。"),
    item("带内管理网", 8, "40G多模光模块", "40G-QSFP-SR-MM850", "40G SR光模块，QSFP+封装，MPO接口，适配边界、防火墙与Border链路。", 16, "边界、防火墙、Border 互联固定 16。"),
    item("带内管理网", 9, "40G多模光纤", "MPO-MPO-OM4-30M", "MPO多模光纤跳线，MPO8/UPC-MPO8/UPC，OM4，B型，长度30M。", 8, "40G 多模光模块 ÷ 2。"),
    item("带内管理网", 10, "带内接入交换机侧25G多模模块", "VG-SFP-SR-MM850", "25G SR光模块，SFP28封装，LC接口，适配服务器带内管理接入。", ports25, "25G 接口需求。"),
    item("带内管理网", 11, "服务器侧25G多模模块", "VG-SFP-SR-MM850", "25G SR光模块，SFP28封装，LC接口，适配服务器带内管理接入。", ports25, "25G 接口需求。"),
    item("带内管理网", 12, "带内接入-服务器25G多模光纤", "LC2-LC2-OM3-30M(UPC)", "LC双芯多模光纤跳线，OM3，长度30M。", ports25, "25G 接口需求。")
  ];
  return { items, notes: [`25G 接口数 = 全部服务器 ${totalServers} × 2。`], summary: [`服务器 ${totalServers} 台`, `25G接口 ${ports25} 个`, `Leaf ${leaf} 台`, "核心 2 台"], metrics: { totalServers, ports25, leaf, core: 2, border: 2, firewall: 2, deviceCount: leaf + 8 } };
}

export function calculateOutOfBand(input: ProjectInput, inband: ManagementNetworkResult): ManagementNetworkResult {
  const compute = calculateComputeMetrics(input.b300Servers, input.computeProduct);
  const storage = getStorageMetrics(input);
  const computeDevices = compute.supported ? compute.spine + compute.leaf : 0;
  const upstreamDeviceCount = computeDevices + storage.spine + storage.leaf + inband.metrics.deviceCount;
  const totalServers = input.b300Servers + input.allFlashServers + input.hybridStorageServers + input.managementServers;
  const oobPorts = totalServers + upstreamDeviceCount;
  const access = ceilDivide(oobPorts, 44);
  const items = [
    item("带外管理网", 1, "带外汇聚交换机", "RG-S6510-48VS8CQ", `${descriptions.s6510} 含100G AOC线缆2条。`, 2, "接入交换机不大于 48 时固定为 2；超过时提示关注汇聚型号。"),
    item("带外管理网", 2, "带外接入交换机", "RG-S6000C-48GT4XS-E", descriptions.s6000, access, "带外接口总数 ÷ 44，向上取整。"),
    item("带外管理网", 3, "带外接入到带外汇聚万兆多模模块", "XG-SFP-SR-MM850", "万兆LC接口多模模块，适用于SFP+接口。", access * 4, "带外接入交换机 × 4。"),
    item("带外管理网", 4, "接入上行万兆光纤", "LC2-LC2-OM3-50M(UPC)", "LC双芯多模光纤跳线，OM3，长度50M。", access * 2, "带外接入交换机 × 2。"),
    item("带外管理网", 5, "带外汇聚上行100G多模模块", "100G-QSFP-iLR4-SM1310", "100G iLR4光模块，QSFP28封装，LC接口，适配单模光纤。", 8, "带外汇聚交换机 × 4。"),
    item("带外管理网", 6, "带外汇聚上行100G光纤", "LC2-LC2-SM-100M(UPC)", "LC双芯单模光纤跳线，OS2，长度100M。", 4, "带外汇聚交换机 × 2。"),
    item("带外管理网", 7, "网线", "CAT6", "CAT6千兆网线。", oobPorts, "带外接口总数。")
  ];
  const warning = access > 48 ? "带外接入交换机数量大于48，需要关注或更换带外汇聚型号。" : "带外接入交换机数量不大于48，汇聚固定按2台计算。";
  return { items, notes: [warning], summary: [`服务器管理口 ${totalServers} 个`, `网络设备管理口 ${upstreamDeviceCount} 个`, `带外接口 ${oobPorts} 个`, `接入 ${access} 台`, "汇聚 2 台"], metrics: { totalServers, upstreamDeviceCount, oobPorts, access, aggregation: 2 } };
}
