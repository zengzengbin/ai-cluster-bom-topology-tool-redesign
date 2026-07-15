import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { ComputeTopology } from "./ComputeTopology";
import { buildComputeTopology } from "../domain/computeTopology";

afterEach(cleanup);

it("renders the direct two-Spine view without Leaf nodes", () => {
  render(<ComputeTopology topology={buildComputeTopology(4)} />);

  expect(screen.getByRole("img", { name: "计算网拓扑" })).toBeTruthy();
  expect(screen.getByRole("img", { name: "计算网拓扑" }).textContent).toContain("双 Spine 直连");
  expect(screen.getByText("Leaf 0 台")).toBeTruthy();
});

it("renders virtual POD leaf groups from the topology model", () => {
  render(<ComputeTopology topology={buildComputeTopology(33)} />);

  expect(screen.getByRole("img", { name: "计算网拓扑" }).textContent).toContain("虚拟双平面");
  expect(screen.getByRole("group", { name: "POD 1 · Leaf 16 台" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 2 · Leaf 2 台" })).toBeTruthy();
});

it("renders physical POD groups and the unsupported warning", () => {
  const { rerender } = render(<ComputeTopology topology={buildComputeTopology(129)} />);

  expect(screen.getByRole("group", { name: "POD 1：B300 1–32，Leaf 16 台" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 5：B300 129–129，Leaf 16 台" })).toBeTruthy();

  rerender(<ComputeTopology topology={buildComputeTopology(225)} />);

  expect(screen.getByText("B300数量超过224台，三层组网后续支持。")).toBeTruthy();
});

it("keeps real counts in the summary and explains representative nodes", () => {
  render(<ComputeTopology topology={buildComputeTopology(129)} />);

  expect(screen.getByText("POD 5 个")).toBeTruthy();
  expect(screen.getByText("Leaf 80 台")).toBeTruthy();
  expect(screen.getByText("Spine 64 台")).toBeTruthy();
  expect(screen.getByText("B300 129 台 / CX8 1032 张")).toBeTruthy();
  expect(screen.getByText("图中仅展示代表设备，数量以摘要为准")).toBeTruthy();
});

it("renders the virtual dual-plane visual language from actual POD counts", () => {
  render(<ComputeTopology topology={buildComputeTopology(33)} />);

  expect(screen.getByText("核心层 Spine")).toBeTruthy();
  expect(screen.getAllByText("P1/P2 互指").length).toBeGreaterThan(0);
  expect(screen.getByRole("group", { name: "POD 1：B300 1–32，Leaf 16 台" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 2：B300 33–33，Leaf 2 台" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 1 P1 Leaf 1" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 1 P2 Leaf 1" })).toBeTruthy();
});

it("renders the physical dual-plane and detailed warning canvases", () => {
  const { rerender } = render(<ComputeTopology topology={buildComputeTopology(129)} />);

  expect(screen.getByText("核心层 Spine")).toBeTruthy();
  expect(screen.getByText("物理双平面：P1 与 P2 各 32 台 Spine；同号 Spine 之间保留逃生链路")).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 5：B300 129–129，Leaf 16 台" })).toBeTruthy();

  rerender(<ComputeTopology topology={buildComputeTopology(225)} />);

  expect(screen.getByText("B300数量超过224台")).toBeTruthy();
  expect(screen.getByText("当前 B300 = 225 台")).toBeTruthy();
});

it("uses the original compact virtual dual-plane layout for the default 128 servers", () => {
  render(<ComputeTopology topology={buildComputeTopology(128)} />);

  const canvas = screen.getByRole("img", { name: "计算网拓扑" });
  expect(canvas.getAttribute("viewBox")).toBe("0 0 1220 660");
  expect(screen.getByText("核心层 Spine")).toBeTruthy();
  expect(screen.getByText("接入层 Leaf")).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 4：B300 97–128，Leaf 16 台" })).toBeTruthy();
  expect(screen.getByText("服务器 97~128；每台 8 张 CX8")).toBeTruthy();
  for (const pod of [1, 2, 3, 4]) {
    expect(canvas.querySelectorAll(`[data-server-leaf-link="true"][data-pod="${pod}"]`).length).toBeGreaterThanOrEqual(18);
  }
});

it("uses a compact physical dual-plane layout for 224 servers", () => {
  render(<ComputeTopology topology={buildComputeTopology(224)} />);

  const canvas = screen.getByRole("img", { name: "计算网拓扑" });
  expect(canvas.getAttribute("viewBox")).toBe("0 0 1280 720");
  expect(screen.getByText("物理双平面：P1 与 P2 各 32 台 Spine；同号 Spine 之间保留逃生链路")).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 7：B300 193–224，Leaf 16 台" })).toBeTruthy();
});

it("uses 64-server TH5 POD ranges and renders a one-Leaf final POD accurately", () => {
  render(<ComputeTopology topology={buildComputeTopology(65, "th5")} />);

  expect(screen.getByRole("group", { name: "POD 1：B300 1–64，Leaf 16 台" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 2：B300 65–65，Leaf 1 台" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 2 P1 Leaf 1" })).toBeTruthy();
  expect(screen.queryByRole("group", { name: "POD 2 P2 Leaf 1" })).toBeNull();
});

it("uses TH5 physical POD ranges and product limit warning", () => {
  const { rerender } = render(<ComputeTopology topology={buildComputeTopology(513, "th5")} />);

  expect(screen.getByRole("group", { name: "POD 9：B300 513–513，Leaf 16 台" })).toBeTruthy();
  rerender(<ComputeTopology topology={buildComputeTopology(961, "th5")} />);
  expect(screen.getByText("B300数量超过960台，三层组网后续支持。")).toBeTruthy();
});
