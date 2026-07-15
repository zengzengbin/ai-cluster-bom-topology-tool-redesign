# 原工具存储网布局迁移 Implementation Plan

**Goal:** 将存储网从简化节点图迁移为原工具的核心、接入、服务器接口三段式高保真拓扑。

**Architecture:** `buildStorageTopology` 继续是唯一数据来源，并透传当前网卡模式；`StorageTopology` 只根据拓扑节点、链路、摘要和模式布局原工具风格 SVG。2×200G 以两个端口化服务器接口分别连至不同 Leaf；其他已启用模式以 400G 接口显示。

**Files:** `src/domain/storageTopology.ts`、`src/domain/storageTopology.test.ts`、`src/components/StorageTopology.tsx`、新增 `src/components/StorageTopology.test.tsx`、`src/styles.css`、`development-logs/2026-07-14.md`。

## Steps

- [ ] 写失败测试，锁定模型模式字段、2×200G 双接口分布和默认核心/接入/服务器布局文字。
- [ ] 运行测试确认当前简化 SVG 不具备端口化设备、GPU/全闪服务器分区及 1100×660 画布。
- [ ] 透传模式，迁移三段式 SVG、端口化交换机、代表服务器接口与同分区贝塞尔链路。
- [ ] 补最小样式，运行组件、全量测试与单文件构建。
- [ ] 记录日志并等待用户视觉验收。
