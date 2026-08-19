<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { createInspection, fetchAgencies, fetchInspections } from '@/composables/useApi'
import { DEVICE_STATUS_LABELS, type Agency, type InspectionLog } from '@/types'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import PageHeader from '@/components/layout/PageHeader.vue'

const auth = useAuthStore()
const app = useAppStore()
const agencies = ref<Agency[]>([])
const logs = ref<InspectionLog[]>([])
const current = ref<Agency | null>(null)
const snapshot = ref(false)
const form = ref({
  safety_hygiene_score: 96,
  infant_care_score: 97,
  compliance_score: 95,
  rectification_notes: '',
})

const canInspect = computed(() =>
  auth.hasRole(['ROLE_SUPER_ADMIN', 'ROLE_TRAINING_HOST', 'ROLE_INSTITUTION_USER']),
)

const mapNodes = [
  { name: '稠城街道', left: '48%', top: '46%' },
  { name: '稠江街道', left: '42%', top: '62%' },
  { name: '江东街道', left: '64%', top: '48%' },
  { name: '北苑街道', left: '50%', top: '30%' },
  { name: '后宅街道', left: '34%', top: '28%' },
  { name: '佛堂镇', left: '44%', top: '78%' },
  { name: '苏溪镇', left: '62%', top: '22%' },
  { name: '上溪镇', left: '26%', top: '52%' },
]

async function load() {
  const [a, i] = await Promise.all([fetchAgencies(), fetchInspections()])
  agencies.value = a.data
  logs.value = i.data
  if (!current.value && agencies.value.length) current.value = agencies.value[0]
}

async function submit() {
  if (!current.value) return
  await createInspection({
    agency_id: current.value.id,
    ...form.value,
    snapshot_url: snapshot.value
      ? `https://26-yw-conf-bid-assets.softwarelink.net/snapshots/${current.value.agency_code}.jpg`
      : undefined,
  })
  snapshot.value = false
  form.value.rectification_notes = ''
  await load()
}

