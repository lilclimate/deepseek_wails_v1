import { create } from 'zustand'
import type { 
  PageRoute, 
  SystemInfo, 
  ServiceStatus, 
  ModelInfo, 
  Config,
  ResourceInfo,
  DownloadProgress,
  InstallStatus
} from '../types'
import * as api from '../services/wailsApi'

interface AppState {
  // 页面状态
  currentPage: PageRoute
  setCurrentPage: (page: PageRoute) => void

  // 系统信息
  systemInfo: SystemInfo | null
  resourceInfo: ResourceInfo | null
  
  // 服务状态
  ollamaStatus: ServiceStatus | null
  ollamaInstalled: boolean
  chatboxInstalled: boolean

  // 模型
  installedModels: ModelInfo[]
  availableModels: ModelInfo[]

  // 配置
  config: Config | null

  // 下载/安装进度
  downloadProgress: DownloadProgress | null
  installStatus: InstallStatus | null

  // 加载状态
  loading: boolean
  error: string | null

  // Actions
  checkInstallation: () => Promise<void>
  loadSystemInfo: () => Promise<void>
  loadResourceInfo: () => Promise<void>
  loadOllamaStatus: () => Promise<void>
  loadModels: () => Promise<void>
  loadConfig: () => Promise<void>
  
  startOllama: () => Promise<void>
  stopOllama: () => Promise<void>
  restartOllama: () => Promise<void>
  
  downloadModel: (name: string) => Promise<void>
  deleteModel: (name: string) => Promise<void>
  
  saveConfig: (config: Config) => Promise<void>
  
  openChatbox: () => Promise<void>
  installChatbox: () => Promise<void>
  refreshChatboxStatus: () => Promise<void>

  setDownloadProgress: (progress: DownloadProgress | null) => void
  setInstallStatus: (status: InstallStatus | null) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  // 初始状态
  currentPage: 'install',
  systemInfo: null,
  resourceInfo: null,
  ollamaStatus: null,
  ollamaInstalled: false,
  chatboxInstalled: false,
  installedModels: [],
  availableModels: [],
  config: null,
  downloadProgress: null,
  installStatus: null,
  loading: false,
  error: null,

  setCurrentPage: (page) => set({ currentPage: page }),

  checkInstallation: async () => {
    try {
      const ollamaInstalled = await api.checkOllamaInstalled()
      const chatboxInstalled = await api.checkChatboxInstalled()
      
      set({ ollamaInstalled, chatboxInstalled })

      // 如果已安装，跳转到主界面
      if (ollamaInstalled) {
        set({ currentPage: 'dashboard' })
        // 加载其他数据
        get().loadOllamaStatus()
        get().loadModels()
        get().loadConfig()
      }
    } catch (error) {
      console.error('检查安装状态失败:', error)
    }
  },

  loadSystemInfo: async () => {
    try {
      const systemInfo = await api.checkSystem()
      set({ systemInfo })
    } catch (error) {
      console.error('加载系统信息失败:', error)
    }
  },

  loadResourceInfo: async () => {
    try {
      const resourceInfo = await api.getResourceUsage()
      set({ resourceInfo })
    } catch (error) {
      console.error('加载资源信息失败:', error)
    }
  },

  loadOllamaStatus: async () => {
    try {
      const ollamaStatus = await api.getOllamaStatus()
      set({ ollamaStatus })
    } catch (error) {
      console.error('加载Ollama状态失败:', error)
    }
  },

  loadModels: async () => {
    try {
      const installedModels = await api.listModels()
      const availableModels = await api.getAvailableModels()
      
      // 标记已安装的模型
      const installedNames = new Set(installedModels.map(m => m.name))
      const updatedAvailable = availableModels.map(m => ({
        ...m,
        installed: installedNames.has(m.name)
      }))
      
      set({ installedModels, availableModels: updatedAvailable })
    } catch (error) {
      console.error('加载模型列表失败:', error)
    }
  },

  loadConfig: async () => {
    try {
      const config = await api.getConfig()
      set({ config })
    } catch (error) {
      console.error('加载配置失败:', error)
    }
  },

