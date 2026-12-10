import { createRouter, createWebHistory } from 'vue-router'
import RocketDetailView from '@/pages/rockets/[id].vue'
import RocketListView from '@/pages/index.vue'
import NotFoundView from '@/pages/[...path].vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'rocket-list',
      component: RocketListView,
    },
    {
      path: '/rockets/:id',
      name: 'rocket-detail',
      component: RocketDetailView,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
    },
  ],
})

export default router
