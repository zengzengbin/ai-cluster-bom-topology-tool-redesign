import { expect, it } from "vitest";
import { buildComputeTopology } from "./computeTopology";

it("keeps virtual POD leaf groups aligned with compute metrics", () => {
  expect(buildComputeTopology(33)).toMatchObject({ pods: [16, 2], leaf: 18, spine: 16, mode: "虚拟双平面" });
});

it("uses full physical PODs from 129 B300 servers", () => {
  expect(buildComputeTopology(129)).toMatchObject({ pods: [16, 16, 16, 16, 16], leaf: 80, spine: 64, mode: "物理双平面" });
});

it("keeps the B300 server count in the topology model", () => {
  expect(buildComputeTopology(33)).toMatchObject({ b300Servers: 33, cx8: 264 });
});

it("uses TH5 64-server PODs in the topology model", () => {
  expect(buildComputeTopology(65, "th5")).toMatchObject({ product: "th5", pods: [16, 1], leaf: 17, spine: 16, mode: "虚拟双平面" });
});
