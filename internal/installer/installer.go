package installer

import (
	"context"
	"deepseek-desktop/internal/config"
	"deepseek-desktop/internal/ollama"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"time"
)

// DownloadProgress 下载进度
type DownloadProgress struct {
	Component  string  `json:"component"`
	Progress   float64 `json:"progress"`
	Downloaded int64   `json:"downloaded"`
	Total      int64   `json:"total"`
	Speed      string  `json:"speed"`
	ETA        string  `json:"eta"`
}

// InstallStatus 安装状态
type InstallStatus struct {
	Step    string `json:"step"`
	Status  string `json:"status"`
	Message string `json:"message"`
}

// UninstallInfo 卸载信息
type UninstallInfo struct {
	AppSize     int64
	OllamaSize  int64
	ModelsSize  int64
	ChatboxSize int64
	TotalSize   int64
	Components  []string
}

// Installer 安装器
type Installer struct {
	ctx           context.Context
	configManager *config.Manager
	ollamaClient  *ollama.Client
}

// NewInstaller 创建安装器
func NewInstaller(ctx context.Context, configManager *config.Manager) *Installer {
	return &Installer{
		ctx:           ctx,
		configManager: configManager,
		ollamaClient:  ollama.NewClient(configManager.GetConfig().OllamaPort),
	}
}

// DownloadOllama 下载 Ollama
func (i *Installer) DownloadOllama(progressCallback func(DownloadProgress)) error {
	var downloadURL string
	var filename string

	if runtime.GOOS == "windows" {
		downloadURL = "https://ollama.com/download/OllamaSetup.exe"
		filename = "OllamaSetup.exe"
	} else if runtime.GOOS == "darwin" {
		downloadURL = "https://ollama.com/download/Ollama-darwin.zip"
		filename = "Ollama-darwin.zip"
	} else {
		return fmt.Errorf("unsupported operating system: %s", runtime.GOOS)
	}

	tempDir := os.TempDir()
	destPath := filepath.Join(tempDir, filename)

	return i.downloadFile(downloadURL, destPath, "ollama", progressCallback)
}

// InstallOllama 安装 Ollama
func (i *Installer) InstallOllama(statusCallback func(InstallStatus)) error {
	statusCallback(InstallStatus{
		Step:    "install_ollama",
		Status:  "running",
		Message: "正在安装 Ollama...",
	})

	tempDir := os.TempDir()

	if runtime.GOOS == "windows" {
		installerPath := filepath.Join(tempDir, "OllamaSetup.exe")
		// 静默安装
		cmd := exec.Command(installerPath, "/S")
		if err := cmd.Run(); err != nil {
			statusCallback(InstallStatus{
				Step:    "install_ollama",
				Status:  "error",
				Message: fmt.Sprintf("安装失败: %v", err),
			})
			return err
		}
	} else if runtime.GOOS == "darwin" {
		zipPath := filepath.Join(tempDir, "Ollama-darwin.zip")
		// 解压到 Applications
		cmd := exec.Command("unzip", "-o", zipPath, "-d", "/Applications")
		if err := cmd.Run(); err != nil {
			statusCallback(InstallStatus{
				Step:    "install_ollama",
				Status:  "error",
				Message: fmt.Sprintf("安装失败: %v", err),
			})
			return err
		}
	}

	statusCallback(InstallStatus{
		Step:    "install_ollama",
		Status:  "done",
		Message: "Ollama 安装完成",
	})

	return nil
}

// DownloadModel 下载模型
func (i *Installer) DownloadModel(modelName string, progressCallback func(DownloadProgress)) error {
	// 确保 Ollama 服务运行中
	service := ollama.NewService()
	if err := service.Start(); err != nil {
		return fmt.Errorf("failed to start ollama service: %w", err)
	}

	// 等待服务就绪
	time.Sleep(2 * time.Second)

	// 使用 Ollama API 拉取模型
	return i.ollamaClient.PullModel(modelName, func(status string, completed, total int64) {
		var progress float64
		if total > 0 {
			progress = float64(completed) / float64(total) * 100
		}
		progressCallback(DownloadProgress{
			Component:  "model",
			Progress:   progress,
			Downloaded: completed,
			Total:      total,
			Speed:      "",
			ETA:        "",
		})
	})
}

