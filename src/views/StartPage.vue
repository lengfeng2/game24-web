<template>
  <div class="page-container">
    <div class="card">
      <h1 class="title">找不同</h1>
      <p class="subtitle">在两张图片中找出7处不同，挑战你的眼力！</p>
      
      <div style="text-align: center; margin: 40px 0;">
        <div style="font-size: 80px; margin-bottom: 20px;">🔍</div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 30px;">
          <div style="text-align: center; padding: 15px;">
            <div style="font-size: 32px; margin-bottom: 8px;">⏱️</div>
            <div style="font-size: 14px; color: #666;">限时挑战</div>
          </div>
          <div style="text-align: center; padding: 15px;">
            <div style="font-size: 32px; margin-bottom: 8px;">💡</div>
            <div style="font-size: 14px; color: #666;">提示道具</div>
          </div>
          <div style="text-align: center; padding: 15px;">
            <div style="font-size: 32px; margin-bottom: 8px;">🏆</div>
            <div style="font-size: 14px; color: #666;">多关卡</div>
          </div>
        </div>
      </div>
      
      <div style="text-align: center;">
        <button class="btn-primary" @click="startGame">
          开始游戏
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const gameStore = useGameStore()

const startGame = () => {
  router.push('/levels')
}
</script>
