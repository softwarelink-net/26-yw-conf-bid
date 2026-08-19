<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterView, RouterLink, useRoute, useRouter } from 'vue-router'
import {
  ChartBarIcon,
  VideoCameraIcon,
  AcademicCapIcon,
  ShieldCheckIcon,
  Cog6ToothIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowRightOnRectangleIcon,
  SignalIcon,
  CpuChipIcon,
} from '@heroicons/vue/24/outline'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { DEMO_USERS, fetchAgencies, fetchDashboard } from '@/composables/useApi'
import { ALL_ROLES } from '@/types'

const auth = useAuthStore()
const app = useAppStore()
const route = useRoute()
const router = useRouter()
const switching = ref(false)

const navItems = [
  { name: 'dashboard', label: '视讯全景态势', icon: ChartBarIcon, roles: ALL_ROLES },
  { name: 'conference', label: '会议调度中心', icon: VideoCameraIcon, roles: ALL_ROLES },
  {
    name: 'training',
    label: '远程示教点播',
    icon: AcademicCapIcon,
    roles: ['ROLE_SUPER_ADMIN', 'ROLE_TRAINING_HOST', 'ROLE_INSTITUTION_USER'],
  },
  { name: 'supervision', label: '督导巡查整改', icon: ShieldCheckIcon, roles: ALL_ROLES },
  { name: 'system', label: '系统总控', icon: Cog6ToothIcon, roles: ['ROLE_SUPER_ADMIN'] },
]

const visibleNav = computed(() => navItems.filter((item) => auth.hasRole(item.roles)))

const breadcrumbs = computed(() => {
  const crumbs: { label: string; to: string | null }[] = [{ label: '首页', to: '/' }]
  if (route.name && route.name !== 'dashboard') {
    crumbs.push({ label: (route.meta.title as string) || String(route.name), to: null })
  }
  return crumbs
})

function logout() {
  auth.logout()
  router.push({ name: 'login' })
}

async function switchDemo(username: string) {
  const demo = DEMO_USERS.find((u) => u.username === username)
  if (!demo) return
  switching.value = true
  try {
    await auth.login(demo.username, demo.password)
    if (route.meta.roles && !auth.hasRole(route.meta.roles as string[])) {
      await router.push({ name: 'dashboard' })
    }
  } finally {
    switching.value = false
  }
}

onMounted(async () => {
  void app.loadConfigs()
  try {
    const [ag, dash] = await Promise.all([fetchAgencies(), fetchDashboard()])
    app.agencies = ag.data || []
    const k = (dash.data.kpis || {}) as Record<string, number>
    app.runningCount = k.running || 0
    app.onlineAgencies = k.onlineAgencies || 0
    app.mcuLoad = k.mcuLoad || 0
    app.ticker = `进行中会议 ${k.running || 0} · 在线托育点 ${k.onlineAgencies || 0} · MCU 负载 ${k.mcuLoad || 0}% · 在园婴幼儿 ${k.enrolled || 0} 人`
  } catch {
    /* fallback ticker already set */
  }
})
</script>

<template>
  <div class="flex min-h-[calc(100vh-40px)]">
    <aside
      :class="[
        'sticky top-0 h-[calc(100vh-40px)] shrink-0 border-r border-sky-900/70 bg-med-900/95 transition-all duration-200',
        app.sidebarCollapsed ? 'w-[72px]' : 'w-60',
      ]"
    >
      <div class="flex h-14 items-center justify-between border-b border-sky-900/70 px-3">
        <div v-if="!app.sidebarCollapsed" class="min-w-0">
          <p class="truncate text-sm font-semibold text-sky-300">义乌托育视讯平台</p>
          <p class="truncate text-[10px] text-slate-500">YWCG2026055GK</p>
        </div>
        <button class="btn-ghost !p-1.5" :title="app.sidebarCollapsed ? '展开' : '收起'" @click="app.toggleSidebar()">
          <ChevronRightIcon v-if="app.sidebarCollapsed" class="h-4 w-4" />
          <ChevronLeftIcon v-else class="h-4 w-4" />
        </button>
      </div>

      <nav class="space-y-1 overflow-y-auto p-2" style="max-height: calc(100vh - 220px)">
        <RouterLink
          v-for="item in visibleNav"
          :key="item.name"
          :to="{ name: item.name }"
          class="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-slate-300 transition hover:bg-sky-900/50 hover:text-white"
          :class="{ 'bg-sky-600/20 text-sky-200 ring-1 ring-sky-400/30': route.name === item.name }"
        >
          <component :is="item.icon" class="h-4 w-4 shrink-0" />
          <span v-if="!app.sidebarCollapsed">{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="absolute bottom-0 left-0 right-0 border-t border-sky-900/70 p-3">
        <div v-if="!app.sidebarCollapsed" class="mb-2 truncate text-xs text-slate-400">
          {{ auth.roleLabel }}
        </div>
        <button class="btn-ghost w-full !justify-start" @click="logout">
          <ArrowRightOnRectangleIcon class="h-4 w-4" />
          <span v-if="!app.sidebarCollapsed">退出登录</span>
        </button>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <div class="overflow-hidden border-b border-teal-500/20 bg-teal-500/10 px-4 py-1 text-[11px] text-teal-200">
        <div class="marquee-track flex w-max gap-16 whitespace-nowrap">
          <span>{{ app.ticker }} · 1080P/4K MCU 调度中 · 未成年人隐私智能打码已接入</span>
          <span>{{ app.ticker }} · 1080P/4K MCU 调度中 · 未成年人隐私智能打码已接入</span>
        </div>
      </div>
      <header
        class="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-sky-900/70 bg-med-950/80 px-4 backdrop-blur"
      >
        <nav class="flex min-w-0 items-center gap-2 text-sm text-slate-400">
          <template v-for="(c, i) in breadcrumbs" :key="i">
            <RouterLink v-if="c.to" :to="c.to" class="hover:text-sky-300">{{ c.label }}</RouterLink>
            <span v-else class="truncate text-slate-200">{{ c.label }}</span>
            <span v-if="i < breadcrumbs.length - 1" class="text-slate-600">/</span>
          </template>
        </nav>
        <div class="flex items-center gap-3 text-xs">
          <div class="hidden items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-emerald-200 lg:flex">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            进行中 {{ app.runningCount }}
          </div>
          <div class="hidden items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-1 text-sky-200 lg:flex">
            <SignalIcon class="h-3.5 w-3.5" />
            在线点位 {{ app.onlineAgencies }}
          </div>
          <div class="hidden items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-2 py-1 text-teal-200 xl:flex">
            <CpuChipIcon class="h-3.5 w-3.5" />
            MCU {{ app.mcuLoad }}%
          </div>
          <label class="hidden items-center gap-2 xl:flex">
            <span class="text-slate-500">角色</span>
            <select
              class="rounded border-sky-900 bg-med-950 py-1 text-xs text-slate-200"
              :value="auth.user?.username"
              :disabled="switching"
              @change="switchDemo(($event.target as HTMLSelectElement).value)"
            >
              <option v-for="d in DEMO_USERS" :key="d.username" :value="d.username">
                {{ d.full_name }}
              </option>
            </select>
          </label>
          <span class="rounded bg-sky-900/60 px-2 py-1 text-[10px] text-sky-200">{{ auth.roleLabel }}</span>
          <div class="text-right">
            <p class="font-medium text-slate-200">{{ auth.displayName }}</p>
            <p class="max-w-[180px] truncate text-slate-500">{{ auth.user?.org_name }}</p>
          </div>
        </div>
      </header>

      <main class="flex-1 overflow-auto p-4 md:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
