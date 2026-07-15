# 存储网拓扑视觉迁移 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将当前简化存储网图升级为分区、层级、代表服务器和链路说明齐全的工程化拓扑，同时保留 2×200G 双上联。

**Architecture:** 继续由 `buildStorageTopology` 输出节点、链路和统计；组件仅根据模型绘制 SVG 区域、设备与代表链路。视觉层不得重新推导数量。

**Tech Stack:** React 19、TypeScript、SVG、Vitest、Testing Library。

## Global Constraints

- 2×200G 的两个代表接口必须分别连接 `leaf-1` 和 `leaf-2`。
- 节点和摘要数量必须来自 `StorageNetworkResult.metrics`。
- `none` 模式只显示未配置状态，不得显示伪设备。
- 不迁移计算网、带内、带外或统一大拓扑。

---

### Task 1: 扩展拓扑模型的工程化标注

**Files:**
- Modify: `src/domain/storageTopology.ts`
- Modify: `src/domain/storageTopology.test.ts`

**Interfaces:**
- Produces: `StorageTopologyModel.summary`、`regions` 和 `legend`。

- [ ] **Step 1: 写入失败测试**

断言 2×200G 模型包含摘要 `B300 128 台`、`全闪 8 台`、`Leaf 6 台`、`Spine 4 台`；区域名称依次为“存储核心区”“存储接入区”“服务器存储接口”。

- [ ] **Step 2: 运行失败测试**

运行：`pnpm test -- src/domain/storageTopology.test.ts`；预期缺少 `summary` 或 `regions`。

- [ ] **Step 3: 实现模型字段**

```ts
interface StorageTopologyRegion { label: string; x: number; y: number; width: number; height: number; }
interface StorageTopologyModel { status: string; nodes: StorageTopologyNode[]; links: StorageTopologyLink[]; regions: StorageTopologyRegion[]; summary: string[]; legend: string[]; }
```

启用模式生成 3 个区域、真实数量摘要和“图中仅展示代表设备，数量以摘要为准”说明；`none` 返回空区域、空摘要与空图例。

- [ ] **Step 4: 运行测试确认通过**

运行：`pnpm test -- src/domain/storageTopology.test.ts`；预期通过。

### Task 2: 升级 SVG 布局与视觉说明

**Files:**
- Modify: `src/components/StorageTopology.tsx`
- Modify: `src/styles.css`
- Modify: `src/App.test.tsx`

**Interfaces:**
- Consumes: `StorageTopologyModel.regions`、`summary`、`legend`。

- [ ] **Step 1: 写入失败页面断言**

在默认 2×200G 页面测试中断言存在“存储核心区”“存储接入区”“服务器存储接口”和“图中仅展示代表设备，数量以摘要为准”。

- [ ] **Step 2: 运行失败测试**

运行：`pnpm test -- src/App.test.tsx`；预期缺少上述文本。

- [ ] **Step 3: 实现 SVG 分区、分层设备和图例**

SVG 先绘制带标题的区域矩形，再绘制链路、节点和链路标签；SVG 下方显示摘要标签与图例。节点采用核心、接入、服务器三种视觉样式；2×200G 保持两个服务器接口节点和两条不同 Leaf 的 200G 链路。

- [ ] **Step 4: 运行全量验证**

运行：`pnpm test && pnpm build`；预期全部通过且只生成一个 HTML。

### Task 3: 记录与验收

**Files:**
- Modify: `development-logs/2026-07-14.md`
- Modify: `docs/superpowers/plans/2026-07-14-storage-topology-visual.md`

- [ ] **Step 1: 记录验证与风险**

记录测试数、构建结果、产物大小，以及“当前只迁移存储网拓扑”的边界。

- [ ] **Step 2: 勾选计划并复核**

确认所有步骤完成、无占位项，且 2×200G 与 `none` 的测试仍通过。
