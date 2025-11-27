import { useState, useCallback, useEffect } from 'react'
import * as api from '../services/wailsApi'
import type { ServiceStatus, ModelInfo } from '../types'

export function useOllama() {
  const [status, setStatus] = useState<ServiceStatus | null>(null)
  const [models, setModels] = useState<ModelInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refreshStatus = useCallback(async () => {
    try {
      const newStatus = await api.getOllamaStatus()
      setStatus(newStatus)
    } catch (err) {
      setError('获取状态失败')
    }
  }, [])

  const refreshModels = useCallback(async () => {
    try {
      const newModels = await api.listModels()
      setModels(newModels)
    } catch (err) {
      setError('获取模型列表失败')
    }
  }, [])

  const start = useCallback(async () => {
    setLoading(true)
    try {
      await api.startOllama()
      await refreshStatus()
    } catch (err) {
      setError('启动失败')
    } finally {
      setLoading(false)
    }
  }, [refreshStatus])

  const stop = useCallback(async () => {
    setLoading(true)
    try {
      await api.stopOllama()
      await refreshStatus()
    } catch (err) {
      setError('停止失败')
    } finally {
      setLoading(false)
    }
  }, [refreshStatus])

  const restart = useCallback(async () => {
    setLoading(true)
    try {
      await api.restartOllama()
      await refreshStatus()
    } catch (err) {
      setError('重启失败')
    } finally {
      setLoading(false)
    }
  }, [refreshStatus])

  const deleteModel = useCallback(async (name: string) => {
    setLoading(true)
    try {
      await api.deleteModel(name)
      await refreshModels()
    } catch (err) {
      setError('删除模型失败')
    } finally {
      setLoading(false)
    }
  }, [refreshModels])

  useEffect(() => {
    refreshStatus()
    refreshModels()
  }, [refreshStatus, refreshModels])

  return {
    status,
    models,
    loading,
    error,
    start,
    stop,
    restart,
    deleteModel,
    refreshStatus,
    refreshModels,
  }
}
