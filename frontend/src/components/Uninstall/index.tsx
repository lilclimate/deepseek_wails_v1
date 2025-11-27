import { useState, useEffect } from 'react'
import { useAppStore } from '../../store/appStore'
import { ArrowLeft, AlertTriangle } from 'lucide-react'
import { Button, Card } from '../common'
import * as api from '../../services/wailsApi'
import type { UninstallInfo } from '../../types'

type UninstallMode = 'app_only' | 'complete' | 'custom'

export default function Uninstall() {
  const { setCurrentPage } = useAppStore()
  const [mode, setMode] = useState<UninstallMode>('complete')
  const [uninstallInfo, setUninstallInfo] = useState<UninstallInfo | null>(null)
  const [isUninstalling, setIsUninstalling] = useState(false)

  useEffect(() => {
    api.getUninstallInfo().then(setUninstallInfo)
  }, [])

  const formatSize = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024)
    if (gb >= 1) return `${gb.toFixed(1)}GB`
    const mb = bytes / (1024 * 1024)
    return `${mb.toFixed(0)}MB`
  }

  const handleUninstall = async () => {
    if (!confirm('确定要卸载吗？此操作不可恢复。')) return

    setIsUninstalling(true)
    try {
      await api.uninstall(mode, [])
      alert('卸载完成')
      // 关闭应用
    } catch (error) {
      alert('卸载失败')
    } finally {
      setIsUninstalling(false)
    }
  }

  const options = [
    {
      mode: 'app_only' as UninstallMode,
      title: '仅卸载主程序',
      description: '保留 Ollama、模型和 Chatbox',
      size: uninstallInfo?.appSize || 0,
    },
    {
      mode: 'complete' as UninstallMode,
      title: '完全卸载',
      description: '删除所有组件和模型数据',
      size: uninstallInfo?.totalSize || 0,
    },
    {
      mode: 'custom' as UninstallMode,
      title: '自定义卸载',
      description: '选择要删除的组件',
      size: 0,
    },
  ]

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="flex items-center mb-6">
        <button
          onClick={() => setCurrentPage('settings')}
          className="p-2 rounded-lg hover:bg-slate-100 mr-4"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <h1 className="text-xl font-semibold text-slate-800">卸载 DeepSeek Desktop</h1>
      </div>

      {/* Warning */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
        <div className="flex items-start">
          <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3" />
          <div>
            <p className="font-medium text-yellow-800">请选择卸载方式</p>
            <p className="text-sm text-yellow-700 mt-1">
              卸载后数据将无法恢复，请谨慎操作
            </p>
          </div>
        </div>
      </div>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {options.map((option) => (
          <Card
            key={option.mode}
            hover
            className={`cursor-pointer ${
              mode === option.mode ? 'ring-2 ring-primary-500 border-primary-500' : ''
            }`}
            onClick={() => setMode(option.mode)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div
                  className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center ${
                    mode === option.mode
                      ? 'border-primary-500 bg-primary-500'
                      : 'border-slate-300'
                  }`}
                >
                  {mode === option.mode && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
                <div>
                  <h3 className="font-medium text-slate-800">{option.title}</h3>
                  <p className="text-sm text-slate-500">{option.description}</p>
                </div>
              </div>
              {option.size > 0 && (
                <span className="text-sm text-slate-600">
                  释放空间: {formatSize(option.size)}
                </span>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="secondary" onClick={() => setCurrentPage('settings')}>
          取消
        </Button>
        <Button
          variant="danger"
          onClick={handleUninstall}
          loading={isUninstalling}
        >
          确认卸载
        </Button>
      </div>
    </div>
  )
}