// DownloadChatbox 下载 Chatbox
func (i *Installer) DownloadChatbox(progressCallback func(DownloadProgress)) error {
	log.Println("[Installer] DownloadChatbox: 开始下载 Chatbox")

	// macOS: 优先使用 Homebrew 安装
	if runtime.GOOS == "darwin" {
		log.Println("[Installer] DownloadChatbox: macOS 检测到，尝试使用 Homebrew")

		// 检查是否安装了 brew
		if _, err := exec.LookPath("brew"); err == nil {
			log.Println("[Installer] DownloadChatbox: 找到 Homebrew，使用 brew install --cask chatbox")

			progressCallback(DownloadProgress{
				Component: "chatbox",
				Progress:  10,
				Speed:     "使用 Homebrew 安装中...",
			})

			cmd := exec.Command("brew", "install", "--cask", "chatbox")
			output, err := cmd.CombinedOutput()
			log.Printf("[Installer] DownloadChatbox: brew 输出: %s", string(output))

			if err != nil {
				log.Printf("[Installer] DownloadChatbox: Homebrew 安装失败: %v", err)
				// 如果 brew 失败，继续尝试手动下载
			} else {
				log.Println("[Installer] DownloadChatbox: Homebrew 安装成功")
				progressCallback(DownloadProgress{
					Component: "chatbox",
					Progress:  100,
					Speed:     "安装完成",
				})
				return nil
			}
		} else {
			log.Println("[Installer] DownloadChatbox: 未找到 Homebrew")
		}
	}

	// 手动下载方式
	var downloadURL string
	var filename string

	// 使用 GitHub releases (Community Edition)
	version := "0.10.4"
	if runtime.GOOS == "windows" {
		downloadURL = fmt.Sprintf("https://github.com/chatboxai/chatbox/releases/download/v%s/Chatbox-%s-Setup.exe", version, version)
		filename = "ChatboxSetup.exe"
	} else if runtime.GOOS == "darwin" {
		// 检测是否是 ARM 架构
		if runtime.GOARCH == "arm64" {
			downloadURL = fmt.Sprintf("https://github.com/chatboxai/chatbox/releases/download/v%s/Chatbox-%s-mac-arm64.dmg", version, version)
		} else {
			downloadURL = fmt.Sprintf("https://github.com/chatboxai/chatbox/releases/download/v%s/Chatbox-%s-mac-x64.dmg", version, version)
		}
		filename = "Chatbox.dmg"
	} else {
		log.Printf("[Installer] DownloadChatbox: 不支持的操作系统: %s", runtime.GOOS)
		return fmt.Errorf("unsupported operating system: %s", runtime.GOOS)
	}

	log.Printf("[Installer] DownloadChatbox: 下载URL=%s, 文件名=%s", downloadURL, filename)

	tempDir := os.TempDir()
	destPath := filepath.Join(tempDir, filename)
	log.Printf("[Installer] DownloadChatbox: 目标路径=%s", destPath)

	err := i.downloadFile(downloadURL, destPath, "chatbox", progressCallback)
	if err != nil {
		log.Printf("[Installer] DownloadChatbox: 下载失败: %v, 请手动从 https://chatboxai.app 下载安装", err)
		return fmt.Errorf("下载失败: %v。请手动从 https://chatboxai.app 下载安装 Chatbox", err)
	}

	log.Println("[Installer] DownloadChatbox: 下载完成")
	return nil
}

