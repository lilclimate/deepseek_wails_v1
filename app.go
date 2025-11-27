package main

import (
	"context"
	"deepseek-desktop/internal/config"
	"deepseek-desktop/internal/installer"
	"deepseek-desktop/internal/ollama"
	"deepseek-desktop/internal/system"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// App struct
type App struct {
	ctx           context.Context
	configManager *config.Manager
	ollamaClient  *ollama.Client
	ollamaService *ollama.Service
	systemChecker *system.Checker
	installer     *installer.Installer
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
	a.configManager = config.NewManager()
	a.ollamaClient = ollama.NewClient(a.configManager.GetConfig().OllamaPort)
	a.ollamaService = ollama.NewService()
	a.systemChecker = system.NewChecker()
	a.installer = installer.NewInstaller(ctx, a.configManager)
}

// shutdown is called when the app is closing
func (a *App) shutdown(ctx context.Context) {
	// Cleanup if needed
}

// ==================== 系统检测 ====================

// SystemInfo 系统信息
type SystemInfo struct {
	OS          string `json:"os"`
	Arch        string `json:"arch"`
	Memory      int64  `json:"memory"`
	MemoryGB    string `json:"memoryGB"`
	DiskFree    int64  `json:"diskFree"`
	DiskFreeGB  string `json:"diskFreeGB"`
	HasGPU      bool   `json:"hasGPU"`
	GPUName     string `json:"gpuName"`
	GPUMemory   int64  `json:"gpuMemory"`
	GPUMemoryGB string `json:"gpuMemoryGB"`
	MeetsMinReq bool   `json:"meetsMinReq"`
	Recommended string `json:"recommended"`
}

// CheckSystem 检测系统环境
func (a *App) CheckSystem() SystemInfo {
	info := a.systemChecker.GetSystemInfo()
	return SystemInfo{
		OS:          info.OS,
		Arch:        info.Arch,
		Memory:      info.Memory,
		MemoryGB:    info.MemoryGB,
		DiskFree:    info.DiskFree,
		DiskFreeGB:  info.DiskFreeGB,
		HasGPU:      info.HasGPU,
		GPUName:     info.GPUName,
		GPUMemory:   info.GPUMemory,
		GPUMemoryGB: info.GPUMemoryGB,
		MeetsMinReq: info.MeetsMinReq,
		Recommended: info.Recommended,
	}
}

// CheckOllamaInstalled 检测 Ollama 是否已安装
func (a *App) CheckOllamaInstalled() bool {
	return a.systemChecker.CheckOllamaInstalled()
}

// CheckChatboxInstalled 检测 Chatbox 是否已安装
func (a *App) CheckChatboxInstalled() bool {
	return a.systemChecker.CheckChatboxInstalled()
}

// ResourceInfo 资源使用信息
type ResourceInfo struct {
	CPUPercent    float64 `json:"cpuPercent"`
	MemoryUsed    int64   `json:"memoryUsed"`
	MemoryTotal   int64   `json:"memoryTotal"`
	MemoryPercent float64 `json:"memoryPercent"`
	GPUPercent    float64 `json:"gpuPercent"`
	GPUMemoryUsed int64   `json:"gpuMemoryUsed"`
}

// GetResourceUsage 获取系统资源使用情况
func (a *App) GetResourceUsage() ResourceInfo {
	info := a.systemChecker.GetResourceUsage()
	return ResourceInfo{
		CPUPercent:    info.CPUPercent,
		MemoryUsed:    info.MemoryUsed,
		MemoryTotal:   info.MemoryTotal,
		MemoryPercent: info.MemoryPercent,
		GPUPercent:    info.GPUPercent,
		GPUMemoryUsed: info.GPUMemoryUsed,
	}
}

// ==================== 安装相关 ====================

// DownloadOllama 下载 Ollama
func (a *App) DownloadOllama() error {
	return a.installer.DownloadOllama(func(progress installer.DownloadProgress) {
		runtime.EventsEmit(a.ctx, "download:progress", progress)
	})
}

// InstallOllama 安装 Ollama
func (a *App) InstallOllama() error {
	return a.installer.InstallOllama(func(status installer.InstallStatus) {
		runtime.EventsEmit(a.ctx, "install:status", status)
	})
}

// DownloadModel 下载指定模型
func (a *App) DownloadModel(modelName string) error {
	return a.installer.DownloadModel(modelName, func(progress installer.DownloadProgress) {
		runtime.EventsEmit(a.ctx, "download:progress", progress)
	})
}

// DownloadChatbox 下载 Chatbox
func (a *App) DownloadChatbox() error {
	return a.installer.DownloadChatbox(func(progress installer.DownloadProgress) {
		runtime.EventsEmit(a.ctx, "download:progress", progress)
	})
}

// InstallChatbox 安装 Chatbox
func (a *App) InstallChatbox() error {
	return a.installer.InstallChatbox(func(status installer.InstallStatus) {
		runtime.EventsEmit(a.ctx, "install:status", status)
	})
}

// ConfigureChatbox 配置 Chatbox 连接本地 Ollama
func (a *App) ConfigureChatbox() error {
	return a.installer.ConfigureChatbox()
}

// ==================== 卸载相关 ====================

// UninstallInfo 卸载信息
type UninstallInfo struct {
	AppSize     int64    `json:"appSize"`
	OllamaSize  int64    `json:"ollamaSize"`
	ModelsSize  int64    `json:"modelsSize"`
	ChatboxSize int64    `json:"chatboxSize"`
	TotalSize   int64    `json:"totalSize"`
	Components  []string `json:"components"`
}

// GetUninstallInfo 获取卸载信息
func (a *App) GetUninstallInfo() UninstallInfo {
	info := a.installer.GetUninstallInfo()
	return UninstallInfo{
		AppSize:     info.AppSize,
		OllamaSize:  info.OllamaSize,
		ModelsSize:  info.ModelsSize,
		ChatboxSize: info.ChatboxSize,
		TotalSize:   info.TotalSize,
		Components:  info.Components,
	}
}

// Uninstall 执行卸载
func (a *App) Uninstall(mode string, components []string) error {
	return a.installer.Uninstall(mode, components, func(status installer.InstallStatus) {
		runtime.EventsEmit(a.ctx, "uninstall:status", status)
	})
}

// ==================== 服务管理 ====================

// ServiceStatus 服务状态
type ServiceStatus struct {
	Running bool   `json:"running"`
	PID     int    `json:"pid"`
	URL     string `json:"url"`
	Error   string `json:"error"`
}

// StartOllama 启动 Ollama 服务
func (a *App) StartOllama() error {
	err := a.ollamaService.Start()
	if err == nil {
		runtime.EventsEmit(a.ctx, "service:status", map[string]string{
			"service": "ollama",
			"status":  "running",
		})
	}
	return err
}

// StopOllama 停止 Ollama 服务
func (a *App) StopOllama() error {
	err := a.ollamaService.Stop()
	if err == nil {
		runtime.EventsEmit(a.ctx, "service:status", map[string]string{
			"service": "ollama",
			"status":  "stopped",
		})
	}
	return err
}

// RestartOllama 重启 Ollama 服务
func (a *App) RestartOllama() error {
	err := a.ollamaService.Restart()
	if err == nil {
		runtime.EventsEmit(a.ctx, "service:status", map[string]string{
			"service": "ollama",
			"status":  "running",
		})
	}
	return err
}

// GetOllamaStatus 获取 Ollama 服务状态
func (a *App) GetOllamaStatus() ServiceStatus {
	status := a.ollamaService.GetStatus()
	return ServiceStatus{
		Running: status.Running,
		PID:     status.PID,
		URL:     status.URL,
		Error:   status.Error,
	}
}

// ==================== 模型管理 ====================

// ModelInfo 模型信息
type ModelInfo struct {
	Name        string `json:"name"`
	Size        int64  `json:"size"`
	SizeStr     string `json:"sizeStr"`
	Parameters  string `json:"parameters"`
	Description string `json:"description"`
	Installed   bool   `json:"installed"`
}

// ListModels 列出已安装的模型
func (a *App) ListModels() []ModelInfo {
	models, _ := a.ollamaClient.ListModels()
	result := make([]ModelInfo, len(models))
	for i, m := range models {
		result[i] = ModelInfo{
			Name:        m.Name,
			Size:        m.Size,
			SizeStr:     m.SizeStr,
			Parameters:  m.Parameters,
			Description: m.Description,
			Installed:   true,
		}
	}
	return result
}

// DeleteModel 删除指定模型
func (a *App) DeleteModel(modelName string) error {
	return a.ollamaClient.DeleteModel(modelName)
}

// GetAvailableModels 获取可下载的模型列表
func (a *App) GetAvailableModels() []ModelInfo {
	return []ModelInfo{
		{
			Name:        "deepseek-r1:1.5b",
			Size:        1100000000,
			SizeStr:     "1.1GB",
			Parameters:  "1.5B",
			Description: "轻量级，快速响应",
			Installed:   false,
		},
		{
			Name:        "deepseek-r1:7b",
			Size:        4100000000,
			SizeStr:     "4.1GB",
			Parameters:  "7B",
			Description: "平衡性能与效果",
			Installed:   false,
		},
		{
			Name:        "deepseek-r1:8b",
			Size:        4700000000,
			SizeStr:     "4.7GB",
			Parameters:  "8B",
			Description: "最佳效果",
			Installed:   false,
		},
		{
			Name:        "deepseek-coder:6.7b",
			Size:        3800000000,
			SizeStr:     "3.8GB",
			Parameters:  "6.7B",
			Description: "代码专用",
			Installed:   false,
		},
	}
}

// ==================== 启动器 ====================

// OpenChatbox 打开 Chatbox
func (a *App) OpenChatbox() error {
	return a.installer.OpenChatbox()
}

// OpenOllamaTerminal 打开 Ollama 终端
func (a *App) OpenOllamaTerminal() error {
	return a.installer.OpenOllamaTerminal()
}

// ==================== 配置管理 ====================

// Config 配置
type Config struct {
	OllamaPath     string `json:"ollamaPath"`
	ChatboxPath    string `json:"chatboxPath"`
	ModelsPath     string `json:"modelsPath"`
	AutoStart      bool   `json:"autoStart"`
	MinimizeToTray bool   `json:"minimizeToTray"`
	ProxyURL       string `json:"proxyURL"`
	OllamaPort     int    `json:"ollamaPort"`
}

// GetConfig 获取配置
func (a *App) GetConfig() Config {
	cfg := a.configManager.GetConfig()
	return Config{
		OllamaPath:     cfg.OllamaPath,
		ChatboxPath:    cfg.ChatboxPath,
		ModelsPath:     cfg.ModelsPath,
		AutoStart:      cfg.AutoStart,
		MinimizeToTray: cfg.MinimizeToTray,
		ProxyURL:       cfg.ProxyURL,
		OllamaPort:     cfg.OllamaPort,
	}
}

// SaveConfig 保存配置
func (a *App) SaveConfig(cfg Config) error {
	return a.configManager.SaveConfig(config.Config{
		OllamaPath:     cfg.OllamaPath,
		ChatboxPath:    cfg.ChatboxPath,
		ModelsPath:     cfg.ModelsPath,
		AutoStart:      cfg.AutoStart,
		MinimizeToTray: cfg.MinimizeToTray,
		ProxyURL:       cfg.ProxyURL,
		OllamaPort:     cfg.OllamaPort,
	})
}

// SetAutoStart 设置开机自启动
func (a *App) SetAutoStart(enabled bool) error {
	return a.configManager.SetAutoStart(enabled)
}
