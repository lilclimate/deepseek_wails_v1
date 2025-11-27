// Wails API 封装
// 在开发模式下使用模拟数据，生产环境使用 Wails 绑定

import type {
  SystemInfo,
  ResourceInfo,
  ServiceStatus,
  ModelInfo,
  Config,
  UninstallInfo,
} from '../types'

// 检查是否在 Wails 环境中
const isWails = typeof window !== 'undefined' && 'go' in window

// 模拟数据（开发模式）
const mockSystemInfo: SystemInfo = {
  os: 'windows',
  arch: 'amd64',
  memory: 17179869184,
  memoryGB: '16.0GB',
  diskFree: 107374182400,
  diskFreeGB: '100.0GB',
  hasGPU: true,
  gpuName: 'NVIDIA GeForce RTX 3060',
  gpuMemory: 12884901888,
  gpuMemoryGB: '12.0GB',
  meetsMinReq: true,
  recommended: 'deepseek-r1:8b',
}

const mockServiceStatus: ServiceStatus = {
  running: true,
  pid: 12345,
  url: 'http://localhost:11434',
  error: '',
}

const mockModels: ModelInfo[] = [
  {
    name: 'deepseek-r1:8b',
    size: 4700000000,
    sizeStr: '4.7GB',
    parameters: '8B',
    description: '最佳效果',
    installed: true,
  },
]

const mockAvailableModels: ModelInfo[] = [
  {
    name: 'deepseek-r1:1.5b',
    size: 1100000000,
    sizeStr: '1.1GB',
    parameters: '1.5B',
    description: '轻量级，快速响应',
    installed: false,
  },
  {
    name: 'deepseek-r1:7b',
    size: 4100000000,
    sizeStr: '4.1GB',
    parameters: '7B',
    description: '平衡性能与效果',
    installed: false,
  },
  {
    name: 'deepseek-r1:8b',
    size: 4700000000,
    sizeStr: '4.7GB',
    parameters: '8B',
    description: '最佳效果',
    installed: true,
  },
  {
    name: 'deepseek-coder:6.7b',
    size: 3800000000,
    sizeStr: '3.8GB',
    parameters: '6.7B',
    description: '代码专用',
    installed: false,
  },
]

const mockConfig: Config = {
  ollamaPath: 'C:\\Users\\User\\AppData\\Local\\Programs\\Ollama',
  chatboxPath: 'C:\\Program Files\\Chatbox',
  modelsPath: 'C:\\Users\\User\\.ollama\\models',
  autoStart: false,
  minimizeToTray: true,
  proxyURL: '',
  ollamaPort: 11434,
}

// API 函数
declare global {
  interface Window {
    go?: {
      main: {
        App: {
          CheckSystem: () => Promise<SystemInfo>
          CheckOllamaInstalled: () => Promise<boolean>
          CheckChatboxInstalled: () => Promise<boolean>
          GetResourceUsage: () => Promise<ResourceInfo>
          DownloadOllama: () => Promise<void>
          InstallOllama: () => Promise<void>
          DownloadModel: (name: string) => Promise<void>
          DownloadChatbox: () => Promise<void>
          InstallChatbox: () => Promise<void>
          ConfigureChatbox: () => Promise<void>
          StartOllama: () => Promise<void>
          StopOllama: () => Promise<void>
          RestartOllama: () => Promise<void>
          GetOllamaStatus: () => Promise<ServiceStatus>
          ListModels: () => Promise<ModelInfo[]>
          DeleteModel: (name: string) => Promise<void>
          GetAvailableModels: () => Promise<ModelInfo[]>
          OpenChatbox: () => Promise<void>
          GetConfig: () => Promise<Config>
          SaveConfig: (config: Config) => Promise<void>
          SetAutoStart: (enabled: boolean) => Promise<void>
          GetUninstallInfo: () => Promise<UninstallInfo>
          Uninstall: (mode: string, components: string[]) => Promise<void>
        }
      }
    }
  }
}

export async function checkSystem(): Promise<SystemInfo> {
  if (isWails && window.go) {
    return window.go.main.App.CheckSystem()
  }
  return mockSystemInfo
}

export async function checkOllamaInstalled(): Promise<boolean> {
  if (isWails && window.go) {
    return window.go.main.App.CheckOllamaInstalled()
  }
  return false // 开发模式默认未安装
}

export async function checkChatboxInstalled(): Promise<boolean> {
  if (isWails && window.go) {
    return window.go.main.App.CheckChatboxInstalled()
  }
  return false
}

export async function getResourceUsage(): Promise<ResourceInfo> {
  if (isWails && window.go) {
    return window.go.main.App.GetResourceUsage()
  }
  return {
    cpuPercent: 15,
    memoryUsed: 8589934592,
    memoryTotal: 17179869184,
    memoryPercent: 50,
    gpuPercent: 30,
    gpuMemoryUsed: 2147483648,
  }
}

export async function downloadOllama(): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.DownloadOllama()
  }
  // 模拟下载
  await new Promise(resolve => setTimeout(resolve, 2000))
}

export async function installOllama(): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.InstallOllama()
  }
  await new Promise(resolve => setTimeout(resolve, 1000))
}

export async function downloadModel(name: string): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.DownloadModel(name)
  }
  await new Promise(resolve => setTimeout(resolve, 3000))
}

export async function downloadChatbox(): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.DownloadChatbox()
  }
  await new Promise(resolve => setTimeout(resolve, 2000))
}

export async function installChatbox(): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.InstallChatbox()
  }
  await new Promise(resolve => setTimeout(resolve, 1000))
}

export async function configureChatbox(): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.ConfigureChatbox()
  }
}

export async function startOllama(): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.StartOllama()
  }
}

export async function stopOllama(): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.StopOllama()
  }
}

export async function restartOllama(): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.RestartOllama()
  }
}

export async function getOllamaStatus(): Promise<ServiceStatus> {
  if (isWails && window.go) {
    return window.go.main.App.GetOllamaStatus()
  }
  return mockServiceStatus
}

export async function listModels(): Promise<ModelInfo[]> {
  if (isWails && window.go) {
    return window.go.main.App.ListModels()
  }
  return mockModels
}

export async function deleteModel(name: string): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.DeleteModel(name)
  }
}

export async function getAvailableModels(): Promise<ModelInfo[]> {
  if (isWails && window.go) {
    return window.go.main.App.GetAvailableModels()
  }
  return mockAvailableModels
}

export async function openChatbox(): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.OpenChatbox()
  }
}

export async function getConfig(): Promise<Config> {
  if (isWails && window.go) {
    return window.go.main.App.GetConfig()
  }
  return mockConfig
}

export async function saveConfig(config: Config): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.SaveConfig(config)
  }
}

export async function setAutoStart(enabled: boolean): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.SetAutoStart(enabled)
  }
}

export async function getUninstallInfo(): Promise<UninstallInfo> {
  if (isWails && window.go) {
    return window.go.main.App.GetUninstallInfo()
  }
  return {
    appSize: 52428800,
    ollamaSize: 209715200,
    modelsSize: 5033164800,
    chatboxSize: 157286400,
    totalSize: 5452595200,
    components: ['app', 'ollama', 'models', 'chatbox'],
  }
}

export async function uninstall(mode: string, components: string[]): Promise<void> {
  if (isWails && window.go) {
    return window.go.main.App.Uninstall(mode, components)
  }
}
