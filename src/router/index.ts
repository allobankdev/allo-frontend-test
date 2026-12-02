import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'rocket-list',
      component: () => import('../pages/RocketListPage.vue'),
    },
    {
      path: '/rockets/:id',
      name: 'rocket-detail',
      component: () => import('../pages/RocketDetailPage.vue'),
      props: true,
    },
  ],
});

export default router;
