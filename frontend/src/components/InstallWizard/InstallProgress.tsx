import { useState, useEffect } from 'react'
import { CheckCircle, Loader2 } from 'lucide-react'
import { Progress, Card } from '../common'
import * as api from '../../services/wailsApi'

interface InstallProgressProps {
  selectedModel: string
  onComplete: () => void
}

interface Step {
  id: string
  label: string
  status: 'pending' | 'running' | 'done' | 'error'
  progress?: number
}

export default function InstallProgress({ selectedModel, onComplete }: InstallProgressProps) {
  const [steps, setSteps] = useState<Step[]>([
    { id: 'download_ollama', label: '下载 Ollama', status: 'pending' },
    { id: 'install_ollama', label: '安装 Ollama', status: 'pending' },
    { id: 'download_model', label: `下载模型 ${selectedModel}`, status: 'pending' },
    { id: 'download_chatbox', label: '下载 Chatbox', status: 'pending' },
    { id: 'install_chatbox', label: '安装 Chatbox', status: 'pending' },
    { id: 'configure', label: '配置 Chatbox', status: 'pending' },
  ])
  const [currentProgress, setCurrentProgress] = useState(0)
  const [progressInfo, setProgressInfo] = useState('')

  const updateStep = (id: string, updates: Partial<Step>) => {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s))
  }

  useEffect(() => {
    const runInstallation = async () => {
      try {
        // Step 1: Download Ollama
        updateStep('download_ollama', { status: 'running' })
        setProgressInfo('正在下载 Ollama...')
        await api.downloadOllama()
        updateStep('download_ollama', { status: 'done' })

        // Step 2: Install Ollama
        updateStep('install_ollama', { status: 'running' })
        setProgressInfo('正在安装 Ollama...')
        await api.installOllama()
        updateStep('install_ollama', { status: 'done' })

        // Step 3: Download Model
        updateStep('download_model', { status: 'running' })
        setProgressInfo(`正在下载模型 ${selectedModel}...`)
        await api.downloadModel(selectedModel)
        updateStep('download_model', { status: 'done' })

        // Step 4: Download Chatbox
        updateStep('download_chatbox', { status: 'running' })
        setProgressInfo('正在下载 Chatbox...')
        await api.downloadChatbox()
        updateStep('download_chatbox', { status: 'done' })

        // Step 5: Install Chatbox
        updateStep('install_chatbox', { status: 'running' })
        setProgressInfo('正在安装 Chatbox...')
        await api.installChatbox()
        updateStep('install_chatbox', { status: 'done' })

        // Step 6: Configure
        updateStep('configure', { status: 'running' })
        setProgressInfo('正在配置 Chatbox...')
        await api.configureChatbox()
        updateStep('configure', { status: 'done' })

        setProgressInfo('安装完成！')
        setTimeout(onComplete, 1000)
      } catch (error) {
        console.error('Installation failed:', error)
        setProgressInfo('安装失败，请重试')
      }
    }

    runInstallation()
  }, [selectedModel, onComplete])

  // Calculate overall progress
  useEffect(() => {
    const completed = steps.filter(s => s.status === 'done').length
    setCurrentProgress((completed / steps.length) * 100)
  }, [steps])

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">正在安装</h2>
        <p className="text-slate-600">{progressInfo}</p>
      </div>

      {/* Overall Progress */}
      <Card className="mb-6">
        <Progress
          value={currentProgress}
          size="lg"
          animated
          showLabel
          label="总体进度"
        />
      </Card>

      {/* Steps */}
      <Card>
        <div className="space-y-4">
          {steps.map((step) => (
            <div key={step.id} className="flex items-center justify-between">
              <div className="flex items-center">
                {step.status === 'done' ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : step.status === 'running' ? (
                  <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-slate-300" />
                )}
                <span
                  className={`ml-3 ${
                    step.status === 'done'
                      ? 'text-slate-800'
                      : step.status === 'running'
                      ? 'text-primary-600 font-medium'
                      : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              <span
                className={`text-sm ${
                  step.status === 'done'
                    ? 'text-green-600'
                    : step.status === 'running'
                    ? 'text-primary-600'
                    : 'text-slate-400'
                }`}
              >
                {step.status === 'done'
                  ? '完成'
                  : step.status === 'running'
                  ? '进行中'
                  : '等待中'}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Tip */}
      <div className="mt-6 text-center text-sm text-slate-500">
        安装过程可能需要几分钟，请耐心等待...
      </div>
    </div>
  )
}
