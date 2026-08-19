<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { createConference, fetchConferences, fetchRooms } from '@/composables/useApi'
import { CONF_STATUS_LABELS, CONF_TYPE_LABELS, ROOM_STATUS_LABELS, type Conference, type Room } from '@/types'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import PageHeader from '@/components/layout/PageHeader.vue'

const auth = useAuthStore()
const app = useAppStore()
const list = ref<Conference[]>([])
const rooms = ref<Room[]>([])
const status = ref('')
const confType = ref('')
const layout = ref<1 | 4 | 9>(4)
const micOn = ref(true)
const camOn = ref(true)
const hostMuted = ref(false)
const showScore = ref(false)
const showCreate = ref(false)
const drawing = ref(false)
const scoreForm = ref({ care: 92, hygiene: 90, interaction: 88, note: '' })
const form = ref({
  title: '',
  conf_type: 'SKILL_TRAINING',
  room_id: 'r-02',
  scheduled_start: '2026-08-20 09:00:00',
  scheduled_end: '2026-08-20 11:00:00',
  max_participants: 50,
})

const panes = computed(() => {
  const names = [
    '妇保院示教主会场 · 丁主任',
    '稠江未来社区托育园',
    '江东阳光小贝托育中心',
    '北苑童心乐托育中心',
    '佛堂古镇托育示范所',
    '稠城巾帼托育园',
    '后宅爱心托育园',
    '上溪阳光托育点',
    '苏溪蓓蕾托育中心',
  ]
  return names.slice(0, layout.value).map((name, i) => ({
    name,
    host: i === 0,
    speaking: i === 0 && !hostMuted.value,
  }))
})

const live = computed(() => list.value.find((c) => c.status === 'RUNNING') || list.value[0])
const canHost = computed(() => auth.hasRole(['ROLE_SUPER_ADMIN', 'ROLE_TRAINING_HOST']))

async function load() {
  const [c, r] = await Promise.all([
    fetchConferences({ status: status.value, type: confType.value, pageSize: 20 }),
    fetchRooms().catch(() => ({ data: [] as Room[] })),
  ])
  list.value = c.data
  rooms.value = r.data
}

async function create() {
  await createConference(form.value)
  showCreate.value = false
  await load()
}

function onBoard(e: MouseEvent) {
  const canvas = e.currentTarget as HTMLCanvasElement
  const ctx = canvas.getContext('2d')
  if (!ctx || !drawing.value) return
  const rect = canvas.getBoundingClientRect()
  ctx.strokeStyle = '#38bdf8'
  ctx.lineWidth = 2
  ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top)
  ctx.stroke()
}

function startDraw(e: MouseEvent) {
  drawing.value = true
  const canvas = e.currentTarget as HTMLCanvasElement
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const rect = canvas.getBoundingClientRect()
  ctx.beginPath()
  ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top)
}

