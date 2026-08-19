<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { fetchConferences } from '@/composables/useApi'
import { CONF_TYPE_LABELS, type Conference } from '@/types'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import PageHeader from '@/components/layout/PageHeader.vue'

const auth = useAuthStore()
const app = useAppStore()
const list = ref<Conference[]>([])
const current = ref<Conference | null>(null)
const clock = ref('')
let timer: number | null = null

const vodList = computed(() => list.value.filter((c) => c.record_playback_url))
const watermark = computed(
  () => `${auth.displayName} · ${auth.user?.username || ''} · ${clock.value}`,
)

async function load() {
  const res = await fetchConferences({ pageSize: 30 })
  list.value = res.data
  current.value = vodList.value[0] || null
}

onMounted(async () => {
  await load()
  clock.value = new Date().toLocaleString('zh-CN')
  timer = window.setInterval(() => {
    clock.value = new Date().toLocaleString('zh-CN')
  }, 1000)
})
onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="托育远程示教与录播点播中心" subtitle="加密切片点播 · 动态盲水印 · 未成年人隐私打码 · 随堂考评归档" />

    <section class="grid gap-4 xl:grid-cols-5">
      <article class="panel overflow-hidden xl:col-span-3">
        <div class="relative aspect-video bg-slate-950">
          <div class="video-scan absolute inset-0 bg-gradient-to-br from-sky-950 via-med-900 to-nursery-950" />
          <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p class="text-sm text-sky-200">{{ current?.title || '请选择课件' }}</p>
            <p class="mt-2 font-mono text-xs text-slate-500">{{ current?.record_playback_url }}</p>
            <p class="mt-4 rounded-full border border-sky-500/40 px-3 py-1 text-[11px] text-sky-200">1080P 加密 HLS 切片 · AES-128</p>
          </div>
          <div
            v-if="app.flag('FEATURE_DYNAMIC_WATERMARK')"
            class="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <p
              class="absolute left-8 top-16 rotate-[-18deg] text-xs tracking-widest text-sky-100/25"
              style="text-shadow: 0 0 8px rgba(0,0,0,.4)"
            >
              {{ watermark }}
            </p>
            <p class="absolute bottom-10 right-10 rotate-[-18deg] text-xs text-sky-100/20">{{ watermark }}</p>
          </div>
          <div v-if="app.flag('FEATURE_AI_BLUR_PRIVACY')" class="absolute right-3 top-3 rounded bg-black/50 px-2 py-1 text-[10px] text-teal-200">
            未成年人面部打码已启用
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-slate-400">
          <span>{{ CONF_TYPE_LABELS[current?.conf_type || ''] || '示教课件' }} · 主讲 {{ current?.host_name }}</span>
          <span>观看人：{{ auth.displayName }} / {{ auth.user?.id }}</span>
        </div>
      </article>

      <article class="panel overflow-hidden xl:col-span-2">
        <p class="panel-header">课件库</p>
        <ul class="max-h-[420px] divide-y divide-sky-900/50 overflow-auto">
          <li
            v-for="item in vodList"
            :key="item.id"
            class="cursor-pointer px-4 py-3 text-sm hover:bg-sky-900/30"
            :class="{ 'bg-sky-900/40': current?.id === item.id }"
            @click="current = item"
          >
            <p class="text-slate-100">{{ item.title }}</p>
            <p class="mt-1 text-[11px] text-slate-500">{{ item.conf_no }} · {{ item.scheduled_start }}</p>
          </li>
        </ul>
      </article>
    </section>
  </div>
</template>
