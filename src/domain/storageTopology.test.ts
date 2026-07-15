import { describe, expect, it } from "vitest";
import { calculateStorage } from "./storage";
import { buildStorageTopology } from "./storageTopology";

const base = {
  computeProduct: "th5t" as const,
  b300Servers: 128,
  allFlashServers: 8,
  hybridStorageServers: 16,
  managementServers: 8
};

describe("buildStorageTopology", () => {
  it("routes two 200G server interfaces to different leaves", () => {
    const input = { ...base, storageNicMode: "2x200g" as const };
    const topology = buildStorageTopology(input, calculateStorage(input));

    expect(topology.nodes.map((node) => node.id)).toEqual(expect.arrayContaining(["server-200g-a", "server-200g-b", "leaf-1", "leaf-2"]));
    expect(topology.links).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ from: "server-200g-a", to: "leaf-1", label: "200G" }),
        expect.objectContaining({ from: "server-200g-b", to: "leaf-2", label: "200G" })
      ])
    );
    expect(topology.summary).toEqual(expect.arrayContaining(["B300 128 台", "全闪 8 台", "Leaf 6 台", "Spine 4 台"]));
    expect(topology.regions.map((region) => region.label)).toEqual(["存储核心区", "存储接入区", "服务器存储接口"]);
    expect(topology.storageNicMode).toBe("2x200g");
  });

  it("hides topology devices when storage is disabled", () => {
    const input = { ...base, storageNicMode: "none" as const };
    const topology = buildStorageTopology(input, calculateStorage(input));

    expect(topology).toEqual({ status: "未配置存储网", storageNicMode: "none", computeProduct: "th5t", portsPerLeaf: 32, nodes: [], links: [], regions: [], summary: [], legend: [] });
  });

  it("marks TH5 storage topology with 64-port Spine-Leaf capacity", () => {
    const input = { ...base, computeProduct: "th5" as const, storageNicMode: "2x200g" as const };
    const topology = buildStorageTopology(input, calculateStorage(input));

    expect(topology).toMatchObject({ computeProduct: "th5", portsPerLeaf: 64 });
    expect(topology.summary).toEqual(expect.arrayContaining(["Leaf 4 台", "Spine 2 台"]));
  });
});
