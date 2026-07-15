# 计算网高保真拓扑迁移 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将计算网 SVG 升级为原工具风格的 Spine、Leaf、POD 与服务器高保真拓扑，同时保持数量完全同源于计算结果。

**Architecture:** `calculateComputeMetrics` 继续是唯一业务规则来源；`buildComputeTopology` 原样传递 B300 数量、POD Leaf 分布和模式；`ComputeTopology` 只做纯布局和 SVG 渲染。高保真设备和链路使用同一组件文件内的局部渲染函数，避免本阶段提前抽取共享视觉库。

**Tech Stack:** React 19、TypeScript、Vitest、Testing Library、Vite 单文件构建。

## Global Constraints

- `ComputeTopology` 不得推导 POD、Leaf、Spine、CX8 或告警，所有数量只读取 `ComputeTopologyModel`。
- 1–4 B300 为双 Spine 直连且不显示 Leaf/POD；5–128 为虚拟双平面；129–224 为物理双平面；超过 224 显示三层后续支持告警。
- POD 的 Leaf 数量必须直接读取 `topology.pods[index]`，33 台 B300 必须保留 `[16, 2]`。
- SVG 仅用内联元素和现有 CSS；正式产物仍为唯一离线 `dist/index.html`。
- 中文源码、测试和文档均使用 UTF-8。

---

### Task 1: 让拓扑模型携带原始 B300 数量

**Files:**
- Modify: `src/domain/computeTopology.test.ts`
- Modify: `src/domain/computeTopology.ts`

**Interfaces:**
- Consumes: `ComputeMetrics.b300Servers` from `src/domain/compute.ts`.
- Produces: `ComputeTopologyModel` 增加只读数字字段 `b300Servers`。

- [x] **Step 1: 编写失败测试**

在 `src/domain/computeTopology.test.ts` 增加：

```ts
it("keeps the B300 server count in the topology model", () => {
  expect(buildComputeTopology(33)).toMatchObject({ b300Servers: 33, cx8: 264 });
});
```

- [x] **Step 2: 运行测试确认失败**

Run: `pnpm test -- src/domain/computeTopology.test.ts`

Expected: FAIL，模型缺少 `b300Servers`。

- [x] **Step 3: 最小实现字段透传**

在接口中添加字段，并在返回值中透传已计算的值：

```ts
export interface ComputeTopologyModel {
  mode: "双Spine直连" | "虚拟双平面" | "物理双平面" | "三层后续支持";
  b300Servers: number;
  pods: number[];
  leaf: number;
  spine: number;
  cx8: number;
  supported: boolean;
}

return {
  mode,
  b300Servers: metrics.b300Servers,
  pods: metrics.podLeafCounts,
  leaf: metrics.leaf,
  spine: metrics.spine,
  cx8: metrics.cx8,
  supported: metrics.supported
};
```

- [x] **Step 4: 运行测试确认通过**

Run: `pnpm test -- src/domain/computeTopology.test.ts`

Expected: PASS，现有分布用例和新增 B300 字段用例通过。

### Task 2: 以失败测试锁定高保真计算网画布

**Files:**
- Modify: `src/components/ComputeTopology.test.tsx`
- Modify: `src/components/ComputeTopology.tsx`

**Interfaces:**
- Consumes: 完整 `ComputeTopologyModel`。
- Produces: 含高保真分区、可访问设备组、POD 说明、VRF 说明和告警画布的 `ComputeTopology`。

- [x] **Step 1: 写入高保真失败断言**

在组件测试中追加：

