# 计算网链路与粒子背景 Implementation Plan

**Goal:** 恢复计算网 POD 内服务器到 Leaf 的代表链路，并将离线粒子背景提升为页面基础视觉层。

**Architecture:** `CompactVirtualTopology` 根据已存在的 POD/Leaf 坐标，为每个代表服务器的 8 条 NIC 中展示的 NIC 1、2、8 绘制到本 POD 对应 P1/P2 Leaf 的曲线；`ParticleBackground` 使用内联 SVG 和 CSS 动画，固定在内容之后，减少动态效果时显示静态粒子。

**Files:**
- Modify: `src/components/ComputeTopology.tsx`, `src/components/ComputeTopology.test.tsx`
- Create: `src/components/ParticleBackground.tsx`, `src/components/ParticleBackground.test.tsx`
- Modify: `src/App.tsx`, `src/styles.css`, `src/App.test.tsx`, `development-logs/2026-07-14.md`

## Steps

- [x] 先写失败测试：默认 128 台必须有带 `data-pod="1"` 至 `"4"` 的服务器→Leaf 曲线，且每个 POD 至少 18 条代表曲线。
- [x] 先写失败测试：页面包含名称为“科技粒子背景”的背景 SVG，且背景位于 `.app-shell` 之前。
- [x] 只在 `CompactVirtualTopology` 添加同 POD 服务器 NIC 1、2、8 分别连接三个代表 Leaf 对的 P1/P2 曲线；不添加跨 POD 链路。
- [x] 创建内联 `ParticleBackground`，以 SVG 点阵和 CSS 动画实现；`prefers-reduced-motion` 禁用动画。
- [x] 接入 App，补充样式，运行组件、页面、全量测试和单文件构建。
