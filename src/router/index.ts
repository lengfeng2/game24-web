import { createRouter, createWebHistory } from 'vue-router'
import StartPage from '@/views/StartPage.vue'
import LevelSelectPage from '@/views/LevelSelectPage.vue'
import GamePage from '@/views/GamePage.vue'
import ResultPage from '@/views/ResultPage.vue'

const routes = [
  {
    path: '/',
    name: 'start',
    component: StartPage
  },
  {
    path: '/levels',
    name: 'levels',
    component: LevelSelectPage
  },
  {
    path: '/game',
    name: 'game',
    component: GamePage
  },
  {
    path: '/result',
    name: 'result',
    component: ResultPage
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
