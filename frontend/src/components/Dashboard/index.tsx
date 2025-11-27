import { useEffect } from 'react'
import { useAppStore } from '../../store/appStore'
import { Bot, MessageSquare, Package, RefreshCw, Settings, Download, AlertCircle } from 'lucide-react'
import { Card, Button } from '../common'
import StatusCard from './StatusCard'
import ResourceMonitor from './ResourceMonitor'

export default function Dashboard() {
  const {
    ollamaStatus,
    installedModels,
    chatboxInstalled,
    loadOllamaStatus,
    loadModels,
    loadResourceInfo,
    refreshChatboxStatus,
    restartOllama,
    openChatbox,
    installChatbox,
    setCurrentPage,
    loading,
    error,
    installStatus,
  } = useAppStore()

  useEffect(() => {
    loadOllamaStatus()
    loadModels()
    loadResourceInfo()
    refreshChatboxStatus()

    // 定期刷新状态
    const interval = setInterval(() => {
      loadOllamaStatus()
      loadResourceInfo()
    }, 5000)

    return () => clearInterval(interval)
  }, [loadOllamaStatus, loadModels, loadResourceInfo, refreshChatboxStatus])

  const primaryModel = installedModels[0]

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-lg">
          <Bot className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">DeepSeek 本地 AI 助手</h1>
      </div>

      {/* Status Card */}
      <div className="max-w-2xl mx-auto mb-6">
        <StatusCard
          ollamaStatus={ollamaStatus}
          primaryModel={primaryModel}
        />
      </div>

      {/* Chatbox Status Alert */}
      {!chatboxInstalled && (
        <div className="max-w-2xl mx-auto mb-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-yellow-600 mr-3" />
                <div>
                  <p className="font-medium text-yellow-800">Chatbox 未安装</p>
                  <p className="text-sm text-yellow-600">需要安装 Chatbox 才能使用对话功能</p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={installChatbox}
                loading={loading && installStatus?.step?.includes('chatbox')}
                icon={<Download className="w-4 h-4" />}
              >
                安装 Chatbox
              </Button>
            </div>
            {installStatus?.step?.includes('chatbox') && (
              <div className="mt-3 text-sm text-yellow-700">
                {installStatus.message}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="max-w-2xl mx-auto mb-6">
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
              <p className="text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="max-w-2xl mx-auto grid grid-cols-2 gap-4 mb-6">
        <Card 
          hover 
          className={`cursor-pointer ${!chatboxInstalled ? 'opacity-50' : ''}`} 
          onClick={chatboxInstalled ? openChatbox : undefined}
        >
          <div className="flex flex-col items-center py-4">
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mb-3">
              <MessageSquare className="w-6 h-6 text-primary-600" />
            </div>
            <span className="font-medium text-slate-800">打开对话</span>
            {!chatboxInstalled && (
              <span className="text-xs text-slate-500 mt-1">需先安装 Chatbox</span>
            )}
          </div>
        </Card>

        <Card hover className="cursor-pointer" onClick={() => setCurrentPage('models')}>
          <div className="flex flex-col items-center py-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-3">
              <Package className="w-6 h-6 text-purple-600" />
            </div>
            <span className="font-medium text-slate-800">模型管理</span>
          </div>
        </Card>

        <Card hover className="cursor-pointer" onClick={() => restartOllama()}>
          <div className="flex flex-col items-center py-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-3">
              <RefreshCw className={`w-6 h-6 text-orange-600 ${loading ? 'animate-spin' : ''}`} />
            </div>
            <span className="font-medium text-slate-800">重启服务</span>
          </div>
        </Card>

        <Card hover className="cursor-pointer" onClick={() => setCurrentPage('settings')}>
          <div className="flex flex-col items-center py-4">
            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-3">
              <Settings className="w-6 h-6 text-slate-600" />
            </div>
            <span className="font-medium text-slate-800">设置</span>
          </div>
        </Card>
      </div>

      {/* Resource Monitor */}
      <div className="max-w-2xl mx-auto">
        <ResourceMonitor />
      </div>
    </div>
  )
}
