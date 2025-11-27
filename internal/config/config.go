package config

import (
	"encoding/json"
	"os"
	"path/filepath"
	"runtime"
)

// Config 应用配置
type Config struct {
	OllamaPath     string `json:"ollamaPath"`
	ChatboxPath    string `json:"chatboxPath"`
	ModelsPath     string `json:"modelsPath"`
	AutoStart      bool   `json:"autoStart"`
	MinimizeToTray bool   `json:"minimizeToTray"`
	ProxyURL       string `json:"proxyURL"`
	OllamaPort     int    `json:"ollamaPort"`
}

// Manager 配置管理器
type Manager struct {
	config     Config
	configPath string
}

// NewManager 创建配置管理器
func NewManager() *Manager {
	m := &Manager{
		configPath: getConfigPath(),
	}
	m.loadConfig()
	return m
}

// getConfigPath 获取配置文件路径
func getConfigPath() string {
	var configDir string
	if runtime.GOOS == "windows" {
		configDir = os.Getenv("APPDATA")
	} else if runtime.GOOS == "darwin" {
		homeDir, _ := os.UserHomeDir()
		configDir = filepath.Join(homeDir, "Library", "Application Support")
	} else {
		homeDir, _ := os.UserHomeDir()
		configDir = filepath.Join(homeDir, ".config")
	}
	return filepath.Join(configDir, "DeepSeekDesktop", "config.json")
}

// getDefaultConfig 获取默认配置
func getDefaultConfig() Config {
	homeDir, _ := os.UserHomeDir()

	var ollamaPath, chatboxPath, modelsPath string
	if runtime.GOOS == "windows" {
		localAppData := os.Getenv("LOCALAPPDATA")
		ollamaPath = filepath.Join(localAppData, "Programs", "Ollama")
		chatboxPath = filepath.Join(os.Getenv("PROGRAMFILES"), "Chatbox")
		modelsPath = filepath.Join(homeDir, ".ollama", "models")
	} else if runtime.GOOS == "darwin" {
		ollamaPath = "/usr/local/bin"
		chatboxPath = "/Applications/Chatbox.app"
		modelsPath = filepath.Join(homeDir, ".ollama", "models")
	} else {
		ollamaPath = "/usr/local/bin"
		chatboxPath = "/usr/local/bin"
		modelsPath = filepath.Join(homeDir, ".ollama", "models")
	}

	return Config{
		OllamaPath:     ollamaPath,
		ChatboxPath:    chatboxPath,
		ModelsPath:     modelsPath,
		AutoStart:      false,
		MinimizeToTray: true,
		ProxyURL:       "",
		OllamaPort:     11434,
	}
}

// loadConfig 加载配置
func (m *Manager) loadConfig() {
	m.config = getDefaultConfig()

	data, err := os.ReadFile(m.configPath)
	if err != nil {
		return
	}

	json.Unmarshal(data, &m.config)
}

// GetConfig 获取配置
func (m *Manager) GetConfig() Config {
	return m.config
}

// SaveConfig 保存配置
func (m *Manager) SaveConfig(cfg Config) error {
	m.config = cfg

	// 确保目录存在
	dir := filepath.Dir(m.configPath)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return err
	}

	data, err := json.MarshalIndent(cfg, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(m.configPath, data, 0644)
}

// SetAutoStart 设置开机自启动
func (m *Manager) SetAutoStart(enabled bool) error {
	m.config.AutoStart = enabled

	if runtime.GOOS == "windows" {
		return m.setWindowsAutoStart(enabled)
	} else if runtime.GOOS == "darwin" {
		return m.setMacAutoStart(enabled)
	}

	return m.SaveConfig(m.config)
}

// setWindowsAutoStart Windows 开机自启动
func (m *Manager) setWindowsAutoStart(enabled bool) error {
	// Windows 通过注册表设置开机自启动
	// 这里简化处理，实际需要使用 golang.org/x/sys/windows/registry
	return m.SaveConfig(m.config)
}

// setMacAutoStart Mac 开机自启动
func (m *Manager) setMacAutoStart(enabled bool) error {
	// Mac 通过 LaunchAgents 设置开机自启动
	return m.SaveConfig(m.config)
}
