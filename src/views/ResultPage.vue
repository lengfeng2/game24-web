<template>
  <div class="page-container">
    <div class="card result-container">
      <div class="result-icon">
        {{ isSuccess ? '🎉' : '😢' }}
      </div>
      
      <h1 class="result-title" :class="{ success: isSuccess, failed: !isSuccess }">
        {{ isSuccess ? '恭喜通关！' : '游戏结束' }}
      </h1>
      
      <p class="subtitle">
        {{ isSuccess 
          ? '太棒了！你成功找出了所有差异！' 
          : '时间用完了，下次再努力吧！' }}
      </p>
      
      <div class="result-stats">
        <div class="stat-item">
          <div class="stat-value">{{ gameStore.foundDifferences }} / {{ gameStore.totalDifferences }}</div>
          <div class="stat-label">找到差异</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ gameStore.timeLeft }}秒</div>
          <div class="stat-label">剩余时间</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ gameStore.wrongClicks }}</div>
          <div class="stat-label">错误点击</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ gameStore.hintsUsed }}</div>
          <div class="stat-label">使用提示</div>
        </div>
      </div>
      
      <div class="result-buttons">
        <button class="btn-primary" @click="restartLevel">
          再玩一次
        </button>
        
        <button 
          v-if="isSuccess && hasNextLevel" 
          class="btn-primary" 
          @click="nextLevel"
        >
          下一关
        </button>
        
        <button class="btn-secondary" @click="goToLevels">
          关卡选择
        </button>
        
        <button class="btn-secondary" @click="goHome">
          返回主页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const route = useRoute()
const gameStore = useGameStore()

const isSuccess = computed(() => {
  return route.query.success === 'true'
})

const hasNextLevel = computed(() => {
  if (!gameStore.currentLevel) return false
  const currentIndex = gameStore.levels.findIndex(l => l.id === gameStore.currentLevel)
  return currentIndex >= 0 && currentIndex < gameStore.levels.length - 1
})

const restartLevel = () => {
  gameStore.resetGame()
  router.push('/game')
}

const nextLevel = () => {
  if (!gameStore.currentLevel) return
  const currentIndex = gameStore.levels.findIndex(l => l.id === gameStore.currentLevel)
  if (currentIndex >= 0 && currentIndex < gameStore.levels.length - 1) {
    const nextLevelData = gameStore.levels[currentIndex + 1]
    gameStore.selectLevel(nextLevelData.id)
    router.push('/game')
  }
}

const goToLevels = () => {
  router.push('/levels')
}

const goHome = () => {
  router.push('/')
}
</script>
