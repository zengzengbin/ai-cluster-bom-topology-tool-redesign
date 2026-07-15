# 大规模拓扑纠偏 Implementation Plan

**Goal:** 修复 224 台 B300 的物理双平面计算网画布，并让存储网按真实 Spine/Leaf 数展示首、次、省略和最后一台设备。

**Architecture:** 计算网将物理双平面迁移为 1280×720 的原工具双平面布局；存储网从 `StorageTopologyModel.summary` 和现有 Spine/Leaf 数值生成代表设备标签，不修改任何端口、Leaf、Spine 计算公式。

## Steps

- [x] 先写 224 台 B300 的失败组件测试：物理画布为 1280×720，含 P1/P2 物理平面与 POD 1、2、3、7 的紧凑表达。
- [x] 先写 224 GPU + 48 全闪失败组件测试：含 Spine 1、Spine 2、Spine 8 与 Leaf 1、Leaf 2、Leaf 10。
- [x] 以原工具 `PhysicalDualPlaneTopology` 的双平面结构替换当前 129–224 台旧宽画布分支。
- [x] 以原工具的代表设备压缩规则渲染存储 Spine/Leaf 设备和对应曲线；最后标签必须取真实计算数量。
- [x] 运行全量测试、单文件构建并记录日志。
