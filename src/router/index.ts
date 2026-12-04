import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/index.vue'),
    },
    {
      path: '/rockets/:id',
      name: 'rocket-detail',
      component: () => import('@/pages/rockets/[id].vue'),
    },
  ],
})

export default router
