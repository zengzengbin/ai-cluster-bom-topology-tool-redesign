# 计算网核心迁移 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 迁移 B300 二层计算网的分段数量规则，输出可供后续 BOM 与 POD 拓扑共用的同源指标。

**Architecture:** 新增纯函数 `calculateComputeMetrics(b300Servers)`；函数输出模式、POD、Leaf、Spine、CX8、支持状态和按 POD 分段的 Leaf 数组。页面和未来 BOM/拓扑均读取这一个结果。

**Tech Stack:** TypeScript、Vitest。

## Global Constraints

- B300=1–4 为双 Spine 直连：Leaf=0、Spine=2。
- B300=5–128 为虚拟双平面：POD=`ceil(B300/32)`，满 POD Leaf=16；最后 POD 按 `B300×8×2/32` 先取偶数再取 2 的幂，单 POD≤16。
- B300=129–224 为物理双平面：Leaf=`POD×16`；Spine=`roundUpPowerOfTwo(Leaf/2)`。
- B300>224 不生成二层结果，返回三层后续支持告警。

### Task 1: 编写分段规则失败测试

**Files:** Create `src/domain/compute.test.ts`

- [ ] 测试 B300=4、5、33、128、129、225 分别得到 `(0,2)`、`(4,2)`、`(18,16)`、`(64,32)`、`(80,64)` 和不支持状态。
- [ ] 运行 `pnpm test -- src/domain/compute.test.ts`，预期因缺少 `./compute` 失败。

### Task 2: 实现同源指标函数

**Files:** Create `src/domain/compute.ts`

- [ ] 定义 `ComputeMetrics` 与 `calculateComputeMetrics(b300Servers)`；使用现有 `ceilDivide`、`roundUpToEven`、`roundUpPowerOfTwo`。
- [ ] 对虚拟双平面逐 POD 计算 Leaf，禁止把补齐 Leaf 追加到已满 POD。
- [ ] 运行 `pnpm test -- src/domain/compute.test.ts`，预期通过。

### Task 3: 全量验证与记录

**Files:** Modify `development-logs/2026-07-14.md`

- [ ] 运行 `pnpm test && pnpm build`。
- [ ] 记录实际测试数、构建结果和“计算网 BOM/POD 视觉尚未接入”的边界。