// InstallChatbox 安装 Chatbox
func (i *Installer) InstallChatbox(statusCallback func(InstallStatus)) error {
	log.Println("[Installer] InstallChatbox: 开始安装 Chatbox")

	statusCallback(InstallStatus{
		Step:    "install_chatbox",
		Status:  "running",
		Message: "正在安装 Chatbox...",
	})

	// 如果已经通过 Homebrew 安装，直接返回成功
	if runtime.GOOS == "darwin" {
		if _, err := os.Stat("/Applications/Chatbox.app"); err == nil {
			log.Println("[Installer] InstallChatbox: Chatbox.app 已存在，跳过安装")
			statusCallback(InstallStatus{
				Step:    "install_chatbox",
				Status:  "done",
				Message: "Chatbox 已安装",
			})
			return nil
		}
	}

	tempDir := os.TempDir()

	if runtime.GOOS == "windows" {
		installerPath := filepath.Join(tempDir, "ChatboxSetup.exe")
		log.Printf("[Installer] InstallChatbox: Windows安装路径=%s", installerPath)

		// 检查安装文件是否存在
		if _, err := os.Stat(installerPath); os.IsNotExist(err) {
			log.Printf("[Installer] InstallChatbox: 安装文件不存在: %s", installerPath)
			statusCallback(InstallStatus{
				Step:    "install_chatbox",
				Status:  "error",
				Message: "安装文件不存在，请先下载",
			})
			return fmt.Errorf("installer file not found: %s", installerPath)
		}

		// 静默安装
		cmd := exec.Command(installerPath, "/S")
		if err := cmd.Run(); err != nil {
			log.Printf("[Installer] InstallChatbox: Windows安装失败: %v", err)
			statusCallback(InstallStatus{
				Step:    "install_chatbox",
				Status:  "error",
				Message: fmt.Sprintf("安装失败: %v", err),
			})
			return err
		}
		log.Println("[Installer] InstallChatbox: Windows安装完成")
	} else if runtime.GOOS == "darwin" {
		dmgPath := filepath.Join(tempDir, "Chatbox.dmg")
		log.Printf("[Installer] InstallChatbox: macOS DMG路径=%s", dmgPath)

		// 检查DMG文件是否存在
		if _, err := os.Stat(dmgPath); os.IsNotExist(err) {
			log.Printf("[Installer] InstallChatbox: DMG文件不存在: %s", dmgPath)
			statusCallback(InstallStatus{
				Step:    "install_chatbox",
				Status:  "error",
				Message: "DMG文件不存在，请先下载",
			})
			return fmt.Errorf("DMG file not found: %s", dmgPath)
		}

		// 挂载 DMG
		log.Println("[Installer] InstallChatbox: 正在挂载DMG...")
		mountCmd := exec.Command("hdiutil", "attach", dmgPath, "-nobrowse")
		mountOutput, err := mountCmd.CombinedOutput()
		if err != nil {
			log.Printf("[Installer] InstallChatbox: 挂载失败: %v, 输出: %s", err, string(mountOutput))
			statusCallback(InstallStatus{
				Step:    "install_chatbox",
				Status:  "error",
				Message: fmt.Sprintf("挂载失败: %v", err),
			})
			return err
		}
		log.Printf("[Installer] InstallChatbox: 挂载成功, 输出: %s", string(mountOutput))

		// 查找挂载的卷
		volumePath := "/Volumes/Chatbox"
		// 有些版本可能卷名不同，尝试查找
		entries, _ := filepath.Glob("/Volumes/Chatbox*")
		if len(entries) > 0 {
			volumePath = entries[0]
		}
		log.Printf("[Installer] InstallChatbox: 卷路径=%s", volumePath)

		// 复制到 Applications
		appPath := filepath.Join(volumePath, "Chatbox.app")
		log.Printf("[Installer] InstallChatbox: 正在复制 %s 到 /Applications/", appPath)
		copyCmd := exec.Command("cp", "-R", appPath, "/Applications/")
		copyOutput, err := copyCmd.CombinedOutput()
		if err != nil {
			log.Printf("[Installer] InstallChatbox: 复制失败: %v, 输出: %s", err, string(copyOutput))
			// 尝试卸载DMG
			exec.Command("hdiutil", "detach", volumePath).Run()
			statusCallback(InstallStatus{
				Step:    "install_chatbox",
				Status:  "error",
				Message: fmt.Sprintf("复制失败: %v", err),
			})
			return err
		}
		log.Println("[Installer] InstallChatbox: 复制完成")

		// 卸载 DMG
		log.Println("[Installer] InstallChatbox: 正在卸载DMG...")
		exec.Command("hdiutil", "detach", volumePath).Run()
		log.Println("[Installer] InstallChatbox: macOS安装完成")
	}

	statusCallback(InstallStatus{
		Step:    "install_chatbox",
		Status:  "done",
		Message: "Chatbox 安装完成",
	})

	log.Println("[Installer] InstallChatbox: 安装流程结束")
	return nil
}

