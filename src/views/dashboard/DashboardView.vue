<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, ref } from 'vue'
import type { EChartsCoreOption } from 'echarts/core'
import { fetchDashboard } from '@/composables/useApi'
import { useAppStore } from '@/stores/app'

const BaseChart = defineAsyncComponent(() => import('@/components/charts/BaseChart.vue'))
const app = useAppStore()
const dash = ref<Record<string, unknown> | null>(null)
const loading = ref(true)

const kpis = computed(() => (dash.value?.kpis || {}) as Record<string, number>)
const heatmap = computed(
  () =>
    (dash.value?.heatmap || []) as Array<{
      name: string
      left: string
      top: string
      score: number
      children: number
      status: string
    }>,
)
const notices = computed(
  () =>
    (dash.value?.notices || []) as Array<{
      id: string
      kind: string
      title: string
      host: string
      time: string
    }>,
)
const trend = computed(() => (dash.value?.trend || []) as Array<{ d: string; trainees: number; minutes: number }>)
const radar = computed(() => (dash.value?.radar || []) as Array<{ name: string; value: number }>)

const lineOption = computed<EChartsCoreOption>(() => ({
  backgroundColor: 'transparent',
  tooltip: { trigger: 'axis' },
  legend: { data: ['培训人次', '会议时长(分)'], textStyle: { color: '#94a3b8' }, top: 0 },
  grid: { left: 40, right: 16, top: 32, bottom: 24 },
  xAxis: { type: 'category', data: trend.value.map((d) => d.d), axisLabel: { color: '#64748b' } },
  yAxis: { type: 'value', axisLabel: { color: '#64748b' }, splitLine: { lineStyle: { color: '#0c4a6e' } } },
  series: [
    {
      name: '培训人次',
      type: 'line',
      data: trend.value.map((d) => d.trainees),
      smooth: true,
      areaStyle: { color: 'rgba(14, 165, 233, 0.16)' },
      itemStyle: { color: '#38bdf8' },
    },
    {
      name: '会议时长(分)',
      type: 'line',
      data: trend.value.map((d) => d.minutes),
      smooth: true,
      itemStyle: { color: '#2dd4bf' },
    },
  ],
}))

const radarOption = computed<EChartsCoreOption>(() => ({
  backgroundColor: 'transparent',
  radar: {
    indicator: radar.value.map((d) => ({ name: d.name, max: 100 })),
    splitLine: { lineStyle: { color: '#0e7490' } },
    splitArea: { areaStyle: { color: ['rgba(8,47,73,0.4)', 'rgba(12,74,110,0.25)'] } },
    axisName: { color: '#94a3b8', fontSize: 11 },
  },
  series: [
    {
      type: 'radar',
      data: [{ value: radar.value.map((d) => d.value), name: '合规雷达' }],
      areaStyle: { color: 'rgba(45, 212, 191, 0.25)' },
      lineStyle: { color: '#2dd4bf' },
      itemStyle: { color: '#5eead4' },
    },
  ],
}))

function heatSize(score: number) {
  return `${Math.max(12, Math.min(34, (score - 88) * 2.2))}px`
}

async function load() {
  loading.value = true
  try {
    const res = await fetchDashboard()
    dash.value = res.data
    const k = (res.data.kpis || {}) as Record<string, number>
    app.runningCount = k.running || 0
    app.onlineAgencies = k.onlineAgencies || 0
    app.mcuLoad = k.mcuLoad || 0
  } finally {
    loading.value = false
  }
}

async function toggle(key: string) {
  try {
    await app.setFlag(key, !app.flag(key))
    await load()
  } catch (e) {
    window.alert(e instanceof Error ? e.message : '无权调整 Feature Flag')
  }
}