```tsx
it("renders the virtual dual-plane visual language from actual POD counts", () => {
  render(<ComputeTopology topology={buildComputeTopology(33)} />);
  expect(screen.getByText("核心层（Spine）- 虚拟双平面 [16 台]")).toBeTruthy();
  expect(screen.getByText("VRF逃生链路：P1/P2共享核心，逻辑隔离")).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 1：B300 1–32，Leaf 16 台" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 2：B300 33–33，Leaf 2 台" })).toBeTruthy();
expect(screen.getByRole("group", { name: "POD 1 P1 Leaf 1" })).toBeTruthy();
expect(screen.getByRole("group", { name: "POD 1 P2 Leaf 1" })).toBeTruthy();
});

it("renders the physical dual-plane and detailed warning canvases", () => {
  const { rerender } = render(<ComputeTopology topology={buildComputeTopology(129)} />);
  expect(screen.getByText("核心层（Spine）- 物理双平面 [64 台]")).toBeTruthy();
  expect(screen.getByRole("group", { name: "POD 5：B300 129–129，Leaf 16 台" })).toBeTruthy();
  rerender(<ComputeTopology topology={buildComputeTopology(225)} />);
  expect(screen.getByText("B300数量超过224台")).toBeTruthy();
  expect(screen.getByText("当前 B300 = 225 台")).toBeTruthy();
});
```

- [x] **Step 2: 运行组件测试确认失败**

Run: `pnpm test -- src/components/ComputeTopology.test.tsx`

Expected: FAIL，当前简化 SVG 缺少上述标题、POD 分组、平面 Leaf 与告警内容。

- [x] **Step 3: 替换为高保真 SVG 布局**

在 `ComputeTopology.tsx` 添加以下布局常量和局部类型：

```ts
type VisibleIndex = number | "ellipsis";

const CANVAS_HEIGHT = 790;
const POD_WIDTH = 540;
const POD_GAP = 60;
const POD_START_X = 40;

function visibleIndexes(count: number, fullLimit: number): VisibleIndex[] {
  if (count <= fullLimit) return Array.from({ length: count }, (_, index) => index);
  return [0, 1, "ellipsis", count - 1];
}

function podRange(b300Servers: number, podIndex: number) {
  const start = podIndex * 32 + 1;
  const end = Math.min(b300Servers, start + 31);
  return { start, end, serverCount: Math.max(end - start + 1, 0) };
}
```

受支持场景使用 `visibleIndexes(topology.pods.length, 5)` 布置 POD；每个真实 POD 的 Leaf 数取 `topology.pods[podIndex]`，每个平面的代表 Leaf 数为 `Math.max(1, leafCount / 2)`。使用 `visibleIndexes` 分别生成 Spine、Leaf 和服务器的代表项，省略项只显示省略号和省略数量。

SVG 必须输出以下固定结构：

```tsx
<svg className="compute-topology detailed-topology" viewBox={`0 0 ${canvasWidth} ${CANVAS_HEIGHT}`} role="img" aria-label="计算网拓扑">
  <rect className="zone zone-compute" x="40" y="30" width={canvasWidth - 80} height="200" rx="12" />
  <rect x="40" y="30" width={canvasWidth - 80} height="62" rx="12" fill="#4d7f2c" />
  <text className="zone-heading-white" x="68" y="58">{`核心层（Spine）- ${topology.mode} [${topology.spine} 台]`}</text>
  {topology.mode === "虚拟双平面" && <text className="compute-vrf-note" x={canvasWidth / 2} y="114" textAnchor="middle">VRF逃生链路：P1/P2共享核心，逻辑隔离</text>}
  {/* Spine 设备、Spine→Leaf 曲线、Leaf 分区、Leaf→服务器曲线和 POD 卡片 */}
</svg>
```

每个真实 POD 使用可访问名称：

```tsx
<g role="group" aria-label={`POD ${podIndex + 1}：B300 ${range.start}–${range.end}，Leaf ${leafCount} 台`}>
```

每个 Leaf 使用包含 POD 编号的唯一 `aria-label`，例如 `POD 1 P1 Leaf 1` 或 `POD 1 P2 Leaf 1`；P1 Leaf 为 `.leaf-p1`，P2 Leaf 为 `.leaf-p2`。设备面板由 `<rect>`、端口点阵 `<circle>` 和文本组成；链路为 `C` 贝塞尔 `<path>`，使用 `stroke="#6ea8fe"`、`opacity="0.45"` 和 `fill="none"`。

