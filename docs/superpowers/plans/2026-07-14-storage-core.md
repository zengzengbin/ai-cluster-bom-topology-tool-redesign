# 智算工具存储网计算核心 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立可离线打包的前端工程，并以测试驱动方式实现全局统一存储网卡模式与 2×200G 存储网 BOM 计算核心。

**Architecture:** 将输入、端口派生量和存储网 BOM 放在无副作用的领域模块中。React 应用在本阶段只提供构建入口；页面、四网拓扑和粒子背景留给独立后续阶段。Vite 负责开发，单文件插件负责将构建后的运行资源内联到 HTML。

**Tech Stack:** React 19、TypeScript 5、Vite 7、Vitest 3、vite-plugin-singlefile。

## Global Constraints

- 最终生产构建只能交付一个可双击运行的 HTML 文件；运行时不得访问网络或本地服务。
- 所有中文源码和文档使用 UTF-8。
- 存储网卡模式只能为 `none`、`1x400g`、`2x400g`、`2x200g`，并全局作用于 B300 与全闪服务器。
- `4x400g` 和按服务器类别混选存储网卡均不得实现。
- `2x200g` 专属物料不得出现在 1×400G 或 2×400G 模式。
- 当前工作区尚未初始化 Git 仓库；本计划不执行提交，待用户另行建立版本库后再纳入提交步骤。

---

## 文件结构

- `package.json`：固定开发、测试和单文件构建命令。
- `vite.config.ts`：React 与单文件构建配置，输出到 `dist/`。
- `index.html`、`src/main.tsx`、`src/App.tsx`、`src/styles.css`：最小应用入口，用于验证工程可构建。
- `src/domain/types.ts`：输入、派生指标、BOM 和计算结果的唯一类型定义。
- `src/domain/math.ts`：端口数量计算所需的纯数学函数。
- `src/domain/storage.ts`：存储网端口、设备和 BOM 的纯计算函数。
- `src/domain/storage.test.ts`：存储网模式、设备数量与物料隔离测试。
- `scripts/assert-single-file.mjs`：验证构建目录仅含 HTML 且不含外部资源引用。

## Task 1: 建立可测试、可单文件构建的工程骨架

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`

**Interfaces:**
- Produces: `pnpm test`、`pnpm build` 和 `pnpm verify:single-file` 三个命令。

- [x] **Step 1: 创建包清单与脚本**

写入以下 `package.json`：

```json
{
  "name": "ai-cluster-bom-topology-tool-redesign",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "test": "vitest run",
    "build": "tsc --noEmit && vite build && node scripts/assert-single-file.mjs",
    "verify:single-file": "node scripts/assert-single-file.mjs"
  },
  "dependencies": {
    "@vitejs/plugin-react": "^5.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "vite": "^7.0.0",
    "vite-plugin-singlefile": "^2.3.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "typescript": "^5.8.0",
    "vitest": "^3.2.0"
  }
}
```

- [x] **Step 2: 创建 TypeScript、Vite 与最小入口文件**

`tsconfig.json` 设置 `target: "ES2022"`、`moduleResolution: "Bundler"`、`strict: true`、`jsx: "react-jsx"`，并包含 `src` 与 `vite.config.ts`。`vite.config.ts` 必须使用：

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
  build: { assetsInlineLimit: 100_000_000, cssCodeSplit: false }
});
```

入口文件应只渲染“智算配置工具重做 - 计算核心建设中”，并从 `src/styles.css` 导入基础样式。

- [x] **Step 3: 安装依赖并运行构建**

运行：`pnpm install --frozen-lockfile=false`，随后运行：`pnpm build`。

预期：TypeScript 检查通过；`dist/` 中只有一个 `.html` 文件；单文件校验脚本暂缺时构建应失败，作为下一步校验脚本的失败基线。

- [x] **Step 4: 创建单文件校验脚本并再次构建**

