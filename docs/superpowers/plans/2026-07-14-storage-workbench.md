# 存储网工作台 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为统一存储网卡模式提供可操作的本地输入、BOM 表格与 2×200G 双上联拓扑展示。

**Architecture:** 复用 `calculateStorage` 作为唯一计算来源；新增拓扑视图模型将计算指标转换为可渲染的节点和链路，React 组件只负责输入与展示。页面不自行计算端口、Leaf、Spine 或 BOM 数量。

**Tech Stack:** React 19、TypeScript 5、Vitest 3、Testing Library、Vite 7。

## Global Constraints

- 存储网卡模式只能为 `none`、`1x400g`、`2x400g`、`2x200g`，且全局作用于 B300 和全闪服务器。
- `none` 不生成存储网 BOM 或拓扑设备；`2x200g` 专属物料不得出现在 400G 模式。
- 2×200G 拓扑每台代表服务器显示两个接口，并分别上联到两台不同的 Leaf。
- 不实现计算网、带内、带外、统一大拓扑、粒子背景或项目持久化。
- 生产构建仍必须输出一个无外部资源引用的 HTML。

---

## 文件结构

- `src/domain/storageTopology.ts`：从 `ProjectInput` 与 `StorageNetworkResult` 构建存储网节点、链路和状态文案。
- `src/domain/storageTopology.test.ts`：锁定 2×200G 双上联与 `none` 隐藏设备的纯函数测试。
- `src/components/InputPanel.tsx`：受控服务器数量与全局存储网卡模式输入。
- `src/components/BomTable.tsx`：展示 `BomItem[]`。
- `src/components/StorageTopology.tsx`：使用 SVG 显示拓扑节点和代表链路。
- `src/App.tsx`：组织输入、计算结果、BOM 与拓扑。
- `src/App.test.tsx`：锁定默认 2×200G BOM 和选择 `none` 后的页面状态。
- `vite.config.ts`、`package.json`：启用 jsdom 测试环境与 Testing Library。

## Task 1: 用测试锁定存储网拓扑视图模型

**Files:**
- Create: `src/domain/storageTopology.ts`
- Create: `src/domain/storageTopology.test.ts`

**Interfaces:**
- Produces: `buildStorageTopology(input: ProjectInput, result: StorageNetworkResult): StorageTopologyModel`。

- [x] **Step 1: 写入失败测试**

测试 `2x200g` 时模型含两个 ID 为 `server-200g-a`、`server-200g-b` 的接口节点，且分别连接 `leaf-1`、`leaf-2`；测试 `none` 时 `nodes` 与 `links` 均为空、`status` 为“未配置存储网”。

- [x] **Step 2: 运行失败测试**

运行：`pnpm test -- src/domain/storageTopology.test.ts`。

预期：失败，原因是找不到 `./storageTopology`。

- [x] **Step 3: 实现最小视图模型**

定义：

```ts
export interface StorageTopologyNode { id: string; label: string; detail: string; x: number; y: number; }
export interface StorageTopologyLink { from: string; to: string; label: string; }
export interface StorageTopologyModel { status: string; nodes: StorageTopologyNode[]; links: StorageTopologyLink[]; }
```

`none` 返回空数组；启用状态始终生成 `leaf-1` 与 `leaf-2`，并在有 Spine 时生成 `spine`。`2x200g` 使用两个服务器接口节点及两条分别指向两个 Leaf 的 200G 链路；其他模式生成一条标注为 400G 的代表链路。

- [x] **Step 4: 运行测试确认通过**

运行：`pnpm test -- src/domain/storageTopology.test.ts`。

预期：2 个测试通过。

## Task 2: 建立受控输入与 BOM 页面

**Files:**
- Create: `src/components/InputPanel.tsx`
- Create: `src/components/BomTable.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Create: `src/App.test.tsx`
- Modify: `package.json`
- Modify: `vite.config.ts`

**Interfaces:**
- Consumes: `ProjectInput`、`StorageNetworkResult`、`BomItem`。
- Produces: 可交互工作台，向 `StorageTopology` 传递计算结果。

- [x] **Step 1: 安装测试界面依赖并配置 jsdom**

执行：`pnpm add -D @testing-library/react @testing-library/user-event jsdom`。在 `vite.config.ts` 增加 `test: { environment: "jsdom" }`。

- [x] **Step 2: 写入失败页面测试**

测试初始渲染包含“服务器侧200G模块”和 `272`；使用 `fireEvent.change` 选择 `none` 后，显示“未配置存储网”，且页面中不再含“服务器侧200G模块”。

- [x] **Step 3: 运行失败测试**

运行：`pnpm test -- src/App.test.tsx`。

预期：失败，因为当前骨架没有受控模式选择或 BOM。

- [x] **Step 4: 实现输入与 BOM 组件并接入 App**

`InputPanel` 的模式 `<select aria-label="存储网卡模式">` 固定显示“不配置存储网、1×400G、2×400G、2×200G”。`App` 默认输入为 B300=128、全闪=8、混闪=16、管理=8、模式=`2x200g`，并只通过 `calculateStorage` 取得结果。`BomTable` 使用表格字段“序号、产品名称、型号、数量、计算依据”。

- [x] **Step 5: 运行页面与领域全量测试**

运行：`pnpm test`。

预期：存储网领域测试和页面测试全部通过。

## Task 3: 渲染 SVG 存储网拓扑并完成构建验证

**Files:**
- Create: `src/components/StorageTopology.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Modify: `development-logs/2026-07-14.md`

**Interfaces:**
- Consumes: `StorageTopologyModel`。
- Produces: 可读的 Leaf/Spine/服务器代表拓扑与 `none` 状态文案。

- [x] **Step 1: 实现 SVG 组件**

使用 `viewBox="0 0 840 360"`；先渲染链接，再渲染节点。节点显示 `label` 和 `detail`。`2x200g` 服务器接口节点显示“200G A”“200G B”，两个链路分别标注“200G”；`none` 仅显示状态文本。

- [x] **Step 2: 在 App 中接入拓扑模型和组件**

使用 `buildStorageTopology(input, storageResult)`，并把模型传入 `StorageTopology`。不得在组件中重新计算数量。

- [x] **Step 3: 运行全量验证**

运行：`pnpm test && pnpm build`。

预期：所有测试通过，`dist/` 仅有一个 HTML，单文件校验成功。

- [x] **Step 4: 更新当天日志与计划复核**

记录实际测试数、构建结果、产物大小和未覆盖的浏览器双击实测；勾选本计划已完成步骤。

## 计划自检

- `calculateStorage` 是 BOM 唯一来源，`buildStorageTopology` 只读取该结果。
- `none`、2×200G、400G 模式隔离和双上联都有测试或可视化实现步骤。
- 本阶段不扩张到尚未确认的网络、导出或视觉增强功能。
