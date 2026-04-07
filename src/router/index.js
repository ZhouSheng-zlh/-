import { createRouter, createWebHashHistory } from 'vue-router'
import DashboardView from '../views/DashboardView.vue'
import LoginView from '../views/LoginView.vue'

const STORAGE_TOKEN_KEY = 'mianshi111_token'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'login', component: LoginView },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: DashboardView,
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach((to) => {
  const token = localStorage.getItem(STORAGE_TOKEN_KEY) || ''
  const isAuthed = Boolean(token)
  if (to.meta?.requiresAuth && !isAuthed) return { name: 'login' }
})

export default router