不支持场景返回：

```tsx
<div className="topology-scroll">
  <svg className="compute-topology detailed-topology" viewBox="0 0 800 360" role="img" aria-label="计算网拓扑">
    <rect x="40" y="40" width="720" height="280" rx="18" className="zone-warning" />
    <text x="400" y="160" textAnchor="middle" className="topology-title-large">B300数量超过224台</text>
    <text x="400" y="208" textAnchor="middle" className="topology-note">三层组网后续支持。</text>
    <text x="400" y="248" textAnchor="middle" className="topology-info">当前 B300 = {topology.b300Servers} 台</text>
  </svg>
</div>
```

- [x] **Step 4: 添加最小样式范围**

在 `src/styles.css` 新增：

```css
.topology-scroll { overflow: auto; border: 1px solid #e5ebf0; border-radius: 12px; }
.storage-topology { display: block; min-width: 720px; width: 100%; }
.compute-topology { display: block; min-width: 1200px; width: 100%; }
.zone { fill: #ffffff; stroke: #9aa3b1; stroke-width: 1.4; stroke-dasharray: 6 4; }
.zone-compute { fill: #fafdf2; stroke: #4d7f2c; stroke-dasharray: none; }
.zone-warning { fill: #fff7e6; stroke: #d97706; stroke-width: 1.4; stroke-dasharray: 6 4; }
.leaf-p1 { fill: #ff3838; stroke: #cc0000; stroke-width: 1; }
.leaf-p2 { fill: #f5cf00; stroke: #c2a300; stroke-width: 1; }
.compute-vrf-note { fill: #7c2dd6; font-size: 13px; font-weight: 700; }
.pod-frame { fill: rgba(245,247,250,.5); stroke: #6c6f78; stroke-width: 1.2; stroke-dasharray: 5 3; }
.topology-title-large { fill: #b94e00; font-size: 18px; font-weight: 700; text-anchor: middle; }
.topology-note { fill: #5f6d7b; font-size: 12px; text-anchor: middle; }
.topology-info { fill: #6b4700; font-size: 13px; text-anchor: middle; }
```

复用已有 `.topology-node`、`.topology-node-label` 和 `.topology-node-detail`；添加上述告警文字样式，不得改动存储网专属样式。

- [x] **Step 5: 运行组件测试确认通过**

Run: `pnpm test -- src/components/ComputeTopology.test.tsx`

Expected: PASS，直连、虚拟、物理、告警和真实 POD 分布测试全部通过。

### Task 3: 接入检查、完整验证与日志

**Files:**
- Modify: `src/App.test.tsx`
- Modify: `development-logs/2026-07-14.md`

**Interfaces:**
- Consumes: 已接入 `App.tsx` 的 `ComputeTopology`。
- Produces: 高保真 SVG 页面回归覆盖和真实验证记录。

- [x] **Step 1: 编写页面回归断言**

在 `src/App.test.tsx` 的现有测试中增加：

```tsx
expect(screen.getByText("核心层（Spine）- 虚拟双平面 [32 台]")).toBeTruthy();
expect(screen.getByText("VRF逃生链路：P1/P2共享核心，逻辑隔离")).toBeTruthy();
```

- [x] **Step 2: 运行页面回归测试**

Run: `pnpm test -- src/App.test.tsx`

Expected: 本计划执行时 Task 2 已完成，因此页面断言应通过，用于确认默认配置已接入高保真画布。

- [x] **Step 3: 运行页面和全量测试**

Run: `pnpm test -- src/App.test.tsx && pnpm test`

Expected: PASS，页面测试与全部测试文件通过。

- [x] **Step 4: 运行单文件构建**

Run: `pnpm build`

Expected: PASS，输出“单文件校验通过：index.html”，且 `dist/` 仅包含 `index.html`。

- [x] **Step 5: 记录实际结果**

在 `development-logs/2026-07-14.md` 记录高保真计算网迁移的实际涉及文件、测试总数、构建结果和未完成范围。不得将未执行的断网双击测试记录为已完成。
