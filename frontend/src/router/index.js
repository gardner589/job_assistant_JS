import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';

const routes = [
  { path: '/', component: HomeView },
  { path: '/resumes', component: () => import('../views/ResumesView.vue') },
  { path: '/analyze', component: () => import('../views/AnalyzeView.vue') },
  { path: '/applications', component: () => import('../views/ApplicationsView.vue') },
  { path: '/applications/:id', component: () => import('../views/ApplicationDetailView.vue') },
  { path: '/logs', component: () => import('../views/LogsView.vue') },
];

export default createRouter({
  history: createWebHistory(),
  routes,
});
