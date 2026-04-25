<template>
  <div class="page-container">
    <div class="card">
      <h1 class="title">选择关卡</h1>
      <p class="subtitle">选择一个关卡开始游戏</p>
      
      <div class="level-grid">
        <button 
          v-for="level in gameStore.levels" 
          :key="level.id"
          class="level-card"
          :class="{ locked: !level.unlocked, completed: level.completed }"
          @click="selectLevel(level)"
          :disabled="!level.unlocked"
        >
          <div class="level-icon">
            <span v-if="level.completed">✅</span>
            <span v-else-if="level.unlocked">🎯</span>
            <span v-else>🔒</span>
          </div>
          <div class="level-name">{{ level.name }}</div>
          <div class="level-time">
            {{ level.unlocked ? `时间限制: ${level.timeLimit}秒` : '未解锁' }}
          </div>
        </button>
      </div>
      
      <div style="text-align: center; margin-top: 30px;">
        <button class="btn-secondary" @click="goBack">
          返回主页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import type { Level } from '@/types/game'

const router = useRouter()
const gameStore = useGameStore()

const selectLevel = (level: Level) => {
  if (!level.unlocked) return
  
  gameStore.selectLevel(level.id)
  router.push('/game')
}

const goBack = () => {
  router.push('/')
}
</script>
