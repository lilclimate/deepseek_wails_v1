import { useEffect } from 'react'
import { useAppStore } from './store/appStore'
import InstallWizard from './components/InstallWizard'
import Dashboard from './components/Dashboard'
import ModelManager from './components/ModelManager'
import Settings from './components/Settings'
import Uninstall from './components/Uninstall'

function App() {
  const { currentPage, setCurrentPage, checkInstallation } = useAppStore()

  useEffect(() => {
    // 检查安装状态，决定显示安装向导还是主界面
    checkInstallation()
  }, [checkInstallation])

  const renderPage = () => {
    switch (currentPage) {
      case 'install':
        return <InstallWizard onComplete={() => setCurrentPage('dashboard')} />
      case 'dashboard':
        return <Dashboard />
      case 'models':
        return <ModelManager />
      case 'settings':
        return <Settings />
      case 'uninstall':
        return <Uninstall />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {renderPage()}
    </div>
  )
}

export default App
