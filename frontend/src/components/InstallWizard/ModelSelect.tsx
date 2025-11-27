import { CheckCircle } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { Button, Card } from '../common'

interface ModelSelectProps {
  selectedModel: string
  onSelectModel: (model: string) => void
  onNext: () => void
  onBack: () => void
}

const models = [
  {
    name: 'deepseek-r1:1.5b',
    size: '1.1GB',
    parameters: '1.5B',
    description: '轻量级，快速响应',
    requirements: '内存 4GB+',
    recommended: false,
  },
  {
    name: 'deepseek-r1:7b',
    size: '4.1GB',
    parameters: '7B',
    description: '平衡性能与效果',
    requirements: '内存 8GB+',
    recommended: false,
  },
  {
    name: 'deepseek-r1:8b',
    size: '4.7GB',
    parameters: '8B',
    description: '最佳效果',
    requirements: '内存 16GB+',
    recommended: true,
  },
]

export default function ModelSelect({
  selectedModel,
  onSelectModel,
  onNext,
  onBack,
}: ModelSelectProps) {
  const { systemInfo } = useAppStore()

  // 根据系统配置标记推荐模型
  const modelsWithRecommendation = models.map((model) => ({
    ...model,
    recommended: model.name === systemInfo?.recommended,
  }))

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">选择模型</h2>
        <p className="text-slate-600">根据您的硬件配置选择合适的模型</p>
      </div>

      <div className="space-y-4 mb-6">
        {modelsWithRecommendation.map((model) => (
          <Card
            key={model.name}
            hover
            className={`cursor-pointer transition-all ${
              selectedModel === model.name
                ? 'ring-2 ring-primary-500 border-primary-500'
                : ''
            }`}
            onClick={() => onSelectModel(model.name)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div
                  className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center ${
                    selectedModel === model.name
                      ? 'border-primary-500 bg-primary-500'
                      : 'border-slate-300'
                  }`}
                >
                  {selectedModel === model.name && (
                    <CheckCircle className="w-4 h-4 text-white" />
                  )}
                </div>
                <div>
                  <div className="flex items-center">
                    <span className="font-semibold text-slate-800">
                      {model.name}
                    </span>
                    {model.recommended && (
                      <span className="ml-2 px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded-full">
                        推荐
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 mt-1">
                    {model.description}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-slate-800">{model.size}</p>
                <p className="text-xs text-slate-500">{model.requirements}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Info */}
      <div className="bg-slate-50 rounded-xl p-4 mb-6">
        <p className="text-sm text-slate-600">
          <span className="font-medium">提示：</span>
          模型越大，效果越好，但需要更多的内存和计算资源。
          首次下载可能需要较长时间，请确保网络稳定。
        </p>
      </div>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          上一步
        </Button>
        <Button onClick={onNext}>开始安装</Button>
      </div>
    </div>
  )
}
