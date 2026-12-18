import { createRouter, createWebHistory } from 'vue-router'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'rocket-list', component: () => import('@/pages/index.vue') },
    {
      path: '/rockets/:id',
      name: 'rocket-detail',
      component: () => import('@/pages/rockets/[id].vue'),
      props: true,
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})