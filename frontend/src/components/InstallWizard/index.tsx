import { useState, useEffect } from 'react'
import { useAppStore } from '../../store/appStore'
import Welcome from './Welcome'
import EnvCheck from './EnvCheck'
import ModelSelect from './ModelSelect'
import InstallProgress from './InstallProgress'
import Complete from './Complete'
import type { InstallStep } from '../../types'

interface InstallWizardProps {
  onComplete: () => void
}

export default function InstallWizard({ onComplete }: InstallWizardProps) {
  const [currentStep, setCurrentStep] = useState<InstallStep>('welcome')
  const [selectedModel, setSelectedModel] = useState('deepseek-r1:8b')
  const { loadSystemInfo } = useAppStore()

  useEffect(() => {
    loadSystemInfo()
  }, [loadSystemInfo])

  const steps: { key: InstallStep; label: string }[] = [
    { key: 'welcome', label: '欢迎' },
    { key: 'envCheck', label: '环境检测' },
    { key: 'modelSelect', label: '模型选择' },
    { key: 'installing', label: '安装中' },
    { key: 'complete', label: '完成' },
  ]

  const currentIndex = steps.findIndex((s) => s.key === currentStep)

  const renderStep = () => {
    switch (currentStep) {
      case 'welcome':
        return <Welcome onNext={() => setCurrentStep('envCheck')} />
      case 'envCheck':
        return (
          <EnvCheck
            onNext={() => setCurrentStep('modelSelect')}
            onBack={() => setCurrentStep('welcome')}
          />
        )
      case 'modelSelect':
        return (
          <ModelSelect
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
            onNext={() => setCurrentStep('installing')}
            onBack={() => setCurrentStep('envCheck')}
          />
        )
      case 'installing':
        return (
          <InstallProgress
            selectedModel={selectedModel}
            onComplete={() => setCurrentStep('complete')}
          />
        )
      case 'complete':
        return <Complete onFinish={onComplete} />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <h1 className="text-xl font-semibold text-slate-800">
          DeepSeek Desktop 安装向导
        </h1>
      </div>

      {/* Progress Steps */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-center space-x-4">
          {steps.map((step, index) => (
            <div key={step.key} className="flex items-center">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  index < currentIndex
                    ? 'bg-primary-600 text-white'
                    : index === currentIndex
                    ? 'bg-primary-100 text-primary-600 border-2 border-primary-600'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {index < currentIndex ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>
              <span
                className={`ml-2 text-sm ${
                  index <= currentIndex ? 'text-slate-700' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
              {index < steps.length - 1 && (
                <div
                  className={`w-12 h-0.5 mx-4 ${
                    index < currentIndex ? 'bg-primary-600' : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 animate-fadeIn">{renderStep()}</div>
    </div>
  )
}
