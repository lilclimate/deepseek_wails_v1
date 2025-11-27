# DeepSeek Desktop

一键部署本地 AI 助手 - 为 Windows/Mac 用户提供一键式本地部署 DeepSeek 大语言模型的解决方案。

## 功能特点

- **一键安装**: 无需技术背景，自动完成所有配置
- **隐私保护**: 数据完全本地化，无需联网使用
- **开箱即用**: 安装即可开始 AI 对话

## 技术栈

- **桌面框架**: Wails v2 (Go + Web 前端)
- **前端**: React + TypeScript + TailwindCSS
- **模型运行时**: Ollama
- **模型**: DeepSeek (deepseek-r1:1.5b/7b/8b)
- **对话客户端**: Chatbox

## 系统要求

| 项目 | 最低要求 | 推荐配置 |
|------|----------|----------|
| 操作系统 | Windows 10 64位 / macOS 10.15+ | Windows 11 / macOS 12+ |
| 内存 | 8GB | 16GB+ |
| 磁盘空间 | 10GB | 20GB+ |
| GPU | 无 (CPU 运行) | NVIDIA 6GB+ 显存 |

## 开发环境设置

### 前置要求

1. Go 1.21+
2. Node.js 18+
3. Wails CLI

### 安装 Wails CLI

```bash
go install github.com/wailsapp/wails/v2/cmd/wails@latest
```

### 安装依赖

```bash
# 安装 Go 依赖
go mod tidy

# 安装前端依赖
cd frontend
yarn install
```

### 开发模式运行

```bash
wails dev
```

### 构建

```bash
# Windows
wails build -platform windows/amd64

# macOS
wails build -platform darwin/universal
```

## 项目结构

```
deepseek-desktop/
├── main.go                     # Wails 主入口
├── app.go                      # Go 后端逻辑
├── wails.json                  # Wails 配置
├── go.mod
├── internal/                   # Go 内部包
│   ├── config/                 # 配置管理
│   ├── installer/              # 安装逻辑
│   ├── ollama/                 # Ollama 客户端
│   └── system/                 # 系统检测
├── frontend/                   # React 前端
│   ├── src/
│   │   ├── components/         # UI 组件
│   │   ├── store/              # 状态管理
│   │   ├── services/           # API 服务
│   │   └── types/              # TypeScript 类型
│   └── ...
└── README.md
```

## 功能模块

### 安装向导
- 环境检测 (OS、内存、磁盘、GPU)
- 组件安装 (Ollama、模型、Chatbox)
- 自动配置

### 主控制台
- 服务状态监控
- 资源使用监控
- 快捷操作

### 模型管理
- 查看已安装模型
- 下载新模型
- 删除模型

### 设置
- 基础设置
- 路径设置
- 网络设置
- 卸载功能

## 许可证

MIT License