// ConfigureChatbox 配置 Chatbox
func (i *Installer) ConfigureChatbox() error {
	// Chatbox 配置文件路径
	var configPath string
	homeDir, _ := os.UserHomeDir()

	if runtime.GOOS == "windows" {
		configPath = filepath.Join(os.Getenv("APPDATA"), "chatbox", "config.json")
	} else if runtime.GOOS == "darwin" {
		configPath = filepath.Join(homeDir, "Library", "Application Support", "chatbox", "config.json")
	}

	// 确保目录存在
	configDir := filepath.Dir(configPath)
	if err := os.MkdirAll(configDir, 0755); err != nil {
		return err
	}

	// 写入配置
	config := `{
  "openaiApiKey": "",
  "openaiApiHost": "http://localhost:11434/v1",
  "model": "deepseek-r1:8b",
  "temperature": 0.7,
  "maxTokens": 2048
}`

	return os.WriteFile(configPath, []byte(config), 0644)
}

// GetUninstallInfo 获取卸载信息
func (i *Installer) GetUninstallInfo() UninstallInfo {
	info := UninstallInfo{
		Components: []string{"app", "ollama", "models", "chatbox"},
	}

	cfg := i.configManager.GetConfig()

	// 计算各组件大小
	info.AppSize = 50 * 1024 * 1024 // 约 50MB
	info.OllamaSize = i.getDirSize(cfg.OllamaPath)
	info.ModelsSize = i.getDirSize(cfg.ModelsPath)
	info.ChatboxSize = i.getDirSize(cfg.ChatboxPath)
	info.TotalSize = info.AppSize + info.OllamaSize + info.ModelsSize + info.ChatboxSize

	return info
}

// Uninstall 执行卸载
func (i *Installer) Uninstall(mode string, components []string, statusCallback func(InstallStatus)) error {
	cfg := i.configManager.GetConfig()

	statusCallback(InstallStatus{
		Step:    "uninstall",
		Status:  "running",
		Message: "正在停止服务...",
	})

	// 停止 Ollama 服务
	service := ollama.NewService()
	service.Stop()

	switch mode {
	case "app_only":
		// 仅卸载主程序
		statusCallback(InstallStatus{
			Step:    "uninstall",
			Status:  "running",
			Message: "正在卸载主程序...",
		})
	case "complete":
		// 完全卸载
		statusCallback(InstallStatus{
			Step:    "uninstall",
			Status:  "running",
			Message: "正在卸载所有组件...",
		})

		// 删除 Ollama
		i.uninstallOllama(cfg.OllamaPath)

		// 删除模型
		os.RemoveAll(cfg.ModelsPath)

		// 删除 Chatbox
		i.uninstallChatbox(cfg.ChatboxPath)
	case "custom":
		// 自定义卸载
		for _, comp := range components {
			switch comp {
			case "ollama":
				i.uninstallOllama(cfg.OllamaPath)
			case "models":
				os.RemoveAll(cfg.ModelsPath)
			case "chatbox":
				i.uninstallChatbox(cfg.ChatboxPath)
			}
		}
	}

	statusCallback(InstallStatus{
		Step:    "uninstall",
		Status:  "done",
		Message: "卸载完成",
	})

	return nil
}

