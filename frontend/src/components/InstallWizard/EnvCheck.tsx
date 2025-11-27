import { useEffect } from 'react'
import { CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { Button, Card } from '../common'

interface EnvCheckProps {
  onNext: () => void
  onBack: () => void
}

export default function EnvCheck({ onNext, onBack }: EnvCheckProps) {
  const { systemInfo, loadSystemInfo, ollamaInstalled, chatboxInstalled } = useAppStore()

  useEffect(() => {
    loadSystemInfo()
  }, [loadSystemInfo])

  if (!systemInfo) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        <span className="ml-3 text-slate-600">正在检测系统环境...</span>
      </div>
    )
  }

  const checks = [
    {
      label: '操作系统',
      value: `${systemInfo.os === 'windows' ? 'Windows' : systemInfo.os === 'darwin' ? 'macOS' : 'Linux'} ${systemInfo.arch}`,
      status: 'success' as const,
    },
    {
      label: '系统内存',
      value: systemInfo.memoryGB,
      status: systemInfo.memory >= 8 * 1024 * 1024 * 1024 ? 'success' : 'warning',
      hint: systemInfo.memory < 8 * 1024 * 1024 * 1024 ? '建议 8GB 以上' : undefined,
    },
    {
      label: '可用磁盘空间',
      value: systemInfo.diskFreeGB,
      status: systemInfo.diskFree >= 10 * 1024 * 1024 * 1024 ? 'success' : 'error',
      hint: systemInfo.diskFree < 10 * 1024 * 1024 * 1024 ? '需要至少 10GB' : undefined,
    },
    {
      label: 'GPU',
      value: systemInfo.hasGPU ? `${systemInfo.gpuName} (${systemInfo.gpuMemoryGB})` : '未检测到独立显卡',
      status: systemInfo.hasGPU ? 'success' : 'warning',
      hint: !systemInfo.hasGPU ? '将使用 CPU 运行（较慢）' : undefined,
    },
    {
      label: 'Ollama',
      value: ollamaInstalled ? '已安装' : '未安装',
      status: ollamaInstalled ? 'success' : 'pending',
      hint: !ollamaInstalled ? '将自动安装' : undefined,
    },
    {
      label: 'Chatbox',
      value: chatboxInstalled ? '已安装' : '未安装',
      status: chatboxInstalled ? 'success' : 'pending',
      hint: !chatboxInstalled ? '将自动安装' : undefined,
    },
  ]

  type StatusType = 'success' | 'warning' | 'error' | 'pending'

  const getStatusIcon = (status: StatusType) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />
      case 'pending':
        return <div className="w-5 h-5 rounded-full border-2 border-slate-300" />
    }
  }

  const canProceed = systemInfo.meetsMinReq

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">系统环境检测</h2>
        <p className="text-slate-600">检查您的系统是否满足运行要求</p>
      </div>

      <Card className="mb-6">
        <div className="divide-y divide-slate-100">
          {checks.map((check, index) => (
            <div key={index} className="flex items-center justify-between py-3">
              <div className="flex items-center">
                {getStatusIcon(check.status as StatusType)}
                <span className="ml-3 text-slate-700">{check.label}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-800 font-medium">{check.value}</span>
                {check.hint && (
                  <p className="text-xs text-slate-500 mt-0.5">{check.hint}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Recommended Model */}
      <Card className="mb-6 bg-primary-50 border-primary-200">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mr-4">
            <span className="text-xl">🤖</span>
          </div>
          <div>
            <p className="text-sm text-primary-600">推荐模型</p>
            <p className="font-semibold text-primary-800">{systemInfo.recommended}</p>
          </div>
        </div>
      </Card>

      {/* Warning */}
      {!canProceed && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <div className="flex items-start">
            <XCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3" />
            <div>
              <p className="font-medium text-red-800">系统不满足最低要求</p>
              <p className="text-sm text-red-600 mt-1">
                请确保您的系统有足够的内存和磁盘空间
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          上一步
        </Button>
        <Button onClick={onNext} disabled={!canProceed}>
          下一步
        </Button>
      </div>
    </div>
  )
}