创建 `scripts/assert-single-file.mjs`，实现以下逻辑：读取 `dist/` 顶层文件，断言只有一个 `.html`；读取 HTML 后断言不存在外部 URL 形式的资源属性（脚本、样式、图片、媒体或 iframe 的 `src`/`href`）、任意 `<script src=`、任意 `<link ... href=` 和 `import(`。异常时以非零状态退出。React 内联代码中的错误说明 URL 与 XML 命名空间不属于外部资源引用，不得误报。

- [x] **Step 5: 验证工程骨架**

运行：`pnpm test && pnpm build`。

预期：Vitest 显示无测试文件时不应被视为成功；如 Vitest 默认返回非零，先创建后续任务的测试再执行全量命令。本任务仅确认 `pnpm build` 成功并生成单一 HTML。

## Task 2: 锁定存储网输入和端口派生量

**Files:**
- Create: `src/domain/types.ts`
- Create: `src/domain/math.ts`
- Create: `src/domain/storage.ts`
- Create: `src/domain/storage.test.ts`

**Interfaces:**
- Produces: `getStorageMetrics(input: ProjectInput): StorageMetrics`。
- Consumes: `ProjectInput` 与 `StorageNicMode`。

- [x] **Step 1: 写入失败测试**

在 `src/domain/storage.test.ts` 写入：

```ts
import { describe, expect, it } from "vitest";
import { getStorageMetrics } from "./storage";

const base = {
  b300Servers: 128,
  allFlashServers: 8,
  hybridStorageServers: 16,
  managementServers: 8
};

describe("getStorageMetrics", () => {
  it("disables storage for none", () => {
    expect(getStorageMetrics({ ...base, storageNicMode: "none" })).toMatchObject({
      enabled: false, equivalent400Ports: 0, physical200Ports: 0, leaf: 0, spine: 0
    });
  });

  it("uses one 400G equivalent and two physical 200G ports per storage server", () => {
    expect(getStorageMetrics({ ...base, storageNicMode: "2x200g" })).toMatchObject({
      enabled: true, storageServerCount: 136, equivalent400Ports: 136,
      physical200Ports: 272, leaf: 6, spine: 4
    });
  });

  it("uses two 400G equivalents per storage server for 2x400g", () => {
    expect(getStorageMetrics({ ...base, storageNicMode: "2x400g" })).toMatchObject({
      equivalent400Ports: 272, physical200Ports: 0, leaf: 10, spine: 8
    });
  });
});
```

- [x] **Step 2: 运行测试并确认失败**

运行：`pnpm test -- src/domain/storage.test.ts`。

预期：失败，错误为无法解析 `./storage` 或找不到导出 `getStorageMetrics`。

- [x] **Step 3: 实现最小类型、数学函数和指标计算**

在 `src/domain/types.ts` 定义：

```ts
export type StorageNicMode = "none" | "1x400g" | "2x400g" | "2x200g";
export interface ProjectInput { b300Servers: number; allFlashServers: number; hybridStorageServers: number; managementServers: number; storageNicMode: StorageNicMode; }
export interface StorageMetrics { enabled: boolean; storageServerCount: number; equivalent400Ports: number; physical200Ports: number; leaf: number; spine: number; directLeafPair: boolean; }
export interface BomItem { network: string; sequence: number; productName: string; model: string; description: string; quantity: number; calculation: string; }
export interface StorageNetworkResult { metrics: StorageMetrics; items: BomItem[]; notes: string[]; }
```

在 `src/domain/math.ts` 定义 `ceilDivide`、`roundUpToEven`、`roundUpPowerOfTwo`。在 `src/domain/storage.ts` 使用模式映射 `{ none: 0, "1x400g": 1, "2x400g": 2, "2x200g": 1 }` 计算等效端口；仅 `2x200g` 计算 `storageServerCount * 2` 个物理 200G 端口；按设计文档计算 Leaf 和 Spine。

- [x] **Step 4: 运行测试并确认通过**

运行：`pnpm test -- src/domain/storage.test.ts`。

预期：3 个测试通过。

## Task 3: 实现存储网 BOM 与 2×200G 物料隔离

**Files:**
- Modify: `src/domain/storage.ts`
- Modify: `src/domain/storage.test.ts`

**Interfaces:**
- Produces: `calculateStorage(input: ProjectInput): StorageNetworkResult`。
- Consumes: `getStorageMetrics`。

