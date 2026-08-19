import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ALL_ROLES } from '@/types'

const SITE_TITLE = '2026义乌市妇幼保健院托育会议系统采购公开招标公告'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: '/login',
      component: () => import('@/layouts/AuthLayout.vue'),
      meta: { requiresAuth: false },
      children: [
        {
          path: '',
          name: 'login',
          component: () => import('@/views/auth/LoginView.vue'),
          meta: { requiresAuth: false, title: '身份认证' },
        },
      ],
    },
    {
      path: '/tender',
      component: () => import('@/layouts/AuthLayout.vue'),
      meta: { requiresAuth: false },
      children: [
        {
          path: '',
          name: 'tender',
          component: () => import('@/views/tender/TenderView.vue'),
          meta: { requiresAuth: false, title: '招标公告' },
        },
      ],
    },
    {
      path: '/',
      component: () => import('@/layouts/MainLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'dashboard',
          component: () => import('@/views/dashboard/DashboardView.vue'),
          meta: { title: '全市托育视讯全景态势', roles: ALL_ROLES },
        },
        {
          path: 'conference',
          name: 'conference',
          component: () => import('@/views/conference/ConferenceView.vue'),
          meta: {
            title: '会议调度与房间控制台',
            roles: ALL_ROLES,
          },
        },
        {
          path: 'training',
          name: 'training',
          component: () => import('@/views/training/TrainingView.vue'),
          meta: {
            title: '远程示教与录播点播',
            roles: ['ROLE_SUPER_ADMIN', 'ROLE_TRAINING_HOST', 'ROLE_INSTITUTION_USER'],
          },
        },
        {
          path: 'supervision',
          name: 'supervision',
          component: () => import('@/views/supervision/SupervisionView.vue'),
          meta: {
            title: '机构督导巡查与整改',
            roles: ALL_ROLES,
          },
        },
        {
          path: 'system',
          name: 'system',
          component: () => import('@/views/system/SystemGovernance.vue'),
          meta: { title: '系统总控与信创审计', roles: ['ROLE_SUPER_ADMIN'] },
        },
        {
          path: '403',
          name: 'forbidden',
          component: () => import('@/views/system/ForbiddenView.vue'),
          meta: { title: '无权访问', requiresAuth: true },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  const requiresAuth = to.matched.some((r) => r.meta.requiresAuth !== false) && to.meta.requiresAuth !== false
  const publicPage = to.meta.requiresAuth === false || to.matched.some((r) => r.meta.requiresAuth === false)

  if (to.name === 'tender' || to.path === '/tender') {
    return next()
  }

  if (!auth.isAuthenticated && requiresAuth && !publicPage) {
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }

  if (auth.isAuthenticated && to.name === 'login') {
    return next({ name: 'dashboard' })
  }

  const roles = to.meta.roles as string[] | undefined
  if (roles && auth.isAuthenticated && !auth.hasRole(roles)) {
    return next({ name: 'forbidden' })
  }

  return next()
})

router.afterEach((to) => {
  const page = (to.meta.title as string) || ''
  document.title = page ? `${page} · ${SITE_TITLE}` : SITE_TITLE
})

export default router
