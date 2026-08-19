<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const isTender = computed(() => route.name === 'tender')
</script>

<template>
  <div
    class="relative flex min-h-[calc(100vh-40px)] items-center justify-center overflow-hidden bg-gradient-to-br from-med-950 via-nursery-950 to-sky-950 px-4 py-10"
  >
    <div
      class="pointer-events-none absolute inset-0 opacity-40"
      style="background: radial-gradient(circle at 18% 18%, #0284c7, transparent 42%), radial-gradient(circle at 82% 8%, #0d9488, transparent 34%)"
    />
    <div class="relative w-full" :class="isTender ? 'max-w-5xl' : 'max-w-md'">
      <div class="mb-8 text-center">
        <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-sky-400/50 bg-med-800 text-sky-200">
          <span class="text-lg font-bold">托</span>
        </div>
        <h1 class="text-xl font-semibold tracking-wide text-slate-100">义乌市妇幼保健院</h1>
        <p class="mt-1 text-sm text-sky-200/80">托育会议综合管控平台 · 330782260529030000008-YWCG2026055GK</p>
        <div class="mt-3 flex justify-center gap-4 text-xs">
          <RouterLink to="/login" class="text-sky-300 hover:text-white">登录控制台</RouterLink>
          <RouterLink to="/tender" class="text-teal-300 hover:text-teal-100">招标公告公示</RouterLink>
        </div>
      </div>
      <RouterView />
    </div>
  </div>
</template>
