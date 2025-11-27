import { useEffect, useState } from 'react'
import { useAppStore } from '../../store/appStore'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { Button, Card, Switch } from '../common'
import type { Config } from '../../types'

export default function Settings() {
  const { config, loadConfig, saveConfig, setCurrentPage } = useAppStore()
  const [localConfig, setLocalConfig] = useState<Config | null>(null)

  useEffect(() => {
    loadConfig()
  }, [loadConfig])

  useEffect(() => {
    if (config) {
      setLocalConfig(config)
    }
  }, [config])

  const handleSave = async () => {
    if (localConfig) {
      await saveConfig(localConfig)
      alert('设置已保存')
    }
  }

  if (!localConfig) {
    return <div className="p-6">加载中...</div>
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
        <h1 className="text-xl font-semibold text-slate-800">设置</h1>
      </div>

      {/* Basic Settings */}
      <Card className="mb-6">
        <h2 className="font-medium text-slate-800 mb-4">基础设置</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-slate-700">开机自启动 Ollama 服务</span>
            <Switch
              checked={localConfig.autoStart}
              onChange={(checked) =>
                setLocalConfig({ ...localConfig, autoStart: checked })
              }
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-700">最小化到系统托盘</span>
            <Switch
              checked={localConfig.minimizeToTray}
              onChange={(checked) =>
                setLocalConfig({ ...localConfig, minimizeToTray: checked })
              }
            />
          </div>
        </div>
      </Card>

      {/* Path Settings */}
      <Card className="mb-6">
        <h2 className="font-medium text-slate-800 mb-4">路径设置</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Ollama 路径:</span>
            <span className="text-slate-800 font-mono text-xs truncate max-w-[300px]">
              {localConfig.ollamaPath}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Chatbox 路径:</span>
            <span className="text-slate-800 font-mono text-xs truncate max-w-[300px]">
              {localConfig.chatboxPath}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">模型存储:</span>
            <span className="text-slate-800 font-mono text-xs truncate max-w-[300px]">
              {localConfig.modelsPath}
            </span>
          </div>
        </div>
      </Card>

      {/* Network Settings */}
      <Card className="mb-6">
        <h2 className="font-medium text-slate-800 mb-4">网络设置</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1">HTTP 代理</label>
            <input
              type="text"
              value={localConfig.proxyURL}
              onChange={(e) =>
                setLocalConfig({ ...localConfig, proxyURL: e.target.value })
              }
              placeholder="http://127.0.0.1:7890"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Ollama 端口</label>
            <input
              type="number"
              value={localConfig.ollamaPort}
              onChange={(e) =>
                setLocalConfig({
                  ...localConfig,
                  ollamaPort: parseInt(e.target.value) || 11434,
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </Card>

      {/* Uninstall */}
      <Card className="mb-6">
        <button
          onClick={() => setCurrentPage('uninstall')}
          className="flex items-center text-red-600 hover:text-red-700"
        >
          <Trash2 className="w-5 h-5 mr-2" />
          卸载程序
        </button>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave}>保存设置</Button>
      </div>

      {/* Version */}
      <div className="mt-6 text-center text-sm text-slate-500">
        版本: 1.0.0
      </div>
    </div>
  )
}
