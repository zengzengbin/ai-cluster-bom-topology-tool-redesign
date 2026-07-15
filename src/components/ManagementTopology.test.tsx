import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ManagementTopology } from "./ManagementTopology";
import { calculateInband } from "../domain/management";

it("renders inband topology summary and representative layers", () => {
  const result = calculateInband({ computeProduct: "th5t", b300Servers: 128, allFlashServers: 8, hybridStorageServers: 16, managementServers: 8, storageNicMode: "2x200g" });
  render(<ManagementTopology title="带内管理网" result={result} layers={[{ label: "服务器", detail: "160 台 / 320 口" }, { label: "带内 Leaf", detail: "8 台" }, { label: "管理核心", detail: "2 台" }]} />);
  expect(screen.getByRole("img", { name: "带内管理网拓扑" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "带内 Leaf" })).toBeTruthy();
  expect(screen.getByText("Leaf 8 台")).toBeTruthy();
});
