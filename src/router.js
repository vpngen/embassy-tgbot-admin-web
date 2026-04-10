import { createRouter, createWebHistory } from 'vue-router'
import FlowEditor from './views/FlowEditor.vue'
import DecisionsEditor from './views/DecisionsEditor.vue'
import MinistryEditor from './views/MinistryEditor.vue'
import Login from './views/Login.vue'
import api from './api.js'

const routes = [
  { path: '/login', name: 'login', component: Login, meta: { public: true } },
  { path: '/', redirect: '/flows/main' },
  { path: '/flows/:id', name: 'flow', component: FlowEditor, props: true },
  { path: '/decisions', name: 'decisions', component: DecisionsEditor },
  { path: '/ministry', name: 'ministry', component: MinistryEditor },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  if (!to.meta.public && !api.isAuthenticated()) {
    return { name: 'login' }
  }
})

export default router