// OpenChatbox 打开 Chatbox
func (i *Installer) OpenChatbox() error {
	cfg := i.configManager.GetConfig()

	if runtime.GOOS == "windows" {
		chatboxPath := filepath.Join(cfg.ChatboxPath, "Chatbox.exe")
		return exec.Command(chatboxPath).Start()
	} else if runtime.GOOS == "darwin" {
		return exec.Command("open", "-a", "Chatbox").Start()
	}

	return fmt.Errorf("unsupported operating system")
}

// OpenOllamaTerminal 打开 Ollama 终端
func (i *Installer) OpenOllamaTerminal() error {
	if runtime.GOOS == "windows" {
		return exec.Command("cmd", "/c", "start", "cmd", "/k", "ollama").Start()
	} else if runtime.GOOS == "darwin" {
		return exec.Command("open", "-a", "Terminal", "--args", "-e", "ollama").Start()
	}

	return fmt.Errorf("unsupported operating system")
}

// downloadFile 下载文件
func (i *Installer) downloadFile(url, destPath, component string, progressCallback func(DownloadProgress)) error {
	resp, err := http.Get(url)
	if err != nil {
		return fmt.Errorf("failed to download: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("bad status: %s", resp.Status)
	}

	out, err := os.Create(destPath)
	if err != nil {
		return fmt.Errorf("failed to create file: %w", err)
	}
	defer out.Close()

	total := resp.ContentLength
	var downloaded int64
	startTime := time.Now()

	buf := make([]byte, 32*1024)
	for {
		n, err := resp.Body.Read(buf)
		if n > 0 {
			out.Write(buf[:n])
			downloaded += int64(n)

			// 计算速度和剩余时间
			elapsed := time.Since(startTime).Seconds()
			speed := float64(downloaded) / elapsed
			var eta string
			if speed > 0 && total > 0 {
				remaining := float64(total-downloaded) / speed
				eta = fmt.Sprintf("%.0f秒", remaining)
			}

			progressCallback(DownloadProgress{
				Component:  component,
				Progress:   float64(downloaded) / float64(total) * 100,
				Downloaded: downloaded,
				Total:      total,
				Speed:      formatSpeed(speed),
				ETA:        eta,
			})
		}
		if err == io.EOF {
			break
		}
		if err != nil {
			return fmt.Errorf("failed to read: %w", err)
		}
	}

	return nil
}

// getDirSize 获取目录大小
func (i *Installer) getDirSize(path string) int64 {
	var size int64
	filepath.Walk(path, func(_ string, info os.FileInfo, err error) error {
		if err != nil {
			return nil
		}
		if !info.IsDir() {
			size += info.Size()
		}
		return nil
	})
	return size
}

// uninstallOllama 卸载 Ollama
func (i *Installer) uninstallOllama(path string) {
	if runtime.GOOS == "windows" {
		// Windows 使用卸载程序
		uninstaller := filepath.Join(path, "unins000.exe")
		if _, err := os.Stat(uninstaller); err == nil {
			exec.Command(uninstaller, "/S").Run()
		}
	} else if runtime.GOOS == "darwin" {
		os.RemoveAll("/Applications/Ollama.app")
		os.Remove("/usr/local/bin/ollama")
	}
}

// uninstallChatbox 卸载 Chatbox
func (i *Installer) uninstallChatbox(path string) {
	if runtime.GOOS == "windows" {
		uninstaller := filepath.Join(path, "Uninstall Chatbox.exe")
		if _, err := os.Stat(uninstaller); err == nil {
			exec.Command(uninstaller, "/S").Run()
		}
	} else if runtime.GOOS == "darwin" {
		os.RemoveAll("/Applications/Chatbox.app")
	}
}

// formatSpeed 格式化速度
func formatSpeed(bytesPerSecond float64) string {
	const (
		KB = 1024
		MB = KB * 1024
	)

	switch {
	case bytesPerSecond >= MB:
		return fmt.Sprintf("%.1fMB/s", bytesPerSecond/MB)
	case bytesPerSecond >= KB:
		return fmt.Sprintf("%.1fKB/s", bytesPerSecond/KB)
	default:
		return fmt.Sprintf("%.0fB/s", bytesPerSecond)
	}
}
