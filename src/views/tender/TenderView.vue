<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { fetchTender } from '@/composables/useApi'

const tender = ref<Record<string, unknown> | null>(null)
let timer: number | null = null
const countdown = computed(() => (tender.value?.countdown || {}) as Record<string, number | boolean>)
const tech = computed(() => (Array.isArray(tender.value?.tech_points) ? tender.value?.tech_points : []) as string[])
const innov = computed(() => (Array.isArray(tender.value?.innovation) ? tender.value?.innovation : []) as string[])
const ca = computed(() => (Array.isArray(tender.value?.ca_guide) ? tender.value?.ca_guide : []) as string[])

const fallback = {
  title: '义乌市政府采购中心关于义乌市妇幼保健院托育会议系统项目的公开招标公告',
  issuer: '义乌市妇幼保健院',
  project_no: '330782260529030000008-YWCG2026055GK',
  publish_time: '2026-08-14 02:28',
  keywords:
    '义乌市妇幼保健院, 托育会议系统, 视频会议系统采购, 医疗信息化, 浙江政府采购, 330782260529030000008-YWCG2026055GK, 金华招标',
  summary:
    '义乌市妇幼保健院公开招标托育会议系统项目，预算金额62.76万元，最高限价62.76万元，接受联合体投标，中标人需在合同签订之日起30天内完成产品交货、安装、调试、验收合格并投入试运行。投标文件提交截止时间为2026年9月7日09:30。',
  budget: 627600,
  deadline: '2026-09-07 09:30:00',
  period: '合同签订之日起 30 天内交货、安装、调试、验收并投入试运行',
  tech_points: [
    '多网段低延迟音视频协同与 MCU 调度：打通医院内网、政务专网与托育机构公网，支持 1080P/4K 高清低延时交互。',
    '托育业务定制化交互套件：集成远程示教双向互动、音视频加密录制、AI 语音纪要与在线考核打分。',
    '托育机构一键连线与智能巡查：支持全市托育点位远程巡查轮询、预置位抓拍与督导闭环工单流转。',
    '极简 Serverless 高可用架构：基于 Cloudflare Workers + D1 架构，实现多租户毫秒级调度与超低运维成本。',
  ],
  innovation: [
    '未成年人隐私智能保护与动态盲水印：在多方视讯及录播回放流中集成人脸/场景隐私保护算法，并叠加不可篡改动态追溯水印。',
    '全域托育服务视讯态势感知雷达：多维度构建全市托育机构视讯连线活跃度、培训覆盖率及督导整改达成率宏观看板。',
  ],
  ca_guide: [
    '登录浙江政府采购云平台（政采云）完成供应商注册、实名认证与电子签章绑定。',
    '申领符合国密 SM2 标准的 CA 数字证书（USB Key），安装驱动与签章控件。',
    '使用 CA 对投标文件加密签章后，于 2026 年 9 月 7 日 09:30 前完成网上递交。',
    '保留签章回执与文件哈希校验码，作为电子档案不可篡改存证。',
  ],
}

async function load() {
  try {
    const res = await fetchTender()
    tender.value = res.data
  } catch {
    tender.value = { ...fallback }
  }
}

function tick() {
  const deadline = String(tender.value?.deadline || fallback.deadline)
  const end = new Date(deadline.replace(' ', 'T') + '+08:00').getTime()
  const diff = Math.max(0, end - Date.now())
  if (tender.value) {
    tender.value.countdown = {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
      expired: diff <= 0,
    }
  }
}

onMounted(async () => {
  await load()
  tick()
  timer = window.setInterval(tick, 1000)
})
onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="space-y-5">
    <div class="panel flex flex-wrap items-center justify-between gap-4 p-4">
      <div>
        <p class="label-muted">投标文件提交截止倒计时</p>
        <p class="font-mono text-2xl text-sky-300">
          {{ countdown.days ?? 0 }}天
          {{ String(countdown.hours ?? 0).padStart(2, '0') }}:{{ String(countdown.minutes ?? 0).padStart(2, '0') }}:{{
            String(countdown.seconds ?? 0).padStart(2, '0')
          }}
        </p>
      </div>
      <div class="text-right">
        <p class="text-xs text-slate-400">采购预算 / 最高限价</p>
        <p class="stat-value">¥{{ Number(tender?.budget || 627600).toLocaleString() }}</p>
        <p class="text-xs text-slate-500">{{ tender?.period || fallback.period }}</p>
      </div>
    </div>

    <section class="grid gap-3 md:grid-cols-2">
      <article class="panel p-4 md:col-span-2">
        <p class="label-muted">1. 标题</p>
        <p class="mt-2 text-sm leading-relaxed text-slate-200">{{ tender?.title }}</p>
      </article>
      <article class="panel p-4">
        <p class="label-muted">2. 项目发包方</p>
        <p class="mt-2 text-sm text-slate-200">{{ tender?.issuer }}</p>
      </article>
      <article class="panel p-4">
        <p class="label-muted">3. 项目编号</p>
        <p class="mt-2 font-mono text-sm text-sky-300">{{ tender?.project_no }}</p>
      </article>
      <article class="panel p-4">
        <p class="label-muted">4. 项目发布时间</p>
        <p class="mt-2 text-sm text-slate-200">{{ tender?.publish_time }}</p>
      </article>
      <article class="panel p-4">
        <p class="label-muted">5. 关键词</p>
        <p class="mt-2 text-sm leading-relaxed text-slate-200">{{ tender?.keywords }}</p>
      </article>
      <article class="panel p-4 md:col-span-2">
        <p class="label-muted">6. 摘要</p>
        <p class="mt-2 text-sm leading-relaxed text-slate-200">{{ tender?.summary }}</p>
      </article>
      <article class="panel p-4">
        <p class="label-muted">7. 技术要点</p>
        <ul class="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-slate-200">
          <li v-for="(t, i) in tech" :key="i">{{ t }}</li>
        </ul>
      </article>
      <article class="panel p-4">
        <p class="label-muted">8. 技术创新性</p>
        <ul class="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-slate-200">
          <li v-for="(t, i) in innov" :key="i">{{ t }}</li>
        </ul>
      </article>
    </section>

    <section class="panel p-4">
      <p class="label-muted">政采云平台线上投标及 CA 认证指引</p>
      <ol class="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-200">
        <li v-for="(t, i) in ca" :key="i">{{ t }}</li>
      </ol>
      <div class="mt-4 flex flex-wrap gap-2">
        <a class="btn-gold" href="https://www.zcygov.cn/" target="_blank" rel="noopener noreferrer">进入政采云平台</a>
        <a class="btn-ghost" href="/tender">下载招标文件（演示）</a>
      </div>
    </section>
  </div>
</template>
