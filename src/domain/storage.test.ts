import { describe, expect, it } from "vitest";
import { calculateStorage, getStorageMetrics } from "./storage";

const base = {
  computeProduct: "th5t" as const,
  b300Servers: 128,
  allFlashServers: 8,
  hybridStorageServers: 16,
  managementServers: 8
};

describe("getStorageMetrics", () => {
  it("disables storage for none", () => {
    expect(getStorageMetrics({ ...base, storageNicMode: "none" })).toMatchObject({
      enabled: false,
      equivalent400Ports: 0,
      physical200Ports: 0,
      leaf: 0,
      spine: 0
    });
  });

  it("uses one 400G equivalent and two physical 200G ports per storage server", () => {
    expect(getStorageMetrics({ ...base, storageNicMode: "2x200g" })).toMatchObject({
      enabled: true,
      storageServerCount: 136,
      equivalent400Ports: 136,
      physical200Ports: 272,
      leaf: 6,
      spine: 4
    });
  });

  it("uses two 400G equivalents per storage server for 2x400g", () => {
    expect(getStorageMetrics({ ...base, storageNicMode: "2x400g" })).toMatchObject({
      equivalent400Ports: 272,
      physical200Ports: 0,
      leaf: 10,
      spine: 8
    });
  });

  it("creates the dedicated 2x200g optics and breakout cable only for 2x200g", () => {
    const result = calculateStorage({ ...base, storageNicMode: "2x200g" });

    expect(result.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ productName: "LEAF下联模块", model: "400G-Q112-SR8-MM850", quantity: 136 }),
        expect.objectContaining({ productName: "服务器侧200G模块", model: "200G-Q56-SR4-MM850(D)", quantity: 272 }),
        expect.objectContaining({ productName: "LEAF与服务器互联线缆", model: "MPO16-2MPO8-MM-30M", quantity: 136 })
      ])
    );
  });

  it("does not create 2x200g dedicated materials for 1x400g", () => {
    const models = calculateStorage({ ...base, storageNicMode: "1x400g" }).items.map((item) => item.model);

    expect(models).not.toContain("400G-Q112-SR8-MM850");
    expect(models).not.toContain("200G-Q56-SR4-MM850(D)");
    expect(models).not.toContain("MPO16-2MPO8-MM-30M");
  });

  it("uses TH5 storage switches and 64-port Spine-Leaf calculations", () => {
    const input = { ...base, computeProduct: "th5" as const, storageNicMode: "2x200g" as const };
    const result = calculateStorage(input);
    const quantities = Object.fromEntries(result.items.map((item) => [item.productName, item.quantity]));

    expect(result.metrics).toMatchObject({ equivalent400Ports: 136, portsPerLeaf: 64, leaf: 4, spine: 2 });
    expect(result.items.filter((item) => item.productName.includes("存储网") && item.productName.includes("交换机"))).toEqual(expect.arrayContaining([
      expect.objectContaining({ model: "RG-S6990-128QC2XS", description: "RG-S6990-128QC2XS主机，固化128口400G QSFP112接口，2口10G SFP+接口，4个电源插槽，5个风扇插槽。主机已满配4个RG-PA1600II-F电源和5个FAN80-180F风扇。" })
    ]));
    expect(quantities).toMatchObject({ "SPINE-LEAF互联光模块": 512, "SPINE-LEAF互联光纤": 256 });
  });

  it("keeps TH5 storage direct at 128 equivalent 400G ports", () => {
    const input = { ...base, computeProduct: "th5" as const, b300Servers: 120, allFlashServers: 8, storageNicMode: "1x400g" as const };
    const result = calculateStorage(input);

    expect(result.metrics).toMatchObject({ equivalent400Ports: 128, directLeafPair: true, leaf: 2, spine: 0 });
    expect(result.items.map((item) => item.productName)).not.toContain("存储网Spine交换机");
    expect(result.items).toEqual(expect.arrayContaining([expect.objectContaining({ productName: "存储网Leaf交换机", model: "RG-S6990-128QC2XS", calculation: "400G等效接入口不超过128时，固定为2台Leaf横联。" })]));
  });
});
