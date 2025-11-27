import { CheckCircle, MessageSquare, Rocket } from 'lucide-react'
import { Button } from '../common'
import { useAppStore } from '../../store/appStore'

interface CompleteProps {
  onFinish: () => void
}

export default function Complete({ onFinish }: CompleteProps) {
  const { openChatbox } = useAppStore()

  const handleOpenChatbox = async () => {
    await openChatbox()
    onFinish()
  }

  return (
    <div className="max-w-2xl mx-auto text-center">
      {/* Success Icon */}
      <div className="mb-8">
        <div className="w-24 h-24 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
          <CheckCircle className="w-14 h-14 text-green-500" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">安装完成！</h2>
        <p className="text-slate-600">
          DeepSeek Desktop 已成功安装，您现在可以开始使用本地 AI 助手了
        </p>
      </div>

      {/* Quick Start */}
      <div className="bg-slate-50 rounded-xl p-6 mb-8 text-left">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center">
          <Rocket className="w-5 h-5 mr-2 text-primary-500" />
          快速开始
        </h3>
        <ul className="space-y-3 text-sm text-slate-600">
          <li className="flex items-start">
            <span className="w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5">
              1
            </span>
            <span>点击"打开对话"按钮启动 Chatbox</span>
          </li>
          <li className="flex items-start">
            <span className="w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5">
              2
            </span>
            <span>在 Chatbox 中选择已配置的 Ollama 模型</span>
          </li>
          <li className="flex items-start">
            <span className="w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5">
              3
            </span>
            <span>开始与 DeepSeek AI 对话！</span>
          </li>
        </ul>
      </div>

      {/* Actions */}
      <div className="flex justify-center gap-4">
        <Button variant="secondary" onClick={onFinish}>
          进入控制台
        </Button>
        <Button
          onClick={handleOpenChatbox}
          icon={<MessageSquare className="w-4 h-4" />}
        >
          打开对话
        </Button>
      </div>
    </div>
  )
}
