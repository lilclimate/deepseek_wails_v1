import { useState, useCallback } from 'react'
import * as api from '../services/wailsApi'
import type { InstallStatus, DownloadProgress } from '../types'

export function useInstaller() {
  const [isInstalling, setIsInstalling] = useState(false)
  const [currentStep, setCurrentStep] = useState('')
  const [progress] = useState<DownloadProgress | null>(null)
  const [status, setStatus] = useState<InstallStatus | null>(null)
  const [error, setError] = useState<string | null>(null)

  const installAll = useCallback(async (modelName: string) => {
    setIsInstalling(true)
    setError(null)

    try {
      // Step 1: Download Ollama
      setCurrentStep('download_ollama')
      setStatus({ step: 'download_ollama', status: 'running', message: '正在下载 Ollama...' })
      await api.downloadOllama()
      setStatus({ step: 'download_ollama', status: 'done', message: 'Ollama 下载完成' })

      // Step 2: Install Ollama
      setCurrentStep('install_ollama')
      setStatus({ step: 'install_ollama', status: 'running', message: '正在安装 Ollama...' })
      await api.installOllama()
      setStatus({ step: 'install_ollama', status: 'done', message: 'Ollama 安装完成' })

      // Step 3: Download Model
      setCurrentStep('download_model')
      setStatus({ step: 'download_model', status: 'running', message: `正在下载模型 ${modelName}...` })
      await api.downloadModel(modelName)
      setStatus({ step: 'download_model', status: 'done', message: '模型下载完成' })

      // Step 4: Download Chatbox
      setCurrentStep('download_chatbox')
      setStatus({ step: 'download_chatbox', status: 'running', message: '正在下载 Chatbox...' })
      await api.downloadChatbox()
      setStatus({ step: 'download_chatbox', status: 'done', message: 'Chatbox 下载完成' })

      // Step 5: Install Chatbox
      setCurrentStep('install_chatbox')
      setStatus({ step: 'install_chatbox', status: 'running', message: '正在安装 Chatbox...' })
      await api.installChatbox()
      setStatus({ step: 'install_chatbox', status: 'done', message: 'Chatbox 安装完成' })

      // Step 6: Configure
      setCurrentStep('configure')
      setStatus({ step: 'configure', status: 'running', message: '正在配置...' })
      await api.configureChatbox()
      setStatus({ step: 'configure', status: 'done', message: '配置完成' })

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : '安装失败'
      setError(message)
      setStatus({ step: currentStep, status: 'error', message })
      return false
    } finally {
      setIsInstalling(false)
    }
  }, [currentStep])

  return {
    isInstalling,
    currentStep,
    progress,
    status,
    error,
    installAll,
  }
}
