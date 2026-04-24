import { createRouter, createWebHistory } from 'vue-router'
import { ROUTE_NAMES } from './route-names'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      component: () => import('@/app/layouts/AppLayout.vue'),
      children: [
        {
          path: '',
          name: ROUTE_NAMES.home,
          component: () => import('@/pages/home/ui/HomePage.vue'),
          meta: {
            title: 'Dashboard',
          },
        },
        {
          path: 'about',
          name: ROUTE_NAMES.about,
          component: () => import('@/pages/about/ui/AboutPage.vue'),
          meta: {
            title: 'About',
          },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: ROUTE_NAMES.notFound,
      component: () => import('@/pages/not-found/ui/NotFoundPage.vue'),
      meta: {
        title: 'Not Found',
      },
    },
  ],
})

router.afterEach((to) => {
  const pageTitle = typeof to.meta.title === 'string' ? to.meta.title : 'TaskFlow'
  document.title = `${pageTitle} | TaskFlow`
})

export default router
