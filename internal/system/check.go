package system

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"

	"github.com/shirou/gopsutil/v3/cpu"
	"github.com/shirou/gopsutil/v3/disk"
	"github.com/shirou/gopsutil/v3/mem"
)

// SystemInfo 系统信息
type SystemInfo struct {
	OS          string
	Arch        string
	Memory      int64
	MemoryGB    string
	DiskFree    int64
	DiskFreeGB  string
	HasGPU      bool
	GPUName     string
	GPUMemory   int64
	GPUMemoryGB string
	MeetsMinReq bool
	Recommended string
}

// ResourceUsage 资源使用情况
type ResourceUsage struct {
	CPUPercent    float64
	MemoryUsed    int64
	MemoryTotal   int64
	MemoryPercent float64
	GPUPercent    float64
	GPUMemoryUsed int64
}

// Checker 系统检测器
type Checker struct{}

// NewChecker 创建系统检测器
func NewChecker() *Checker {
	return &Checker{}
}

// GetSystemInfo 获取系统信息
func (c *Checker) GetSystemInfo() SystemInfo {
	info := SystemInfo{
		OS:   runtime.GOOS,
		Arch: runtime.GOARCH,
	}

	// 获取内存信息
	if memInfo, err := mem.VirtualMemory(); err == nil {
		info.Memory = int64(memInfo.Total)
		info.MemoryGB = fmt.Sprintf("%.1fGB", float64(memInfo.Total)/(1024*1024*1024))
	}

	// 获取磁盘信息
	var diskPath string
	if runtime.GOOS == "windows" {
		diskPath = "C:\\"
	} else {
		diskPath = "/"
	}
	if diskInfo, err := disk.Usage(diskPath); err == nil {
		info.DiskFree = int64(diskInfo.Free)
		info.DiskFreeGB = fmt.Sprintf("%.1fGB", float64(diskInfo.Free)/(1024*1024*1024))
	}

	// 检测 GPU
	info.HasGPU, info.GPUName, info.GPUMemory = c.detectGPU()
	if info.HasGPU && info.GPUMemory > 0 {
		info.GPUMemoryGB = fmt.Sprintf("%.1fGB", float64(info.GPUMemory)/(1024*1024*1024))
	}

	// 检查是否满足最低要求
	minMemory := int64(8 * 1024 * 1024 * 1024) // 8GB
	minDisk := int64(10 * 1024 * 1024 * 1024)  // 10GB
	info.MeetsMinReq = info.Memory >= minMemory && info.DiskFree >= minDisk

	// 推荐模型
	info.Recommended = c.getRecommendedModel(info.Memory, info.GPUMemory)

	return info
}

// detectGPU 检测 GPU
func (c *Checker) detectGPU() (bool, string, int64) {
	if runtime.GOOS == "windows" {
		return c.detectWindowsGPU()
	} else if runtime.GOOS == "darwin" {
		return c.detectMacGPU()
	}
	return false, "", 0
}

// detectWindowsGPU 检测 Windows GPU
func (c *Checker) detectWindowsGPU() (bool, string, int64) {
	// 使用 nvidia-smi 检测 NVIDIA GPU
	cmd := exec.Command("nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader,nounits")
	output, err := cmd.Output()
	if err != nil {
		return false, "", 0
	}

	lines := strings.Split(strings.TrimSpace(string(output)), "\n")
	if len(lines) > 0 {
		parts := strings.Split(lines[0], ", ")
		if len(parts) >= 2 {
			name := strings.TrimSpace(parts[0])
			var memoryMB int64
			fmt.Sscanf(strings.TrimSpace(parts[1]), "%d", &memoryMB)
			return true, name, memoryMB * 1024 * 1024
		}
	}
	return false, "", 0
}

