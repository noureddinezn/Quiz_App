import { createRouter, createWebHashHistory  } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import Home from '../views/Home.vue';
import Quiz from '../views/Quiz.vue';
import Result from '../views/Result.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Home',
    component: Home,
  },
  {
    path: '/quiz',
    name: 'Quiz',
    component: Quiz,
  },
  {
    path: '/result',
    name: 'Result',
    component: Result,
  },
];

const router = createRouter({
  history: createWebHashHistory (import.meta.env.BASE_URL),
  routes,
});

export default router;
