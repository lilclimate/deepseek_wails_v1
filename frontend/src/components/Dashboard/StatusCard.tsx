import { Card } from '../common'
import type { ServiceStatus, ModelInfo } from '../../types'

interface StatusCardProps {
  ollamaStatus: ServiceStatus | null
  primaryModel: ModelInfo | undefined
}

export default function StatusCard({ ollamaStatus, primaryModel }: StatusCardProps) {
  return (
    <Card className="bg-gradient-to-r from-slate-50 to-slate-100">
      <div className="space-y-3">
        {/* Ollama Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <span
              className={`w-3 h-3 rounded-full mr-3 ${
                ollamaStatus?.running ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            <span className="text-slate-700">Ollama 服务</span>
          </div>
          <span
            className={`font-medium ${
              ollamaStatus?.running ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {ollamaStatus?.running ? '运行中' : '已停止'}
          </span>
        </div>

        {/* Model Info */}
        {primaryModel && (
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-lg mr-3">📦</span>
              <span className="text-slate-700">已安装模型</span>
            </div>
            <span className="font-medium text-slate-800">
              {primaryModel.name} ({primaryModel.sizeStr})
            </span>
          </div>
        )}

        {/* URL */}
        {ollamaStatus?.running && (
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-lg mr-3">💻</span>
              <span className="text-slate-700">服务地址</span>
            </div>
            <span className="font-mono text-sm text-slate-600">
              {ollamaStatus.url}
            </span>
          </div>
        )}
      </div>
    </Card>
  )
}