// detectMacGPU 检测 Mac GPU
func (c *Checker) detectMacGPU() (bool, string, int64) {
	// Mac 使用 system_profiler 检测
	cmd := exec.Command("system_profiler", "SPDisplaysDataType")
	output, err := cmd.Output()
	if err != nil {
		return false, "", 0
	}

	outputStr := string(output)
	if strings.Contains(outputStr, "Chipset Model:") {
		lines := strings.Split(outputStr, "\n")
		for _, line := range lines {
			if strings.Contains(line, "Chipset Model:") {
				parts := strings.Split(line, ":")
				if len(parts) >= 2 {
					return true, strings.TrimSpace(parts[1]), 0
				}
			}
		}
	}
	return false, "", 0
}

// getRecommendedModel 获取推荐模型
func (c *Checker) getRecommendedModel(memory, gpuMemory int64) string {
	memoryGB := memory / (1024 * 1024 * 1024)
	gpuMemoryGB := gpuMemory / (1024 * 1024 * 1024)

	// 根据硬件配置推荐模型
	if gpuMemoryGB >= 8 || memoryGB >= 16 {
		return "deepseek-r1:8b"
	} else if gpuMemoryGB >= 6 || memoryGB >= 8 {
		return "deepseek-r1:7b"
	}
	return "deepseek-r1:1.5b"
}

// GetResourceUsage 获取资源使用情况
func (c *Checker) GetResourceUsage() ResourceUsage {
	usage := ResourceUsage{}

	// CPU 使用率
	if cpuPercent, err := cpu.Percent(0, false); err == nil && len(cpuPercent) > 0 {
		usage.CPUPercent = cpuPercent[0]
	}

	// 内存使用
	if memInfo, err := mem.VirtualMemory(); err == nil {
		usage.MemoryUsed = int64(memInfo.Used)
		usage.MemoryTotal = int64(memInfo.Total)
		usage.MemoryPercent = memInfo.UsedPercent
	}

	// GPU 使用（如果有 NVIDIA GPU）
	if runtime.GOOS == "windows" {
		c.getWindowsGPUUsage(&usage)
	}

	return usage
}

// getWindowsGPUUsage 获取 Windows GPU 使用情况
func (c *Checker) getWindowsGPUUsage(usage *ResourceUsage) {
	cmd := exec.Command("nvidia-smi", "--query-gpu=utilization.gpu,memory.used", "--format=csv,noheader,nounits")
	output, err := cmd.Output()
	if err != nil {
		return
	}

	lines := strings.Split(strings.TrimSpace(string(output)), "\n")
	if len(lines) > 0 {
		parts := strings.Split(lines[0], ", ")
		if len(parts) >= 2 {
			fmt.Sscanf(strings.TrimSpace(parts[0]), "%f", &usage.GPUPercent)
			var memoryMB int64
			fmt.Sscanf(strings.TrimSpace(parts[1]), "%d", &memoryMB)
			usage.GPUMemoryUsed = memoryMB * 1024 * 1024
		}
	}
}

// CheckOllamaInstalled 检测 Ollama 是否已安装
func (c *Checker) CheckOllamaInstalled() bool {
	// 检查 ollama 命令是否存在
	_, err := exec.LookPath("ollama")
	if err == nil {
		return true
	}

	// Windows 特定路径检查
	if runtime.GOOS == "windows" {
		localAppData := os.Getenv("LOCALAPPDATA")
		ollamaPath := filepath.Join(localAppData, "Programs", "Ollama", "ollama.exe")
		if _, err := os.Stat(ollamaPath); err == nil {
			return true
		}
	}

	return false
}

// CheckChatboxInstalled 检测 Chatbox 是否已安装
func (c *Checker) CheckChatboxInstalled() bool {
	if runtime.GOOS == "windows" {
		// Windows 检查常见安装路径
		programFiles := os.Getenv("PROGRAMFILES")
		paths := []string{
			filepath.Join(programFiles, "Chatbox", "Chatbox.exe"),
			filepath.Join(os.Getenv("LOCALAPPDATA"), "Programs", "Chatbox", "Chatbox.exe"),
		}
		for _, p := range paths {
			if _, err := os.Stat(p); err == nil {
				return true
			}
		}
	} else if runtime.GOOS == "darwin" {
		// Mac 检查 Applications 目录
		if _, err := os.Stat("/Applications/Chatbox.app"); err == nil {
			return true
		}
	}
	return false
}
