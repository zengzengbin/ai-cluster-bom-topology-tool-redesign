# 原工具计算网布局迁移 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 用原工具的紧凑布局替换当前失真的计算网画布，首先确保默认 128 台 B300 完整可见且无跨 POD 乱线。

**Architecture:** `ComputeTopologyModel` 仍是唯一数据输入；`ComputeTopology.tsx` 仅把模型适配为原 `ComputeTopologyView` 的 POD、Leaf、Spine 与服务器坐标。复用原工具的 1220×660 虚拟双平面、260 宽 POD、成对 P1/P2 设备及代表网卡布局；不复制原工具的业务计算函数。

**Tech Stack:** React 19、TypeScript、SVG、Vitest、Testing Library、Vite 单文件构建。

## Global Constraints

- 原工具 `D:\ai-cluster-bom-topology-tool-main\src\components\ComputeTopologyView.tsx` 为视觉布局基准。
- 计算规则只能读取 `ComputeTopologyModel`，不得在组件中重算 Leaf、Spine、POD、CX8 或告警。
- 默认 128 台 B300 为 4 个 POD，虚拟双平面画布固定为 1220×660，四个 260 宽 POD 完整可见。
- Leaf→服务器链路仅限同 POD；正式产物继续为离线单一 `dist/index.html`。

---

### Task 1: 锁定默认虚拟双平面的紧凑布局

**Files:**
- Modify: `src/components/ComputeTopology.test.tsx`
- Modify: `src/components/ComputeTopology.tsx`

**Interfaces:**
- Consumes: `ComputeTopologyModel` 的 `b300Servers`、`pods`、`leaf`、`spine`、`cx8`、`mode`。
- Produces: 原工具结构的 1220×660 虚拟双平面 SVG。

- [x] **Step 1: 写失败测试**

追加默认 128 台断言：SVG `viewBox` 为 `0 0 1220 660`，含 `核心层 Spine`、`接入层 Leaf`、四个 POD 分组、`P1`/`P2` Spine 对和 `服务器 97~128；每台 8 张 CX8`；并断言 Leaf→服务器路径的 `data-pod` 只连接同一 POD。

- [x] **Step 2: 运行测试确认失败**

Run: `pnpm test -- src/components/ComputeTopology.test.tsx`

Expected: FAIL，现有画布是 790 高、540 宽 POD 且没有原工具的紧凑结构和同 POD 链路标记。

- [x] **Step 3: 最小实现原工具虚拟双平面布局**

在 `ComputeTopology.tsx` 用局部纯函数实现 `visibleIndexes`、`representativeLeafLabels`、`spreadCenters`、`buildLeafPairs` 与 `serverLabelsForPod`；虚拟双平面采用原工具的 1220×660、`podWidth=260`、`podGap=16`、`spineY=112`、`leafY=312`、`podY=404`。使用 `SpinePair`、`LeafBlock`、`ServerNodeWithNics` 局部 SVG 函数绘制成对 Spine、红黄 Leaf 和 8 条 NIC 条服务器。

- [x] **Step 4: 运行组件测试确认通过**

Run: `pnpm test -- src/components/ComputeTopology.test.tsx`

Expected: PASS，现有直连/物理/告警覆盖保持通过，新增默认紧凑布局断言通过。

### Task 2: 对齐原工具视觉样式与页面回归

**Files:**
- Modify: `src/styles.css`
- Modify: `src/App.test.tsx`

- [x] **Step 1: 写失败页面断言**

在 `src/App.test.tsx` 断言默认计算网同时出现 `核心层 Spine`、`接入层 Leaf` 与 `服务器 97~128；每台 8 张 CX8`。

- [x] **Step 2: 运行页面测试确认失败**

Run: `pnpm test -- src/App.test.tsx`

Expected: FAIL，当前页面仍输出旧版标题色带和服务器说明。

- [x] **Step 3: 迁移最小必要样式**

将原工具的 `.topology-scroll`、`.zone`、`.zone-compute`、`.plane-p1`、`.plane-p2`、`.plane-dashed`、`.leaf-p1`、`.leaf-p2`、`.pod-frame`、`.server-base`、`.nic-text` 样式以当前项目命名空间补入 `src/styles.css`；不改动存储网专属样式。

- [x] **Step 4: 运行页面与全量测试**

Run: `pnpm test -- src/App.test.tsx; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; pnpm test`

Expected: PASS，页面测试和全量测试均通过。

### Task 3: 单文件构建与日志

**Files:**
- Modify: `development-logs/2026-07-14.md`

- [x] **Step 1: 构建离线交付物**

Run: `pnpm build`

Expected: PASS，`dist/` 仅生成 `index.html`。

- [x] **Step 2: 记录实际结果**

在当天日志记录原工具布局迁移、实际测试数、构建产物字节数，以及应用内浏览器连接异常和实际断网双击验收未执行。
