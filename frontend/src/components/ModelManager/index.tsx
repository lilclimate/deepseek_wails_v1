import { useEffect, useState } from 'react'
import { useAppStore } from '../../store/appStore'
import { ArrowLeft, Download, Trash2 } from 'lucide-react'
import { Button, Card, Progress } from '../common'

export default function ModelManager() {
  const {
    installedModels,
    availableModels,
    loadModels,
    downloadModel,
    deleteModel,
    setCurrentPage,
  } = useAppStore()

  const [downloadingModel, setDownloadingModel] = useState<string | null>(null)

  useEffect(() => {
    loadModels()
  }, [loadModels])

  const handleDownload = async (modelName: string) => {
    setDownloadingModel(modelName)
    try {
      await downloadModel(modelName)
    } finally {
      setDownloadingModel(null)
    }
  }

  const handleDelete = async (modelName: string) => {
    if (confirm(`确定要删除模型 ${modelName} 吗？`)) {
      await deleteModel(modelName)
    }
  }

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="flex items-center mb-6">
        <button
          onClick={() => setCurrentPage('dashboard')}
          className="p-2 rounded-lg hover:bg-slate-100 mr-4"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <h1 className="text-xl font-semibold text-slate-800">模型管理</h1>
      </div>

      {/* Installed Models */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-slate-800 mb-4">已安装模型</h2>
        {installedModels.length === 0 ? (
          <Card>
            <p className="text-center text-slate-500 py-4">暂无已安装模型</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {installedModels.map((model) => (
              <Card key={model.name}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-slate-800">{model.name}</h3>
                    <p className="text-sm text-slate-500">
                      大小: {model.sizeStr} | 参数: {model.parameters}
                    </p>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(model.name)}
                    icon={<Trash2 className="w-4 h-4" />}
                  >
                    删除
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Available Models */}
      <div>
        <h2 className="text-lg font-medium text-slate-800 mb-4">可下载模型</h2>
        <div className="space-y-3">
          {availableModels
            .filter((m) => !m.installed)
            .map((model) => (
              <Card key={model.name}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-slate-800">{model.name}</h3>
                    <p className="text-sm text-slate-500">
                      大小: {model.sizeStr} | 参数: {model.parameters} | {model.description}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleDownload(model.name)}
                    loading={downloadingModel === model.name}
                    icon={<Download className="w-4 h-4" />}
                  >
                    下载
                  </Button>
                </div>
                {downloadingModel === model.name && (
                  <div className="mt-3">
                    <Progress value={50} animated showLabel label="下载中..." />
                  </div>
                )}
              </Card>
            ))}
        </div>
      </div>
    </div>
  )
}