onMounted(async () => {
  await app.loadConfigs()
  await load()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-semibold text-slate-100">义乌市托育视讯全景态势大屏</h1>
        <p class="mt-1 text-sm text-slate-400">镇街热力 · 培训覆盖人次 · 巡检合规雷达 · MCU 调度负载</p>
      </div>
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <button class="btn-ghost" @click="toggle('FEATURE_AI_BLUR_PRIVACY')">
          隐私打码：{{ app.flag('FEATURE_AI_BLUR_PRIVACY') ? '开' : '关' }}
        </button>
        <button class="btn-ghost" @click="toggle('FEATURE_DYNAMIC_WATERMARK')">
          动态水印：{{ app.flag('FEATURE_DYNAMIC_WATERMARK') ? '开' : '关' }}
        </button>
      </div>
    </div>

    <section class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <article class="panel p-4">
        <p class="label-muted">进行中会议</p>
        <p class="stat-value mt-1">{{ kpis.running || 0 }}</p>
        <p class="mt-1 text-xs text-slate-500">预约 {{ kpis.scheduled || 0 }} · 已结束 {{ kpis.finished || 0 }}</p>
      </article>
      <article class="panel p-4">
        <p class="label-muted">在线托育点 / 接入率</p>
        <p class="stat-value mt-1">{{ kpis.onlineAgencies || 0 }}</p>
        <p class="mt-1 text-xs text-slate-500">接入率 {{ kpis.coverage || 0 }}% · 离线 {{ kpis.offlineAgencies || 0 }}</p>
      </article>
      <article class="panel p-4">
        <p class="label-muted">MCU 负载</p>
        <p class="mt-1 font-mono text-2xl font-semibold text-teal-300">{{ kpis.mcuLoad || 0 }}%</p>
        <p class="mt-1 text-xs text-slate-500">并发互动 {{ kpis.liveParticipants || 0 }} 路 · 占用会议室 {{ kpis.occupiedRooms || 0 }}</p>
      </article>
      <article class="panel p-4">
        <p class="label-muted">巡检均分 / 在园人数</p>
        <p class="stat-value mt-1">{{ kpis.avgScore || 0 }}</p>
        <p class="mt-1 text-xs text-slate-500">在园婴幼儿 {{ kpis.enrolled || 0 }} 人 · 机构 {{ kpis.agencyTotal || 0 }} 家</p>
      </article>
    </section>

    <section class="grid gap-4 xl:grid-cols-5">
      <article class="panel relative overflow-hidden p-4 xl:col-span-3">
        <p class="panel-header !border-0 !px-0 !pt-0">义乌市镇街托育机构接入热力分布</p>
        <div class="relative mt-2 h-[360px] rounded-md bg-gradient-to-br from-med-950 via-sky-950 to-nursery-950">
          <div class="absolute inset-8 rounded-[42%] border border-sky-800/40" />
          <div class="absolute inset-16 rounded-[42%] border border-sky-800/20" />
          <p class="absolute left-1/2 top-3 -translate-x-1/2 text-[10px] tracking-[0.4em] text-sky-300/60">YIWU · 330782</p>
          <div
            v-for="n in heatmap"
            :key="n.name"
            class="absolute -translate-x-1/2 -translate-y-1/2 cursor-default"
            :style="{ left: n.left, top: n.top }"
          >
            <span
              class="block rounded-full"
              :class="
                n.status === 'OFFLINE'
                  ? 'bg-rose-500 shadow-[0_0_16px_#f43f5e]'
                  : n.status === 'BUSY'
                    ? 'bg-amber-400 shadow-[0_0_12px_#fbbf24]'
                    : 'bg-emerald-400 shadow-[0_0_12px_#34d399]'
              "
              :style="{ width: heatSize(n.score), height: heatSize(n.score) }"
            />
            <p class="mt-1 whitespace-nowrap text-[10px] text-slate-200">{{ n.name }} · {{ n.score }}分</p>
          </div>
        </div>
      </article>

      <article class="panel p-4 xl:col-span-2">
        <p class="panel-header !border-0 !px-0 !pt-0">巡检合规评分雷达</p>
        <div class="h-[340px]"><BaseChart :option="radarOption" /></div>
      </article>
    </section>

    <section class="grid gap-4 lg:grid-cols-2">
      <article class="panel p-4">
        <p class="panel-header !border-0 !px-0 !pt-0">培训人次与会议时长走势</p>
        <div class="h-[240px]"><BaseChart :option="lineOption" /></div>
      </article>
      <article class="panel overflow-hidden">
        <p class="panel-header">实时滚动 · 会议预约与督导通知</p>
        <div class="max-h-56 space-y-2 overflow-auto p-3">
          <div
            v-for="n in notices"
            :key="n.id"
            class="rounded-md border px-3 py-2 text-xs"
            :class="
              n.kind === 'LIVE'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : n.kind === 'INSPECTION'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  : 'border-sky-500/40 bg-sky-500/10 text-sky-200'
            "
          >
            <p class="font-medium">{{ n.kind === 'LIVE' ? '进行中' : n.kind === 'INSPECTION' ? '督导' : '预约' }} · {{ n.title }}</p>
            <p class="mt-1 text-slate-300">{{ n.host }} · {{ n.time }}</p>
          </div>
        </div>
      </article>
    </section>
    <p v-if="loading" class="text-center text-xs text-slate-500">态势数据刷新中…</p>
  </div>
</template>
