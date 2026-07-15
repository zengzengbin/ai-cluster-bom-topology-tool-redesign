# 计算网拓扑画布 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为现有计算网二层模型提供可访问、可读的 SVG 拓扑画布，并接入离线工作台。

**Architecture:** 新组件只消费 `buildComputeTopology` 返回的 `ComputeTopologyModel`，不重复计算 POD、Leaf、Spine 或 CX8。SVG 以代表节点呈现 Spine、POD/Leaf 与 B300/CX8 分区，摘要保留真实数量；不支持的三层场景显示模型对应的告警。

**Tech Stack:** React 19、TypeScript、Vitest、Testing Library、Vite 单文件构建。

## Global Constraints

- 计算网 SVG 只读取 `ComputeTopologyModel`，不得重新推导关键数量。
- 1–4 B300 显示双 Spine 直连，Leaf=0、Spine=2。
- 5–128 B300 显示虚拟双平面，POD Leaf 数量直接读取模型 `pods`。
- 129–224 B300 显示物理双平面，POD Leaf 数量直接读取模型 `pods`。
- B300 超过 224 台时不生成伪设备，显示“三层组网后续支持”告警。
- 正式产物保持为不依赖网络或本地服务的唯一 `dist/index.html`。
- 中文源码和文档使用 UTF-8 编码。

---

### Task 1: 锁定计算网拓扑组件的可见行为

**Files:**
- Create: `src/components/ComputeTopology.test.tsx`
- Create: `src/components/ComputeTopology.tsx`

**Interfaces:**
- Consumes: `ComputeTopologyModel` from `src/domain/computeTopology.ts`.
- Produces: `ComputeTopology({ topology }: { topology: ComputeTopologyModel }): JSX.Element`.

- [ ] **Step 1: 编写失败的组件测试**

```tsx
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { ComputeTopology } from "./ComputeTopology";
import { buildComputeTopology } from "../domain/computeTopology";

afterEach(cleanup);

it("renders the direct two-Spine view without Leaf nodes", () => {
  render(<ComputeTopology topology={buildComputeTopology(4)} />);
  expect(screen.getByRole("img", { name: "计算网拓扑" })).toBeTruthy();
  expect(screen.getByRole("img", { name: "计算网拓扑" }).textContent).toContain("双Spine直连");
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
  expect(screen.getByRole("group", { name: "POD 1 · Leaf 16 台" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 5 · Leaf 16 台" })).toBeTruthy();
  rerender(<ComputeTopology topology={buildComputeTopology(225)} />);
  expect(screen.getByText("B300数量超过224台，三层组网后续支持。")).toBeTruthy();
});
```

- [ ] **Step 2: 运行组件测试，确认因组件不存在而失败**

Run: `pnpm test -- src/components/ComputeTopology.test.tsx`

Expected: FAIL，提示找不到 `./ComputeTopology`。

- [ ] **Step 3: 实现最小 SVG 组件**

```tsx
import type { ComputeTopologyModel } from "../domain/computeTopology";

export function ComputeTopology({ topology }: { topology: ComputeTopologyModel }) {
  if (!topology.supported) {
    return <p className="empty-state">B300数量超过224台，三层组网后续支持。</p>;
  }

  const podLabels = topology.pods
    .map((leaf, index) => `POD ${index + 1} · Leaf ${leaf} 台`);

  return (
    <div className="topology-wrap">
      <svg className="compute-topology" viewBox="0 0 840 360" role="img" aria-label="计算网拓扑">
        <text className="topology-region-label" x="24" y="28">{topology.mode}</text>
        {podLabels.map((label, index) => <text key={label} x="80" y={100 + index * 34}>{label}</text>)}
      </svg>
      <div className="topology-summary"><span>Leaf {topology.leaf} 台</span><span>Spine {topology.spine} 台</span></div>
    </div>
  );
}
```

- [ ] **Step 4: 运行组件测试，确认通过**

Run: `pnpm test -- src/components/ComputeTopology.test.tsx`

Expected: PASS，3 个场景均通过。

### Task 2: 将代表节点画布补齐为分区和链路表达

**Files:**
- Modify: `src/components/ComputeTopology.tsx`
- Modify: `src/styles.css`
- Test: `src/components/ComputeTopology.test.tsx`

**Interfaces:**
- Consumes: `ComputeTopologyModel` and现有 `.topology-*` 视觉类。
- Produces: 有 Spine、POD/Leaf、B300/CX8 分区、代表设备、链路、摘要和图例的 SVG。

- [ ] **Step 1: 扩充失败测试，锁定摘要和图例**

