import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'RocketList',
    component: () => import('../views/RocketListView.vue'),
  },
  {
    path: '/rockets/:id',
    name: 'RocketDetail',
    component: () => import('../views/RocketDetailView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
