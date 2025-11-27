import { useAppStore } from '../../store/appStore'
import { Card } from '../common'
import { Cpu, HardDrive, Monitor } from 'lucide-react'

export default function ResourceMonitor() {
  const { resourceInfo } = useAppStore()

  if (!resourceInfo) return null

  const formatBytes = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024)
    return `${gb.toFixed(1)}GB`
  }

  return (
    <Card>
      <div className="flex items-center justify-between text-sm">
        {/* CPU */}
        <div className="flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-slate-500" />
          <span className="text-slate-600">CPU:</span>
          <span className="font-medium text-slate-800">
            {resourceInfo.cpuPercent.toFixed(0)}%
          </span>
        </div>

        <div className="w-px h-4 bg-slate-200" />

        {/* Memory */}
        <div className="flex items-center space-x-2">
          <HardDrive className="w-4 h-4 text-slate-500" />
          <span className="text-slate-600">内存:</span>
          <span className="font-medium text-slate-800">
            {formatBytes(resourceInfo.memoryUsed)}/{formatBytes(resourceInfo.memoryTotal)}
          </span>
        </div>

        {resourceInfo.gpuPercent > 0 && (
          <>
            <div className="w-px h-4 bg-slate-200" />

            {/* GPU */}
            <div className="flex items-center space-x-2">
              <Monitor className="w-4 h-4 text-slate-500" />
              <span className="text-slate-600">GPU:</span>
              <span className="font-medium text-slate-800">
                {resourceInfo.gpuPercent.toFixed(0)}%
              </span>
            </div>
          </>
        )}
      </div>
    </Card>
  )
}
