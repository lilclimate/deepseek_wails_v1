import { Bot, Shield, Zap } from 'lucide-react'
import { Button } from '../common'

interface WelcomeProps {
  onNext: () => void
}

export default function Welcome({ onNext }: WelcomeProps) {
  const features = [
    {
      icon: <Zap className="w-6 h-6 text-yellow-500" />,
      title: '一键安装',
      description: '无需技术背景，自动完成所有配置',
    },
    {
      icon: <Shield className="w-6 h-6 text-green-500" />,
      title: '隐私保护',
      description: '数据完全本地化，无需联网使用',
    },
    {
      icon: <Bot className="w-6 h-6 text-primary-500" />,
      title: '开箱即用',
      description: '安装即可开始 AI 对话',
    },
  ]

  return (
    <div className="max-w-2xl mx-auto text-center">
      {/* Logo & Title */}
      <div className="mb-8">
        <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-lg">
          <Bot className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">
          欢迎使用 DeepSeek Desktop
        </h2>
        <p className="text-slate-600">
          一键部署本地 AI 助手，开启智能对话之旅
        </p>
      </div>

      {/* Features */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        {features.map((feature, index) => (
          <div
            key={index}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-200"
          >
            <div className="w-12 h-12 mx-auto mb-4 bg-slate-50 rounded-xl flex items-center justify-center">
              {feature.icon}
            </div>
            <h3 className="font-semibold text-slate-800 mb-1">{feature.title}</h3>
            <p className="text-sm text-slate-500">{feature.description}</p>
          </div>
        ))}
      </div>

      {/* Description */}
      <div className="bg-slate-50 rounded-xl p-6 mb-8 text-left">
        <h3 className="font-semibold text-slate-800 mb-3">安装内容</h3>
        <ul className="space-y-2 text-sm text-slate-600">
          <li className="flex items-center">
            <span className="w-2 h-2 bg-primary-500 rounded-full mr-3" />
            Ollama - 本地大语言模型运行引擎
          </li>
          <li className="flex items-center">
            <span className="w-2 h-2 bg-primary-500 rounded-full mr-3" />
            DeepSeek 模型 - 高性能中文 AI 模型
          </li>
          <li className="flex items-center">
            <span className="w-2 h-2 bg-primary-500 rounded-full mr-3" />
            Chatbox - 优雅的 AI 对话客户端
          </li>
        </ul>
      </div>

      {/* Action */}
      <Button size="lg" onClick={onNext}>
        开始安装
      </Button>
    </div>
  )
}
