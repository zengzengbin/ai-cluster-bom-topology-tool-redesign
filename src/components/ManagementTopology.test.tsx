import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ManagementTopology } from "./ManagementTopology";
import { calculateInband } from "../domain/management";

it("renders the inband hierarchy, redundant devices, and server groups", () => {
  const result = calculateInband({ computeProduct: "th5t", b300Servers: 128, allFlashServers: 8, hybridStorageServers: 16, managementServers: 8, storageNicMode: "2x200g" });
  render(<ManagementTopology title="带内管理网" result={result} mode="inband" input={{ computeProduct: "th5t", b300Servers: 128, allFlashServers: 8, hybridStorageServers: 16, managementServers: 8, storageNicMode: "2x200g" }} />);
  expect(screen.getByRole("img", { name: "带内管理网拓扑" })).toBeTruthy();
  expect(screen.getByText("带内接入 M-LAG")).toBeTruthy();
  expect(screen.getByText("GPU Servers")).toBeTruthy();
  expect(screen.getByText("Border 1")).toBeTruthy();
  expect(screen.getByText("Access 7")).toBeTruthy();
});

it("renders out-of-band aggregation and access topology", () => {
  const result = { items: [], notes: ["正常"], summary: ["带外接口 200 个", "接入 5 台"], metrics: { totalServers: 160, upstreamDeviceCount: 40, oobPorts: 200, access: 5, aggregation: 2 } };
  render(<ManagementTopology title="带外管理网" result={result} mode="outofband" input={{ computeProduct: "th5t", b300Servers: 128, allFlashServers: 8, hybridStorageServers: 16, managementServers: 8, storageNicMode: "2x200g" }} />);
  expect(screen.getByText("Aggregation 1")).toBeTruthy();
  expect(screen.getByText("带外接入层")).toBeTruthy();
  expect(screen.getByText("OOB Access 5")).toBeTruthy();
});