function gridClass() {
  if (layout.value === 1) return 'grid-cols-1'
  if (layout.value === 4) return 'grid-cols-2'
  return 'grid-cols-3'
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <PageHeader title="会议调度与房间控制台" subtitle="SIP/WebRTC 终端 · 主控静音 · 分屏布局 · 一键入会 · MCU 节点调度" />

    <section class="grid gap-4 xl:grid-cols-5">
      <article class="panel overflow-hidden xl:col-span-3">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-sky-800/60 px-4 py-3">
          <div>
            <p class="text-sm font-semibold">{{ live?.title || '暂无进行中会议' }}</p>
            <p class="text-[11px] text-slate-500">
              {{ live?.conf_no }} · MCU {{ live?.mcu_node || 'MCU-NODE-ZHEJIANG-01' }} · 在会 {{ live?.current_participants || 0 }} 人
            </p>
          </div>
          <div class="flex flex-wrap gap-1">
            <button class="btn-ghost !py-1 text-xs" :class="{ 'ring-1 ring-sky-400': layout === 1 }" @click="layout = 1">1 分屏</button>
            <button class="btn-ghost !py-1 text-xs" :class="{ 'ring-1 ring-sky-400': layout === 4 }" @click="layout = 4">4 分屏</button>
            <button class="btn-ghost !py-1 text-xs" :class="{ 'ring-1 ring-sky-400': layout === 9 }" @click="layout = 9">9 分屏</button>
          </div>
        </div>
        <div class="relative grid gap-1 bg-med-950 p-1" :class="gridClass()">
          <div
            v-for="(p, i) in panes"
            :key="p.name"
            class="video-scan relative min-h-[140px] overflow-hidden rounded bg-gradient-to-br from-sky-950 via-med-900 to-nursery-950"
            :class="{ 'min-h-[280px]': layout === 1 }"
          >
            <div class="absolute inset-0 opacity-40" :style="{ background: `radial-gradient(circle at ${30 + i * 8}% ${40 + i * 4}%, #0ea5e9, transparent 50%)` }" />
            <div v-if="app.flag('FEATURE_AI_BLUR_PRIVACY')" class="absolute right-2 top-8 rounded bg-black/40 px-1.5 py-0.5 text-[10px] text-sky-200">AI 隐私打码</div>
            <div
              v-if="app.flag('FEATURE_DYNAMIC_WATERMARK')"
              class="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] text-sky-200/30"
            >
              {{ auth.displayName }} · {{ auth.user?.username }} · {{ new Date().toLocaleString('zh-CN') }}
            </div>
            <div class="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px]">
              <span class="rounded bg-black/50 px-1.5 py-0.5 text-slate-100">{{ p.name }}</span>
              <span v-if="p.speaking" class="rounded bg-emerald-500/30 px-1.5 py-0.5 text-emerald-200">发言中</span>
            </div>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 p-3">
          <button class="btn-ghost text-xs" @click="micOn = !micOn">麦克风 {{ micOn ? '开' : '关' }}</button>
          <button class="btn-ghost text-xs" @click="camOn = !camOn">摄像头 {{ camOn ? '开' : '关' }}</button>
          <button v-if="canHost" class="btn-ghost text-xs" @click="hostMuted = !hostMuted">
            主控{{ hostMuted ? '解除静音' : '全员静音' }}
          </button>
          <button class="btn-primary text-xs" @click="showScore = true">随堂考评打分</button>
        </div>
      </article>

      <article class="panel p-3 xl:col-span-2">
        <p class="panel-header !px-1 !pt-1">双向电子白板</p>
        <canvas
          class="mt-2 h-[280px] w-full cursor-crosshair rounded bg-slate-950"
          width="640"
          height="280"
          @mousedown="startDraw"
          @mousemove="onBoard"
          @mouseup="drawing = false"
          @mouseleave="drawing = false"
        />
        <p class="mt-2 text-[11px] text-slate-500">示教端可在白板上标注急救按压节奏、体位与消毒流程要点。</p>
      </article>
    </section>

    <section class="panel overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-sky-800/60 px-4 py-3">
        <p class="text-sm font-semibold">会议室预约与终端资产</p>
        <div class="flex flex-wrap gap-2">
          <select v-model="status" class="input-dark !mt-0 w-28" @change="load">
            <option value="">全部状态</option>
            <option value="SCHEDULED">已预约</option>
            <option value="RUNNING">进行中</option>
            <option value="FINISHED">已结束</option>
          </select>
          <select v-model="confType" class="input-dark !mt-0 w-32" @change="load">
            <option value="">全部类型</option>
            <option value="SKILL_TRAINING">技能示教</option>
            <option value="EXPERT_SEMINAR">专家研讨</option>
            <option value="SUPERVISION_INSPECTION">督导巡查</option>
            <option value="EMERGENCY_DISPATCH">应急会商</option>
          </select>
          <button v-if="canHost" class="btn-primary !py-1 text-xs" @click="showCreate = true">预约会议</button>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="min-w-full text-left text-xs">
          <thead class="text-slate-500">
            <tr>
              <th class="px-3 py-2">会议号</th>
              <th class="px-3 py-2">主题</th>
              <th class="px-3 py-2">类型</th>
              <th class="px-3 py-2">主持</th>
              <th class="px-3 py-2">房间 / SIP</th>
              <th class="px-3 py-2">开始</th>
              <th class="px-3 py-2">状态</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in list" :key="row.id" class="border-t border-sky-900/40 text-slate-300">
              <td class="px-3 py-2 font-mono">{{ row.conf_no }}</td>
              <td class="px-3 py-2">{{ row.title }}</td>
              <td class="px-3 py-2">{{ CONF_TYPE_LABELS[row.conf_type] || row.conf_type }}</td>
              <td class="px-3 py-2">{{ row.host_name }}</td>
              <td class="px-3 py-2">{{ row.room_name || row.room_id }} · {{ row.sip_uri }}</td>
              <td class="px-3 py-2 font-mono">{{ row.scheduled_start }}</td>
              <td class="px-3 py-2">
                <span :class="row.status === 'RUNNING' ? 'badge-green' : row.status === 'SCHEDULED' ? 'badge-blue' : 'badge-yellow'">
                  {{ CONF_STATUS_LABELS[row.status] || row.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="grid gap-2 border-t border-sky-900/40 p-3 sm:grid-cols-3">
        <div v-for="r in rooms" :key="r.id" class="rounded border border-sky-900/50 px-3 py-2 text-xs">
          <p class="text-slate-200">{{ r.room_name }}</p>
          <p class="mt-1 text-slate-500">{{ r.room_code }} · {{ r.location }} · {{ r.capacity }} 座</p>
          <p class="mt-1">
            <span :class="r.status === 'OCCUPIED' ? 'badge-yellow' : 'badge-green'">{{ ROOM_STATUS_LABELS[r.status] }}</span>
            <span class="ml-2 font-mono text-slate-500">{{ r.sip_uri }}</span>
          </p>
        </div>
      </div>
    </section>

    <div v-if="showScore" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form class="panel w-full max-w-md space-y-3 p-5" @submit.prevent="showScore = false">
        <p class="text-sm font-semibold">随堂保育技能考评</p>
        <label class="block text-xs text-slate-400">照护操作 <input v-model.number="scoreForm.care" type="number" min="0" max="100" class="input-dark" /></label>
        <label class="block text-xs text-slate-400">卫生消毒 <input v-model.number="scoreForm.hygiene" type="number" min="0" max="100" class="input-dark" /></label>
        <label class="block text-xs text-slate-400">家园互动 <input v-model.number="scoreForm.interaction" type="number" min="0" max="100" class="input-dark" /></label>
        <label class="block text-xs text-slate-400">评语 <textarea v-model="scoreForm.note" class="input-dark" rows="2" /></label>
        <div class="flex justify-end gap-2">
          <button type="button" class="btn-ghost" @click="showScore = false">取消</button>
          <button type="submit" class="btn-primary">提交评分</button>
        </div>
      </form>
    </div>

    <div v-if="showCreate" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form class="panel w-full max-w-md space-y-3 p-5" @submit.prevent="create">
        <p class="text-sm font-semibold">预约会议并分配 MCU 节点</p>
        <label class="block text-xs text-slate-400">主题 <input v-model="form.title" required class="input-dark" /></label>
        <label class="block text-xs text-slate-400">
          类型
          <select v-model="form.conf_type" class="input-dark">
            <option value="SKILL_TRAINING">技能示教</option>
            <option value="EXPERT_SEMINAR">专家研讨</option>
            <option value="SUPERVISION_INSPECTION">督导巡查</option>
            <option value="EMERGENCY_DISPATCH">应急会商</option>
          </select>
        </label>
        <label class="block text-xs text-slate-400">
          会议室
          <select v-model="form.room_id" class="input-dark">
            <option v-for="r in rooms" :key="r.id" :value="r.id">{{ r.room_name }}</option>
          </select>
        </label>
        <label class="block text-xs text-slate-400">开始 <input v-model="form.scheduled_start" class="input-dark" /></label>
        <label class="block text-xs text-slate-400">结束 <input v-model="form.scheduled_end" class="input-dark" /></label>
        <div class="flex justify-end gap-2">
          <button type="button" class="btn-ghost" @click="showCreate = false">取消</button>
          <button type="submit" class="btn-primary">创建预约</button>
        </div>
      </form>
    </div>
  </div>
</template>
