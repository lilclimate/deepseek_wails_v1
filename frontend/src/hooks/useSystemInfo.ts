import { useState, useCallback, useEffect } from 'react'
import * as api from '../services/wailsApi'
import type { SystemInfo, ResourceInfo } from '../types'

export function useSystemInfo() {
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null)
  const [resourceInfo, setResourceInfo] = useState<ResourceInfo | null>(null)
  const [loading, setLoading] = useState(false)

  const loadSystemInfo = useCallback(async () => {
    setLoading(true)
    try {
      const info = await api.checkSystem()
      setSystemInfo(info)
    } finally {
      setLoading(false)
    }
  }, [])

  const loadResourceInfo = useCallback(async () => {
    try {
      const info = await api.getResourceUsage()
      setResourceInfo(info)
    } catch {
      // Ignore errors for resource monitoring
    }
  }, [])

  useEffect(() => {
    loadSystemInfo()
  }, [loadSystemInfo])

  return {
    systemInfo,
    resourceInfo,
    loading,
    loadSystemInfo,
    loadResourceInfo,
  }
}
