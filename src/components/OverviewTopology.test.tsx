import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { OverviewTopology } from "./OverviewTopology";

it("renders the unified topology labels", () => {
  render(<OverviewTopology topology={{ nodes: [{ id: "servers", label: "服务器集群", detail: "160 台", x: 120, y: 220 }, { id: "compute", label: "计算网", detail: "Leaf 32 / Spine 16", x: 355, y: 110 }], links: [{ from: "servers", to: "compute", label: "800G 计算" }], summary: ["服务器 160 台"] }} />);
  expect(screen.getByRole("img", { name: "统一大拓扑" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "计算网" })).toBeTruthy();
  expect(screen.getByText("800G 计算")).toBeTruthy();
});
