# 智算配置工具

面向 **B300 智算集群**的网络配置辅助工具。根据服务器规模、计算网产品和存储网卡模式，自动生成计算网、存储网、带内管理网、带外管理网的设备 BOM 与拓扑，并汇总形成统一拓扑。

[![Deploy GitHub Pages](https://github.com/zengzengbin/ai-cluster-bom-topology-tool-redesign/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/zengzengbin/ai-cluster-bom-topology-tool-redesign/actions/workflows/deploy-pages.yml)

## 在线访问

[打开 GitHub Pages](https://zengzengbin.github.io/ai-cluster-bom-topology-tool-redesign/)

> 页面设置了前端访问门禁，仅用于减少非目标用户的直接访问，不等同于服务端身份认证。

## 主要功能

- 支持 **TH5T（64×400G）** 与 **TH5（128×400G）** 两类计算网产品。
- 支持输入 B300 GPU 服务器、全闪存储服务器、混闪存储服务器和管理服务器数量。
- 支持 `1×400G`、`2×400G`、`2×200G` 和不配置存储网等网卡模式。
- 自动生成计算网 BOM 与 Leaf-Spine 拓扑。
- 自动生成存储网 BOM、端口测算与拓扑。
- 自动生成带内管理网、带外管理网 BOM 与拓扑。
- 汇总展示四张网络及服务器对象之间的统一拓扑关系。
- 构建结果为单一 HTML 文件，可离线打开或部署到静态站点。

## 支持范围

| 计算网产品 | 端口规格 | B300 服务器范围 | 其他服务器范围 |
| --- | --- | ---: | ---: |
| TH5T | 64×400G | 1–224 台 | 0–64 台 |
| TH5 | 128×400G | 1–960 台 | 0–128 台 |

当前工具仅面向 B300 智算组网场景，最大支持 960 台 B300 GPU 服务器。计算结果用于方案辅助，正式输出前仍需结合项目参数、设备规格和实际交付条件复核。

## 技术栈

- React 19
- TypeScript 5
- Vite 7
- Vitest
- vite-plugin-singlefile
- GitHub Actions / GitHub Pages

## 本地运行

### 环境要求

- Node.js 22
- pnpm 10

### 安装依赖

```bash
pnpm install --frozen-lockfile
```

### 启动开发环境

```bash
pnpm dev
```

默认监听：

```text
http://127.0.0.1:5173
```

### 运行测试

```bash
pnpm test
```

### 构建离线版本

```bash
pnpm build
```

构建过程依次执行 TypeScript 检查、Vite 构建和单文件校验。成功后，`dist/` 目录应只包含一个已内联脚本与样式的 HTML 文件，不依赖外部静态资源。

## 项目结构

```text
.
├─ src/
│  ├─ components/        # 输入面板、BOM 表格及各类拓扑组件
│  ├─ domain/            # 计算网、存储网和管理网计算逻辑
│  ├─ App.tsx            # 工作台入口与页面编排
│  └─ PasswordGate.tsx   # 静态页面前端访问门禁
├─ scripts/
│  └─ assert-single-file.mjs
├─ .github/workflows/
│  └─ deploy-pages.yml
└─ vite.config.ts
```

## 部署

推送到 `main` 分支后，GitHub Actions 会自动执行：

1. 安装 pnpm 10 和 Node.js 22。
2. 使用锁文件安装依赖。
3. 执行构建及单文件校验。
4. 将 `dist/` 发布到 GitHub Pages。

## 安全说明

本项目部署在静态托管环境中，前端访问门禁不能替代真正的服务器端鉴权。客户端代码、哈希值和构建产物均可能被具备技术能力的访问者分析，不应在仓库或前端代码中保存客户资料、账号凭据、密钥及其他敏感数据。

## 免责声明

本工具仅供参考，生成结果可能存在误差。正式对外输出前请自行复核确认；因直接采信本工具结果造成的相关损失，由使用方自行承担。
