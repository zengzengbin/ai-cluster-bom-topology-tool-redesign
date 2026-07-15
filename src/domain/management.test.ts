import { describe, expect, it } from "vitest";
import { calculateInband, calculateOutOfBand } from "./management";

const input = { computeProduct: "th5t" as const, b300Servers: 128, allFlashServers: 8, hybridStorageServers: 16, managementServers: 8, storageNicMode: "2x200g" as const };

describe("management network calculations", () => {
  it("calculates complete inband materials from all server management ports", () => {
    const result = calculateInband(input);
    expect(result.metrics).toMatchObject({ totalServers: 160, ports25: 320, leaf: 8, deviceCount: 16 });
    expect(result.items).toHaveLength(12);
    expect(result.items).toEqual(expect.arrayContaining([expect.objectContaining({ productName: "带内Leaf-核心100G互联模块", quantity: 40 }), expect.objectContaining({ productName: "40G多模光模块", quantity: 16 }), expect.objectContaining({ productName: "40G多模光纤", quantity: 8 }), expect.objectContaining({ productName: "带内接入-服务器25G多模光纤", quantity: 320 })]));
  });

  it("includes four-network device management ports in out-of-band calculation", () => {
    const result = calculateOutOfBand(input, calculateInband(input));
    expect(result.metrics).toMatchObject({ upstreamDeviceCount: 122, oobPorts: 282, access: 7, aggregation: 2 });
    expect(result.items).toEqual(expect.arrayContaining([expect.objectContaining({ productName: "网线", quantity: 282 }), expect.objectContaining({ productName: "带外接入到带外汇聚万兆多模模块", quantity: 28 })]));
  });
});
