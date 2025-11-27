package ollama

import (
	"fmt"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"time"
)

// ServiceStatus 服务状态
type ServiceStatus struct {
	Running bool
	PID     int
	URL     string
	Error   string
}

// Service Ollama 服务管理
type Service struct {
	port int
	cmd  *exec.Cmd
}

// NewService 创建服务管理器
func NewService() *Service {
	return &Service{
		port: 11434,
	}
}

// Start 启动 Ollama 服务
func (s *Service) Start() error {
	// 检查是否已经运行
	if s.isRunning() {
		return nil
	}

	ollamaPath := s.getOllamaPath()
	if ollamaPath == "" {
		return fmt.Errorf("ollama not found")
	}

	// 启动 ollama serve
	s.cmd = exec.Command(ollamaPath, "serve")
	s.cmd.Env = append(os.Environ(), fmt.Sprintf("OLLAMA_HOST=0.0.0.0:%d", s.port))

	if err := s.cmd.Start(); err != nil {
		return fmt.Errorf("failed to start ollama: %w", err)
	}

	// 等待服务启动
	for i := 0; i < 30; i++ {
		time.Sleep(500 * time.Millisecond)
		if s.isRunning() {
			return nil
		}
	}

	return fmt.Errorf("ollama service failed to start")
}

// Stop 停止 Ollama 服务
func (s *Service) Stop() error {
	if runtime.GOOS == "windows" {
		// Windows 使用 taskkill
		exec.Command("taskkill", "/F", "/IM", "ollama.exe").Run()
		exec.Command("taskkill", "/F", "/IM", "ollama_llama_server.exe").Run()
	} else {
		// Unix 系统使用 pkill
		exec.Command("pkill", "-f", "ollama").Run()
	}

	// 等待服务停止
	for i := 0; i < 10; i++ {
		time.Sleep(500 * time.Millisecond)
		if !s.isRunning() {
			return nil
		}
	}

	return fmt.Errorf("failed to stop ollama service")
}

// Restart 重启 Ollama 服务
func (s *Service) Restart() error {
	if err := s.Stop(); err != nil {
		// 忽略停止错误，继续启动
	}
	time.Sleep(1 * time.Second)
	return s.Start()
}

// GetStatus 获取服务状态
func (s *Service) GetStatus() ServiceStatus {
	status := ServiceStatus{
		URL: fmt.Sprintf("http://localhost:%d", s.port),
	}

	status.Running = s.isRunning()
	if status.Running {
		status.PID = s.getPID()
	}

	return status
}

// isRunning 检查服务是否运行中
func (s *Service) isRunning() bool {
	client := &http.Client{Timeout: 2 * time.Second}
	resp, err := client.Get(fmt.Sprintf("http://localhost:%d/api/tags", s.port))
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	return resp.StatusCode == http.StatusOK
}

// getPID 获取 Ollama 进程 PID
func (s *Service) getPID() int {
	var cmd *exec.Cmd
	if runtime.GOOS == "windows" {
		cmd = exec.Command("tasklist", "/FI", "IMAGENAME eq ollama.exe", "/FO", "CSV", "/NH")
	} else {
		cmd = exec.Command("pgrep", "-f", "ollama serve")
	}

	output, err := cmd.Output()
	if err != nil {
		return 0
	}

	outputStr := strings.TrimSpace(string(output))
	if outputStr == "" {
		return 0
	}

	if runtime.GOOS == "windows" {
		// 解析 Windows tasklist 输出
		lines := strings.Split(outputStr, "\n")
		if len(lines) > 0 {
			parts := strings.Split(lines[0], ",")
			if len(parts) >= 2 {
				pidStr := strings.Trim(parts[1], "\"")
				pid, _ := strconv.Atoi(pidStr)
				return pid
			}
		}
	} else {
		// 解析 Unix pgrep 输出
		lines := strings.Split(outputStr, "\n")
		if len(lines) > 0 {
			pid, _ := strconv.Atoi(lines[0])
			return pid
		}
	}

	return 0
}

// getOllamaPath 获取 Ollama 可执行文件路径
func (s *Service) getOllamaPath() string {
	// 首先检查 PATH
	if path, err := exec.LookPath("ollama"); err == nil {
		return path
	}

	// Windows 特定路径
	if runtime.GOOS == "windows" {
		localAppData := os.Getenv("LOCALAPPDATA")
		paths := []string{
			filepath.Join(localAppData, "Programs", "Ollama", "ollama.exe"),
			filepath.Join(os.Getenv("PROGRAMFILES"), "Ollama", "ollama.exe"),
		}
		for _, p := range paths {
			if _, err := os.Stat(p); err == nil {
				return p
			}
		}
	}

	// Mac 特定路径
	if runtime.GOOS == "darwin" {
		paths := []string{
			"/usr/local/bin/ollama",
			"/opt/homebrew/bin/ollama",
		}
		for _, p := range paths {
			if _, err := os.Stat(p); err == nil {
				return p
			}
		}
	}

	return ""
}
