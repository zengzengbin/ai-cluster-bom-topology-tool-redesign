import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { StorageTopology } from "./StorageTopology";
import { buildStorageTopology } from "../domain/storageTopology";
import { calculateStorage } from "../domain/storage";

afterEach(cleanup);

it("renders the original three-band storage topology with dual 200G interfaces", () => {
  const input = { computeProduct: "th5t" as const, b300Servers: 128, allFlashServers: 8, hybridStorageServers: 16, managementServers: 8, storageNicMode: "2x200g" as const };
  render(<StorageTopology topology={buildStorageTopology(input, calculateStorage(input))} />);

  const diagram = screen.getByRole("img", { name: "存储网拓扑" });
  expect(diagram.getAttribute("viewBox")).toBe("0 0 1100 660");
  expect(screen.getByText("Spine（存储核心）")).toBeTruthy();
  expect(screen.getByText("Leaf（存储接入）")).toBeTruthy();
  expect(screen.getByText("GPU 服务器接口")).toBeTruthy();
  expect(screen.getAllByText("200G").length).toBeGreaterThan(1);
});

it("keeps the calculated last Spine and Leaf labels for a large storage fabric", () => {
  const input = { computeProduct: "th5t" as const, b300Servers: 224, allFlashServers: 48, hybridStorageServers: 16, managementServers: 8, storageNicMode: "1x400g" as const };
  render(<StorageTopology topology={buildStorageTopology(input, calculateStorage(input))} />);

  expect(screen.getByRole("group", { name: "Spine 1" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "Spine 2" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "Spine 8" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "Leaf 1" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "Leaf 2" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "Leaf 10" })).toBeTruthy();
});

it("shows TH5 storage Spine capacity as 64×400G", () => {
  const input = { computeProduct: "th5" as const, b300Servers: 128, allFlashServers: 8, hybridStorageServers: 16, managementServers: 8, storageNicMode: "2x200g" as const };
  render(<StorageTopology topology={buildStorageTopology(input, calculateStorage(input))} />);

  expect(screen.getByText("2 台 × 64×400G")).toBeTruthy();
  expect(screen.getByText("Leaf 4 台")).toBeTruthy();
});
