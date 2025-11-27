import { useState, useCallback, useEffect } from 'react'
import * as api from '../services/wailsApi'
import type { Config } from '../types'

export function useConfig() {
  const [config, setConfig] = useState<Config | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadConfig = useCallback(async () => {
    setLoading(true)
    try {
      const cfg = await api.getConfig()
      setConfig(cfg)
    } catch {
      setError('加载配置失败')
    } finally {
      setLoading(false)
    }
  }, [])

  const saveConfig = useCallback(async (newConfig: Config) => {
    setLoading(true)
    try {
      await api.saveConfig(newConfig)
      setConfig(newConfig)
    } catch {
      setError('保存配置失败')
    } finally {
      setLoading(false)
    }
  }, [])

  const setAutoStart = useCallback(async (enabled: boolean) => {
    try {
      await api.setAutoStart(enabled)
      if (config) {
        setConfig({ ...config, autoStart: enabled })
      }
    } catch {
      setError('设置自启动失败')
    }
  }, [config])

  useEffect(() => {
    loadConfig()
  }, [loadConfig])

  return {
    config,
    loading,
    error,
    loadConfig,
    saveConfig,
    setAutoStart,
  }
}
