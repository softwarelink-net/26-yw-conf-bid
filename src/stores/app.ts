import { defineStore } from 'pinia'
import { ref } from 'vue'
import { fetchConfigs, updateConfig } from '@/composables/useApi'
import type { Agency, SystemConfig } from '@/types'

export const useAppStore = defineStore(
  'app',
  () => {
    const sidebarCollapsed = ref(false)
    const configs = ref<SystemConfig[]>([])
    const runningCount = ref(1)
    const onlineAgencies = ref(5)
    const mcuLoad = ref(43.8)
    const agencies = ref<Agency[]>([])
    const ticker = ref('全市托育机构视讯轮巡中 · 未成年人隐私打码已启用 · 动态盲水印已叠加')

    function toggleSidebar() {
      sidebarCollapsed.value = !sidebarCollapsed.value
    }

    function flag(key: string, fallback = true) {
      const hit = configs.value.find((c) => c.config_key === key)
      if (!hit) return fallback
      return hit.config_value === 'true'
    }

    async function loadConfigs() {
      try {
        const res = await fetchConfigs()
        configs.value = res.data || []
      } catch {
        configs.value = [
          { config_key: 'FEATURE_AI_BLUR_PRIVACY', config_value: 'true', category: 'FEATURE_FLAG' },
          { config_key: 'FEATURE_DYNAMIC_WATERMARK', config_value: 'true', category: 'SECURITY' },
        ]
      }
    }

    async function setFlag(key: string, value: boolean) {
      await updateConfig(key, value ? 'true' : 'false')
      await loadConfigs()
    }

    return {
      sidebarCollapsed,
      configs,
      runningCount,
      onlineAgencies,
      mcuLoad,
      agencies,
      ticker,
      toggleSidebar,
      flag,
      loadConfigs,
      setFlag,
    }
  },
  { persist: { pick: ['sidebarCollapsed'] } },
)