function selectTown(name: string) {
  current.value = agencies.value.find((a) => a.street_town === name) || current.value
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="机构督导巡查与视频归档" subtitle="远程连线 · 预置位抓拍 · 三项评分 · 整改闭环工单" />

    <section class="grid gap-4 xl:grid-cols-5">
      <article class="panel relative overflow-hidden p-4 xl:col-span-2">
        <p class="panel-header !border-0 !px-0 !pt-0">镇街点位联动</p>
        <div class="relative mt-2 h-[280px] rounded-md bg-gradient-to-br from-med-950 via-sky-950 to-nursery-950">
          <div
            v-for="n in mapNodes"
            :key="n.name"
            class="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            :style="{ left: n.left, top: n.top }"
            @click="selectTown(n.name)"
          >
            <span
              class="block h-3 w-3 rounded-full"
              :class="current?.street_town === n.name ? 'bg-sky-300 shadow-[0_0_12px_#38bdf8]' : 'bg-teal-400'"
            />
            <p class="mt-1 whitespace-nowrap text-[10px] text-slate-200">{{ n.name }}</p>
          </div>
        </div>
      </article>

      <article class="panel overflow-hidden xl:col-span-3">
        <p class="panel-header">机构列表</p>
        <div class="max-h-[280px] overflow-auto">
          <table class="min-w-full text-left text-xs">
            <thead class="text-slate-500">
              <tr>
                <th class="px-3 py-2">机构</th>
                <th class="px-3 py-2">镇街</th>
                <th class="px-3 py-2">在园</th>
                <th class="px-3 py-2">终端</th>
                <th class="px-3 py-2">上次评分</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="a in agencies"
                :key="a.id"
                class="cursor-pointer border-t border-sky-900/40 text-slate-300 hover:bg-sky-900/30"
                :class="{ 'bg-sky-900/40': current?.id === a.id }"
                @click="current = a"
              >
                <td class="px-3 py-2">{{ a.agency_name }}</td>
                <td class="px-3 py-2">{{ a.street_town }}</td>
                <td class="px-3 py-2">{{ a.enrolled_children }}</td>
                <td class="px-3 py-2">
                  <span
                    :class="
                      a.online_device_status === 'ONLINE'
                        ? 'badge-green'
                        : a.online_device_status === 'BUSY'
                          ? 'badge-yellow'
                          : 'badge-red'
                    "
                  >
                    {{ DEVICE_STATUS_LABELS[a.online_device_status] }}
                  </span>
                </td>
                <td class="px-3 py-2 font-mono">{{ a.last_inspection_score }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </section>

    <section class="grid gap-4 lg:grid-cols-2">
      <article class="panel overflow-hidden">
        <p class="panel-header">实时视讯快速调阅 · {{ current?.agency_name }}</p>
        <div class="relative h-56 bg-slate-950">
          <div class="video-scan absolute inset-0 bg-gradient-to-br from-sky-950 via-med-900 to-teal-950" />
          <p class="absolute left-3 top-3 text-xs text-sky-200">预置位 P1 · 活动室全景</p>
          <p v-if="app.flag('FEATURE_AI_BLUR_PRIVACY')" class="absolute right-3 top-3 rounded bg-black/40 px-2 py-0.5 text-[10px] text-teal-200">
            人脸打码
          </p>
          <button class="btn-primary absolute bottom-3 right-3 !py-1 text-xs" @click="snapshot = true">抓拍存档</button>
        </div>
        <p v-if="snapshot" class="px-4 py-2 text-xs text-emerald-300">已生成抓拍切片，提交评分时一并归档。</p>
      </article>

      <article class="panel p-4">
        <p class="text-sm font-semibold">巡查打分表单</p>
        <p class="mt-1 text-xs text-slate-500">{{ current?.address }} · 负责人 {{ current?.principal_name }} · {{ current?.contact_phone }}</p>
        <form class="mt-4 space-y-3" @submit.prevent="submit">
          <label class="block text-xs text-slate-400">安全卫生 <input v-model.number="form.safety_hygiene_score" type="number" min="0" max="100" class="input-dark" /></label>
          <label class="block text-xs text-slate-400">婴幼儿照护 <input v-model.number="form.infant_care_score" type="number" min="0" max="100" class="input-dark" /></label>
          <label class="block text-xs text-slate-400">合规管理 <input v-model.number="form.compliance_score" type="number" min="0" max="100" class="input-dark" /></label>
          <label class="block text-xs text-slate-400">整改意见 <textarea v-model="form.rectification_notes" rows="2" class="input-dark" /></label>
          <button class="btn-primary" :disabled="!canInspect">提交督导评分</button>
        </form>
      </article>
    </section>

    <section class="panel overflow-x-auto">
      <p class="panel-header">巡查归档</p>
      <table class="min-w-full text-left text-xs">
        <thead class="text-slate-500">
          <tr>
            <th class="px-3 py-2">时间</th>
            <th class="px-3 py-2">机构</th>
            <th class="px-3 py-2">督导员</th>
            <th class="px-3 py-2">卫生</th>
            <th class="px-3 py-2">照护</th>
            <th class="px-3 py-2">合规</th>
            <th class="px-3 py-2">综合</th>
            <th class="px-3 py-2">整改意见</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in logs" :key="row.id" class="border-t border-sky-900/40 text-slate-300">
            <td class="px-3 py-2 font-mono">{{ row.created_at }}</td>
            <td class="px-3 py-2">{{ row.agency_name }}</td>
            <td class="px-3 py-2">{{ row.inspector_name }}</td>
            <td class="px-3 py-2">{{ row.safety_hygiene_score }}</td>
            <td class="px-3 py-2">{{ row.infant_care_score }}</td>
            <td class="px-3 py-2">{{ row.compliance_score }}</td>
            <td class="px-3 py-2 font-mono text-sky-300">{{ row.overall }}</td>
            <td class="px-3 py-2 max-w-xs truncate">{{ row.rectification_notes }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>
