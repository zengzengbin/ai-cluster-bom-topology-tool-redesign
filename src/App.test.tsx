import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { App } from "./App";

it("enters a product workbench and preserves inputs when returning home", () => {
  render(<App />);

  expect(screen.getByRole("button", { name: /TH5.*128口 400G/ })).toBeTruthy();
  expect(screen.getByText("限制说明：")).toBeTruthy();
  expect(screen.getByText(/GPU 最大规模不能超过 960 台/)).toBeTruthy();
  expect(screen.getByText("免责声明：")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /TH5.*128口 400G/ }));
  expect(screen.getByText("范围 1–960")).toBeTruthy();
  expect(screen.getAllByText("范围 0–128").length).toBe(3);
  fireEvent.change(screen.getByLabelText("B300 GPU服务器"), { target: { value: "1000" } });
  expect((screen.getByLabelText("B300 GPU服务器") as HTMLInputElement).value).toBe("960");
  fireEvent.change(screen.getByLabelText("全闪存储服务器"), { target: { value: "129" } });
  expect((screen.getByLabelText("全闪存储服务器") as HTMLInputElement).value).toBe("128");
  fireEvent.change(screen.getByLabelText("B300 GPU服务器"), { target: { value: "128" } });
  fireEvent.change(screen.getByLabelText("全闪存储服务器"), { target: { value: "8" } });
  expect(screen.getByText("当前计算网产品：")).toBeTruthy();
  expect(screen.getByText("TH5")).toBeTruthy();
  expect(screen.getByText("四网网络设备总数")).toBeTruthy();
  expect(screen.getByText("78 台")).toBeTruthy();
  expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toEqual(["参数输入", "计算网 BOM", "计算网拓扑"]);
  expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["计算网", "存储网", "带内管理网", "带外管理网", "统一拓扑"]);
  expect(screen.getByText("计算网拓扑")).toBeTruthy();
  expect(screen.getByText("虚拟双平面")).toBeTruthy();
  expect(screen.getByText("核心层 Spine")).toBeTruthy();
  expect(screen.getAllByText("P1/P2 互指").length).toBeGreaterThan(0);
  expect(screen.getByRole("img", { name: "计算网拓扑" })).toBeTruthy();

  fireEvent.click(screen.getByRole("tab", { name: "存储网" }));
  expect(screen.getByText("存储网400G等效接口")).toBeTruthy();
  expect(screen.getByText("Spine（存储核心）")).toBeTruthy();
  expect(screen.getByText("Leaf（存储接入）")).toBeTruthy();
  expect(screen.getByText("服务器存储接口")).toBeTruthy();
  expect(screen.getByText("服务器侧200G模块")).toBeTruthy();
  expect(screen.getAllByText("272").length).toBeGreaterThan(0);
  expect(screen.getByText("GPU 代表服务器")).toBeTruthy();
  expect(screen.queryByText("计算网 BOM")).toBeNull();

  fireEvent.change(screen.getByLabelText("存储网卡模式"), { target: { value: "none" } });

  expect(screen.getAllByText("未配置存储网").length).toBeGreaterThan(0);
  expect(screen.queryByText("服务器侧200G模块")).toBeNull();
  expect(screen.queryByText("GPU 代表服务器")).toBeNull();

  fireEvent.click(screen.getByRole("tab", { name: "统一拓扑" }));
  expect(screen.getByRole("heading", { level: 2, name: "统一大拓扑" })).toBeTruthy();
  expect(screen.queryByText("存储网 BOM")).toBeNull();

  fireEvent.change(screen.getByLabelText("B300 GPU服务器"), { target: { value: "960" } });
  fireEvent.change(screen.getByLabelText("全闪存储服务器"), { target: { value: "128" } });

  fireEvent.click(screen.getByRole("button", { name: "返回首页" }));
  fireEvent.click(screen.getByRole("button", { name: /TH5T.*64口 400G/ }));
  expect(screen.getByText("TH5T")).toBeTruthy();
  expect(screen.getByText("范围 1–224")).toBeTruthy();
  expect(screen.getAllByText("范围 0–64").length).toBe(3);
  expect((screen.getByLabelText("B300 GPU服务器") as HTMLInputElement).value).toBe("224");
  expect((screen.getByLabelText("全闪存储服务器") as HTMLInputElement).value).toBe("64");
  expect(screen.getByText("四网网络设备总数")).toBeTruthy();
  fireEvent.click(screen.getByRole("tab", { name: "存储网" }));
  expect(screen.getAllByText("未配置存储网").length).toBeGreaterThan(0);
});
