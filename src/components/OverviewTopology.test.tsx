import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { OverviewTopology } from "./OverviewTopology";

it("renders four network zones and management convergence", () => {
  render(<OverviewTopology input={{ computeProduct: "th5t", b300Servers: 128, allFlashServers: 8, hybridStorageServers: 16, managementServers: 8, storageNicMode: "2x200g" }} topology={{ nodes: [{ id: "servers", label: "服务器集群", detail: "160 台", x: 120, y: 220 }, { id: "compute", label: "计算网", detail: "Leaf 32 / Spine 16", x: 355, y: 110 }, { id: "storage", label: "存储网", detail: "Leaf 4 / Spine 2", x: 355, y: 325 }, { id: "inband", label: "带内管理网", detail: "Leaf 8 / 核心 2", x: 620, y: 150 }, { id: "oob", label: "带外管理网", detail: "接入 5 / 汇聚 2", x: 620, y: 300 }], links: [{ from: "servers", to: "compute", label: "800G 计算" }, { from: "servers", to: "storage", label: "400G 存储" }], summary: ["服务器 160 台"] }} />);
  expect(screen.getByRole("img", { name: "统一大拓扑" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "高性能无损 RoCE 网络（计算）" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "带外管理网络" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "GPU 与全闪服务器到存储网" })).toBeTruthy();
  expect(screen.getByText("Leaf 32")).toBeTruthy();
  expect(screen.getByText("Leaf 4")).toBeTruthy();
  expect(screen.getByText("Leaf 8")).toBeTruthy();
  expect(screen.getByText("OOB 接入 5")).toBeTruthy();
  expect(screen.queryByText("Leaf N")).toBeNull();
  expect(screen.queryByText("OOB 接入 N")).toBeNull();
  expect(screen.getByText("管理对象")).toBeTruthy();
});