  startOllama: async () => {
    try {
      set({ loading: true })
      await api.startOllama()
      await get().loadOllamaStatus()
    } catch (error) {
      set({ error: '启动Ollama失败' })
    } finally {
      set({ loading: false })
    }
  },

  stopOllama: async () => {
    try {
      set({ loading: true })
      await api.stopOllama()
      await get().loadOllamaStatus()
    } catch (error) {
      set({ error: '停止Ollama失败' })
    } finally {
      set({ loading: false })
    }
  },

  restartOllama: async () => {
    try {
      set({ loading: true })
      await api.restartOllama()
      await get().loadOllamaStatus()
    } catch (error) {
      set({ error: '重启Ollama失败' })
    } finally {
      set({ loading: false })
    }
  },

  downloadModel: async (name) => {
    try {
      set({ loading: true })
      await api.downloadModel(name)
      await get().loadModels()
    } catch (error) {
      set({ error: '下载模型失败' })
    } finally {
      set({ loading: false })
    }
  },

  deleteModel: async (name) => {
    try {
      set({ loading: true })
      await api.deleteModel(name)
      await get().loadModels()
    } catch (error) {
      set({ error: '删除模型失败' })
    } finally {
      set({ loading: false })
    }
  },

  saveConfig: async (config) => {
    try {
      await api.saveConfig(config)
      set({ config })
    } catch (error) {
      set({ error: '保存配置失败' })
    }
  },

  openChatbox: async () => {
    const { chatboxInstalled } = get()
    if (!chatboxInstalled) {
      return
    }
    try {
      await api.openChatbox()
    } catch (error) {
      set({ error: '打开Chatbox失败，请检查是否已正确安装' })
    }
  },

  installChatbox: async () => {
    console.log('[appStore] installChatbox: 开始安装流程')
    set({ loading: true, error: null })
    try {
      // Step 1: 下载
      console.log('[appStore] installChatbox: Step 1 - 开始下载 Chatbox')
      set({ installStatus: { step: 'download_chatbox', status: 'running', message: '正在下载 Chatbox...' } })
      await api.downloadChatbox()
      console.log('[appStore] installChatbox: Step 1 - 下载完成')
      
      // Step 2: 安装
      console.log('[appStore] installChatbox: Step 2 - 开始安装 Chatbox')
      set({ installStatus: { step: 'install_chatbox', status: 'running', message: '正在安装 Chatbox...' } })
      await api.installChatbox()
      console.log('[appStore] installChatbox: Step 2 - 安装完成')
      
      // Step 3: 配置
      console.log('[appStore] installChatbox: Step 3 - 开始配置 Chatbox')
      set({ installStatus: { step: 'configure_chatbox', status: 'running', message: '正在配置 Chatbox...' } })
      await api.configureChatbox()
      console.log('[appStore] installChatbox: Step 3 - 配置完成')
      
      set({ installStatus: { step: 'install_chatbox', status: 'done', message: 'Chatbox 安装完成' } })
      console.log('[appStore] installChatbox: 全部完成，刷新状态')
      
      // 刷新安装状态
      await get().refreshChatboxStatus()
      console.log('[appStore] installChatbox: 状态刷新完成')
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error)
      console.error('[appStore] installChatbox: 安装失败:', errorMsg, error)
      set({ 
        error: `安装Chatbox失败: ${errorMsg}`, 
        installStatus: { step: 'install_chatbox', status: 'error', message: `安装失败: ${errorMsg}` } 
      })
    } finally {
      set({ loading: false })
      console.log('[appStore] installChatbox: 流程结束')
    }
  },

  refreshChatboxStatus: async () => {
    try {
      const chatboxInstalled = await api.checkChatboxInstalled()
      set({ chatboxInstalled })
    } catch (error) {
      console.error('检查Chatbox状态失败:', error)
    }
  },

  setDownloadProgress: (progress) => set({ downloadProgress: progress }),
  setInstallStatus: (status) => set({ installStatus: status }),
}))