```tsx
it("keeps real counts in the summary and explains representative nodes", () => {
  render(<ComputeTopology topology={buildComputeTopology(129)} />);
  expect(screen.getByText("POD 5 个")).toBeTruthy();
  expect(screen.getByText("Leaf 80 台")).toBeTruthy();
  expect(screen.getByText("Spine 64 台")).toBeTruthy();
  expect(screen.getByText("B300 129 台 / CX8 1032 张")).toBeTruthy();
  expect(screen.getByText("图中仅展示代表设备，数量以摘要为准")).toBeTruthy();
});
```

- [ ] **Step 2: 运行测试，确认新增断言失败**

Run: `pnpm test -- src/components/ComputeTopology.test.tsx`

Expected: FAIL，缺少 POD、B300/CX8 摘要或图例文字。

- [ ] **Step 3: 在组件中添加稳定的视图模型与 SVG 元素**

```tsx
const spineNodes = Array.from({ length: Math.min(topology.spine, 2) }, (_, index) => ({
  id: `spine-${index + 1}`,
  label: `Spine ${index + 1}`,
  detail: `共 ${topology.spine} 台`
}));

const podNodes = topology.mode === "双Spine直连" ? [] : topology.pods.map((leaf, index) => ({
  id: `pod-${index + 1}`,
  label: `POD ${index + 1}`,
  detail: `Leaf ${leaf} 台`
}));
```

使用与 `StorageTopology.tsx` 相同的 `<rect>`、`<line>` 和 `<text>` 模式绘制三个分区。双 Spine 直连时只绘制 Spine 到 B300 的连线；其余场景绘制 Spine 到每个 POD、每个 POD 到 B300 的连线。渲染以下摘要和图例：

```tsx
<div className="topology-summary">
  <span>POD {topology.pods.length} 个</span>
  <span>Leaf {topology.leaf} 台</span>
  <span>Spine {topology.spine} 台</span>
  <span>B300 {topology.cx8 / 8} 台 / CX8 {topology.cx8} 张</span>
</div>
<div className="topology-legend"><span>图中仅展示代表设备，数量以摘要为准</span></div>
```

在 `src/styles.css` 为 `.compute-topology` 添加与 `.storage-topology` 同等的 `display`、`min-width` 和 `width` 规则；复用现有 `.topology-*` 类，不新增与存储网无关的全局主题样式。

- [ ] **Step 4: 运行组件测试，确认通过**

Run: `pnpm test -- src/components/ComputeTopology.test.tsx`

Expected: PASS，4 个断言场景全部通过。

### Task 3: 接入工作台并完成阶段验证

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`
- Modify: `development-logs/2026-07-14.md`

**Interfaces:**
- Consumes: `ComputeTopology` and `computeTopology` from existing `useMemo`.
- Produces: 计算网结果卡片内可见的 SVG 拓扑；当天完整验证记录。

- [ ] **Step 1: 扩充页面失败测试**

```tsx
expect(screen.getByRole("img", { name: "计算网拓扑" })).toBeTruthy();
expect(screen.getByText("图中仅展示代表设备，数量以摘要为准")).toBeTruthy();
```

- [ ] **Step 2: 运行页面测试，确认缺少计算网 SVG 而失败**

Run: `pnpm test -- src/App.test.tsx`

Expected: FAIL，找不到名称为“计算网拓扑”的图片角色。

- [ ] **Step 3: 接入组件并更新阶段说明**

```tsx
import { ComputeTopology } from "./components/ComputeTopology";

<section className="result-card">
  <div><h2>计算网拓扑</h2><p>{computeTopology.mode}</p></div>
  <ComputeTopology topology={computeTopology} />
</section>
```

移除原计算网卡片中重复的 POD、Leaf 和 Spine 段落，以组件摘要作为唯一数量展示。将页首“当前阶段”更新为“存储网与计算网拓扑”。

- [ ] **Step 4: 运行页面和全量测试，确认通过**

Run: `pnpm test -- src/App.test.tsx && pnpm test`

Expected: PASS，页面测试与全部测试文件通过。

- [ ] **Step 5: 运行单文件构建并检查产物**

Run: `pnpm build`

Expected: PASS，`dist/` 仅有 `index.html`，且脚本输出“单文件校验通过：index.html”。

- [ ] **Step 6: 记录实际结果**

在 `development-logs/2026-07-14.md` 的完成事项、涉及文件、验证结果和待办中记录计算网 SVG 阶段实际修改与实际测试/构建结果；不得记录未执行的命令或未确认的离线双击验收。