- [x] **Step 1: 写入失败的 2×200G BOM 测试**

追加以下测试：

```ts
import { calculateStorage } from "./storage";

it("creates the dedicated 2x200g optics and breakout cable only for 2x200g", () => {
  const result = calculateStorage({ ...base, storageNicMode: "2x200g" });
  expect(result.items).toEqual(expect.arrayContaining([
    expect.objectContaining({ productName: "LEAF下联模块", model: "400G-Q112-SR8-MM850", quantity: 136 }),
    expect.objectContaining({ productName: "服务器侧200G模块", model: "200G-Q56-SR4-MM850(D)", quantity: 272 }),
    expect.objectContaining({ productName: "LEAF与服务器互联线缆", model: "MPO16-2MPO8-MM-30M", quantity: 136 })
  ]));
});

it("does not create 2x200g dedicated materials for 1x400g", () => {
  const models = calculateStorage({ ...base, storageNicMode: "1x400g" }).items.map((item) => item.model);
  expect(models).not.toContain("400G-Q112-SR8-MM850");
  expect(models).not.toContain("200G-Q56-SR4-MM850(D)");
  expect(models).not.toContain("MPO16-2MPO8-MM-30M");
});
```

- [x] **Step 2: 运行测试并确认失败**

运行：`pnpm test -- src/domain/storage.test.ts`。

预期：失败，错误为缺少 `calculateStorage` 导出。

- [x] **Step 3: 实现 BOM 函数**

实现 `calculateStorage`：`none` 返回空 `items` 与“未配置存储网”说明；非 `none` 生成 Leaf、必要时 Spine、Spine-Leaf 互联物料；`2x200g` 额外使用设计文档中的三条专属物料及完整中文描述和公式；400G 模式使用原项目 400G 下联物料，且不得输出 2×200G 型号。

- [x] **Step 4: 运行目标测试并确认通过**

运行：`pnpm test -- src/domain/storage.test.ts`。

预期：5 个测试通过。

## Task 4: 验证单文件构建与文档记录

**Files:**
- Modify: `scripts/assert-single-file.mjs`
- Modify: `development-logs/2026-07-14.md`

**Interfaces:**
- Consumes: `dist/` 的生产构建结果。
- Produces: 可重复运行的离线构建校验结果。

- [x] **Step 1: 增加校验脚本测试条件**

在脚本中同时断言 HTML 至少含有一个内联 `<script>`，并排除资源标签中的外部 URL、任意脚本/样式外链与 `import(`。允许 React 内联代码中的错误说明 URL、XML 命名空间和产品描述中的斜杠字符。

- [x] **Step 2: 执行全量验证**

运行：`pnpm test && pnpm build`。

预期：全部 Vitest 测试通过；构建成功；`dist/` 仅有一个 HTML；校验脚本成功退出。

- [x] **Step 3: 检查产物内容**

运行 PowerShell：

```powershell
Get-ChildItem -LiteralPath dist -File
Select-String -LiteralPath (Get-ChildItem dist -Filter *.html).FullName -Pattern '<script[^>]+src=','<link[^>]+href=','import\('
```

预期：仅列出一个 HTML；第二条命令无匹配结果。`https://react.dev/errors/` 或 XML 命名空间位于内联 React 代码中，不作为外部资源失败条件。

- [x] **Step 4: 更新当天日志**

记录本阶段的实现文件、`pnpm test && pnpm build` 的实际结果、单文件产物检查结果，以及下一阶段“BOM 页面与存储网拓扑”的待办。

## 计划自检

- 需求覆盖：全局模式、取消 4×400G、`none`、2×200G 的端口/BOM隔离和单文件构建均有对应任务。
- 范围控制：计算网、带内、带外、完整页面、粒子背景和最终浏览器双击验收均拆分至后续阶段。
- 类型一致：`ProjectInput`、`StorageNicMode`、`StorageMetrics`、`calculateStorage` 和 `getStorageMetrics` 在所有任务中使用同一名称。
- 无占位步骤：每个实现和测试步骤均指定文件、接口、命令或具体断言。
