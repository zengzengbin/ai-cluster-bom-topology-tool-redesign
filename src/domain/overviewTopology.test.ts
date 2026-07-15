import { expect, it } from "vitest";
import { calculateInband, calculateOutOfBand } from "./management";
import { buildComputeTopology } from "./computeTopology";
import { calculateStorage } from "./storage";
import { buildStorageTopology } from "./storageTopology";
import { buildOverviewTopology } from "./overviewTopology";

it("builds an overview from the same four-network results", () => {
  const input = { computeProduct: "th5" as const, b300Servers: 128, allFlashServers: 8, hybridStorageServers: 16, managementServers: 8, storageNicMode: "2x200g" as const };
  const inband = calculateInband(input);
  const outOfBand = calculateOutOfBand(input, inband);
  const storageResult = calculateStorage(input);
  const overview = buildOverviewTopology(input, buildComputeTopology(input.b300Servers, input.computeProduct), buildStorageTopology(input, storageResult), inband, outOfBand);
  expect(overview.nodes.map((node) => node.label)).toEqual(["服务器集群", "计算网", "存储网", "带内管理网", "带外管理网"]);
  expect(overview.links).toEqual(expect.arrayContaining([expect.objectContaining({ from: "servers", to: "compute", label: "800G 计算" }), expect.objectContaining({ from: "servers", to: "storage", label: "2×200G 存储" })]));
});
