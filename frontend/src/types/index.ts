// 系统信息
export interface SystemInfo {
  os: string;
  arch: string;
  memory: number;
  memoryGB: string;
  diskFree: number;
  diskFreeGB: string;
  hasGPU: boolean;
  gpuName: string;
  gpuMemory: number;
  gpuMemoryGB: string;
  meetsMinReq: boolean;
  recommended: string;
}

// 资源使用信息
export interface ResourceInfo {
  cpuPercent: number;
  memoryUsed: number;
  memoryTotal: number;
  memoryPercent: number;
  gpuPercent: number;
  gpuMemoryUsed: number;
}

// 服务状态
export interface ServiceStatus {
  running: boolean;
  pid: number;
  url: string;
  error: string;
}

// 模型信息
export interface ModelInfo {
  name: string;
  size: number;
  sizeStr: string;
  parameters: string;
  description: string;
  installed: boolean;
}

// 下载进度
export interface DownloadProgress {
  component: string;
  progress: number;
  downloaded: number;
  total: number;
  speed: string;
  eta: string;
}

// 安装状态
export interface InstallStatus {
  step: string;
  status: 'pending' | 'running' | 'done' | 'error';
  message: string;
}

// 卸载信息
export interface UninstallInfo {
  appSize: number;
  ollamaSize: number;
  modelsSize: number;
  chatboxSize: number;
  totalSize: number;
  components: string[];
}

// 配置
export interface Config {
  ollamaPath: string;
  chatboxPath: string;
  modelsPath: string;
  autoStart: boolean;
  minimizeToTray: boolean;
  proxyURL: string;
  ollamaPort: number;
}

// 安装步骤
export type InstallStep = 'welcome' | 'envCheck' | 'modelSelect' | 'installing' | 'complete';

// 页面路由
export type PageRoute = 'install' | 'dashboard' | 'models' | 'settings' | 'uninstall';
