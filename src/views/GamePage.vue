<template>
  <div class="page-container" v-if="gameStore.currentLevelData">
    <div class="game-header">
      <div class="game-info">
        <div class="info-item">
          <span class="info-icon">⏱️</span>
          <span class="info-value" :class="{ warning: gameStore.timeLeft <= 10 }">
            {{ gameStore.timeLeft }}秒
          </span>
        </div>
        <div class="info-item">
          <span class="info-icon">✅</span>
          <span class="info-value">
            {{ gameStore.foundDifferences }} / {{ gameStore.totalDifferences }}
          </span>
        </div>
        <div class="info-item">
          <span class="info-icon">❌</span>
          <span class="info-value">{{ gameStore.wrongClicks }}</span>
        </div>
        <div class="info-item">
          <span class="info-icon">💡</span>
          <span class="info-value">
            {{ gameStore.totalHints - gameStore.hintsUsed }} / {{ gameStore.totalHints }}
          </span>
        </div>
      </div>
      <div class="game-controls">
        <button 
          class="btn-icon" 
          @click="useHint"
          :disabled="!gameStore.isPlaying || gameStore.hintsUsed >= gameStore.totalHints || allDifferencesFound"
        >
          💡 提示
        </button>
        <button class="btn-icon" @click="togglePause" v-if="gameStore.isPlaying">
          {{ gameStore.isPaused ? '▶️ 继续' : '⏸️ 暂停' }}
        </button>
        <button class="btn-icon" @click="restartGame">
          🔄 重新开始
        </button>
        <button class="btn-icon" @click="goBack">
          🏠 返回
        </button>
      </div>
    </div>
    
    <div class="game-container" v-if="!gameStore.isPaused">
      <div 
        class="game-image" 
        ref="leftImageRef"
        @click="handleLeftClick"
        @mouseenter="isLeftHovered = true"
        @mouseleave="isLeftHovered = false"
      >
        <div class="find-count">
          已找到: {{ gameStore.foundDifferences }} / {{ gameStore.totalDifferences }}
        </div>
        <div 
          v-for="diff in foundDifferences" 
          :key="'left-' + diff.id"
          class="found-marker"
          :style="{ left: diff.x + 'px', top: diff.y + 'px' }"
        ></div>
        <div 
          v-for="(click, index) in wrongClicks.left" 
          :key="'left-wrong-' + index"
          class="wrong-click"
          :style="{ left: click.x + 'px', top: click.y + 'px' }"
        ></div>
        <div 
          v-if="hintDifference"
          class="hint-marker"
          :style="{ left: hintDifference.x + 'px', top: hintDifference.y + 'px' }"
        ></div>
      </div>
      
      <div 
        class="game-image" 
        ref="rightImageRef"
        @click="handleRightClick"
        @mouseenter="isRightHovered = true"
        @mouseleave="isRightHovered = false"
      >
        <div class="find-count">
          已找到: {{ gameStore.foundDifferences }} / {{ gameStore.totalDifferences }}
        </div>
        <div 
          v-for="diff in foundDifferences" 
          :key="'right-' + diff.id"
          class="found-marker"
          :style="{ left: diff.x + 'px', top: diff.y + 'px' }"
        ></div>
        <div 
          v-for="(click, index) in wrongClicks.right" 
          :key="'right-wrong-' + index"
          class="wrong-click"
          :style="{ left: click.x + 'px', top: click.y + 'px' }"
        ></div>
        <div 
          v-if="hintDifference"
          class="hint-marker"
          :style="{ left: hintDifference.x + 'px', top: hintDifference.y + 'px' }"
        ></div>
      </div>
    </div>
    
    <div v-if="gameStore.isPaused" class="overlay" @click.self="resumeGame">
      <div class="pause-menu">
        <h2 class="pause-title">游戏暂停</h2>
        <div class="pause-buttons">
          <button class="btn-primary" @click="resumeGame">
            继续游戏
          </button>
          <button class="btn-secondary" @click="restartGame">
            重新开始
          </button>
          <button class="btn-secondary" @click="goBack">
            返回关卡选择
          </button>
        </div>
      </div>
    </div>
    
    <div v-if="!gameStore.isPlaying && !gameStarted && !gameEnded" class="overlay">
      <div class="pause-menu">
        <h2 class="pause-title">{{ gameStore.currentLevelData?.name }}</h2>
        <p style="color: #666; margin-bottom: 20px;">
          找出图片中的 7 处不同<br>
          时间限制: {{ gameStore.currentLevelData?.timeLimit }}秒
        </p>
        <div class="pause-buttons">
          <button class="btn-primary" @click="startGame">
            开始游戏
          </button>
          <button class="btn-secondary" @click="goBack">
            返回关卡选择
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import { Application, Graphics, Text } from 'pixi.js'
import type { Difference } from '@/types/game'

const router = useRouter()
const gameStore = useGameStore()

const leftImageRef = ref<HTMLElement | null>(null)
const rightImageRef = ref<HTMLElement | null>(null)
const leftApp = ref<Application | null>(null)
const rightApp = ref<Application | null>(null)
const gameStarted = ref(false)
const gameEnded = ref(false)
const isLeftHovered = ref(false)
const isRightHovered = ref(false)
const hintDifference = ref<Difference | null>(null)
const wrongClicks = ref<{ left: { x: number; y: number }[]; right: { x: number; y: number }[] }>({
  left: [],
  right: []
})
const timerInterval = ref<number | null>(null)
const isClicking = ref(false)

const foundDifferences = computed(() => {
  const allDiffs = gameStore.currentLevelData?.differences || []
  const foundIds = gameStore.foundDifferenceIds || []
  return allDiffs.filter(diff => foundIds.includes(diff.id))
})

const unfoundDifferences = computed(() => {
  const allDiffs = gameStore.currentLevelData?.differences || []
  const foundIds = gameStore.foundDifferenceIds || []
  return allDiffs.filter(diff => !foundIds.includes(diff.id))
})

const allDifferencesFound = computed(() => {
  return gameStore.foundDifferences >= gameStore.totalDifferences
})

const initPixiApp = async () => {
  if (!leftImageRef.value || !rightImageRef.value) return
  
  const width = 550
  const height = 600
  
  leftApp.value = new Application()
  await leftApp.value.init({ width, height, background: 0xf0f0f0 })
  leftImageRef.value.appendChild(leftApp.value.canvas as unknown as Node)
  
  rightApp.value = new Application()
  await rightApp.value.init({ width, height, background: 0xf0f0f0 })
  rightImageRef.value.appendChild(rightApp.value.canvas as unknown as Node)
  
  await drawGameScenes()
}

const drawGameScenes = async () => {
  if (!leftApp.value || !rightApp.value) return
  
  const levelData = gameStore.currentLevelData
  if (!levelData) return
  
  drawScene(leftApp.value, false, levelData.differences)
  drawScene(rightApp.value, true, levelData.differences)
}

const drawScene = (app: Application, hasDifferences: boolean, differences: Omit<Difference, 'found'>[]) => {
  const stage = app.stage
  stage.removeChildren()
  
  const bg = new Graphics()
  bg.rect(0, 0, app.screen.width, app.screen.height)
  bg.fill(0x87CEEB)
  stage.addChild(bg)
  
  const ground = new Graphics()
  ground.rect(0, 450, app.screen.width, 150)
  ground.fill(0x90EE90)
  stage.addChild(ground)
  
  const sun = new Graphics()
  sun.circle(480, 80, 40)
  sun.fill(0xFFD700)
  stage.addChild(sun)
  
  if (!hasDifferences) {
    const sunRays = new Graphics()
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4
      sunRays.moveTo(480 + Math.cos(angle) * 50, 80 + Math.sin(angle) * 50)
      sunRays.lineTo(480 + Math.cos(angle) * 65, 80 + Math.sin(angle) * 65)
    }
    sunRays.stroke({ width: 4, color: 0xFFD700 })
    stage.addChild(sunRays)
  }
  
  drawCloud(stage, 100, 60, hasDifferences ? 0 : 1)
  drawCloud(stage, 300, 100, hasDifferences ? 1 : 0)
  drawCloud(stage, 450, 40, 0)
  
  drawHouse(stage, 150, 280, hasDifferences ? 1 : 0)
  drawHouse(stage, 350, 300, hasDifferences ? 0 : 1)
  
  drawTree(stage, 80, 380, hasDifferences ? 1 : 0)
  drawTree(stage, 480, 360, hasDifferences ? 0 : 1)
  if (hasDifferences) {
    drawTree(stage, 280, 400, 1)
  }
  
  drawFlowers(stage, 120, 500, hasDifferences ? 0 : 1)
  drawFlowers(stage, 400, 480, hasDifferences ? 1 : 0)
  
  drawBird(stage, 200, 120, hasDifferences ? 1 : 0)
  drawBird(stage, 380, 90, hasDifferences ? 0 : 1)
}

const drawCloud = (stage: any, x: number, y: number, type: number) => {
  const cloud = new Graphics()
  const color = type === 0 ? 0xFFFFFF : 0xFFFF00
  
  cloud.circle(x, y, 30)
  cloud.circle(x + 35, y - 10, 25)
  cloud.circle(x + 70, y, 30)
  cloud.circle(x + 35, y + 10, 25)
  cloud.fill(color)
  stage.addChild(cloud)
}

const drawHouse = (stage: any, x: number, y: number, type: number) => {
  const house = new Graphics()
  
  house.rect(x, y, 100, 100)
  house.fill(type === 0 ? 0x8B4513 : 0x654321)
  stage.addChild(house)
  
  const roof = new Graphics()
  roof.moveTo(x - 10, y)
  roof.lineTo(x + 50, y - 60)
  roof.lineTo(x + 110, y)
  roof.fill(type === 0 ? 0xFF0000 : 0x00FF00)
  stage.addChild(roof)
  
  const door = new Graphics()
  door.rect(x + 40, y + 55, 30, 45)
  door.fill(type === 0 ? 0x654321 : 0x8B4513)
  stage.addChild(door)
  
  const doorKnob = new Graphics()
  doorKnob.circle(x + 65, y + 80, 4)
  doorKnob.fill(0xFFD700)
  stage.addChild(doorKnob)
  
  const window = new Graphics()
  window.rect(x + 15, y + 25, 25, 25)
  window.fill(0x87CEEB)
  window.stroke({ width: 3, color: type === 0 ? 0x654321 : 0x8B4513 })
  stage.addChild(window)
  
  if (type === 1) {
    const window2 = new Graphics()
    window2.rect(x + 60, y + 25, 25, 25)
    window2.fill(0x87CEEB)
    window2.stroke({ width: 3, color: 0x8B4513 })
    stage.addChild(window2)
  }
}

const drawTree = (stage: any, x: number, y: number, type: number) => {
  const trunk = new Graphics()
  trunk.rect(x - 8, y, 16, 50)
  trunk.fill(type === 0 ? 0x8B4513 : 0x654321)
  stage.addChild(trunk)
  
  const leaves = new Graphics()
  const leafColor = type === 0 ? 0x228B22 : 0x006400
  
  leaves.circle(x, y - 30, 35)
  leaves.circle(x - 20, y - 15, 25)
  leaves.circle(x + 20, y - 15, 25)
  leaves.fill(leafColor)
  stage.addChild(leaves)
}

const drawFlowers = (stage: any, x: number, y: number, type: number) => {
  const colors = type === 0 ? [0xFF69B4, 0xFFD700, 0xFF6347] : [0x9370DB, 0x00CED1, 0xFF4500]
  
  for (let i = 0; i < 5; i++) {
    const flowerX = x + i * 20
    const stem = new Graphics()
    stem.moveTo(flowerX, y)
    stem.lineTo(flowerX, y - 25)
    stem.stroke({ width: 2, color: 0x228B22 })
    stage.addChild(stem)
    
    const flower = new Graphics()
    flower.circle(flowerX, y - 30, 8)
    flower.fill(colors[i % colors.length])
    stage.addChild(flower)
    
    const center = new Graphics()
    center.circle(flowerX, y - 30, 3)
    center.fill(0xFFD700)
    stage.addChild(center)
  }
}

const drawBird = (stage: any, x: number, y: number, type: number) => {
  const bird = new Graphics()
  const color = type === 0 ? 0x000000 : 0xFF0000
  
  bird.arc(x - 10, y, 8, Math.PI, 0)
  bird.arc(x + 10, y, 8, Math.PI, 0)
  bird.stroke({ width: 3, color })
  stage.addChild(bird)
}

const startGame = () => {
  gameStore.startGame()
  gameStarted.value = true
  
  timerInterval.value = window.setInterval(() => {
    if (!gameStore.isPaused) {
      gameStore.updateTime()
      
      if (gameStore.timeLeft <= 0) {
        endGame(false)
      }
    }
  }, 1000)
}

const togglePause = () => {
  if (gameStore.isPaused) {
    gameStore.resumeGame()
  } else {
    gameStore.pauseGame()
  }
}

const resumeGame = () => {
  gameStore.resumeGame()
}

const restartGame = () => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
  }
  gameStore.resetGame()
  gameStarted.value = false
  gameEnded.value = false
  wrongClicks.value = { left: [], right: [] }
  hintDifference.value = null
}

const goBack = () => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
  }
  router.push('/levels')
}

const getRelativePosition = (event: MouseEvent, container: HTMLElement) => {
  const rect = container.getBoundingClientRect()
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  }
}

const checkDifference = (x: number, y: number): Omit<Difference, 'found'> | null => {
  const levelData = gameStore.currentLevelData
  if (!levelData) return null
  
  for (const diff of unfoundDifferences.value) {
    const distance = Math.sqrt(Math.pow(x - diff.x, 2) + Math.pow(y - diff.y, 2))
    if (distance <= diff.radius) {
      return diff
    }
  }
  
  return null
}

const handleLeftClick = (event: MouseEvent) => {
  if (isClicking.value) return
  if (!gameStore.isPlaying || gameStore.isPaused || allDifferencesFound.value) return
  if (!leftImageRef.value) return
  
  isClicking.value = true
  
  const pos = getRelativePosition(event, leftImageRef.value)
  const diff = checkDifference(pos.x, pos.y)
  
  if (diff) {
    gameStore.findDifference(diff.id)
    
    if (allDifferencesFound.value) {
      endGame(true)
    }
  } else {
    gameStore.wrongClick()
    wrongClicks.value.left.push(pos)
    
    setTimeout(() => {
      wrongClicks.value.left.shift()
    }, 500)
    
    if (gameStore.timeLeft <= 0) {
      endGame(false)
    }
  }
  
  setTimeout(() => {
    isClicking.value = false
  }, 200)
}

const handleRightClick = (event: MouseEvent) => {
  if (isClicking.value) return
  if (!gameStore.isPlaying || gameStore.isPaused || allDifferencesFound.value) return
  if (!rightImageRef.value) return
  
  isClicking.value = true
  
  const pos = getRelativePosition(event, rightImageRef.value)
  const diff = checkDifference(pos.x, pos.y)
  
  if (diff) {
    gameStore.findDifference(diff.id)
    
    if (allDifferencesFound.value) {
      endGame(true)
    }
  } else {
    gameStore.wrongClick()
    wrongClicks.value.right.push(pos)
    
    setTimeout(() => {
      wrongClicks.value.right.shift()
    }, 500)
    
    if (gameStore.timeLeft <= 0) {
      endGame(false)
    }
  }
  
  setTimeout(() => {
    isClicking.value = false
  }, 200)
}

const useHint = () => {
  if (gameStore.hintsUsed >= gameStore.totalHints || allDifferencesFound.value) return
  if (unfoundDifferences.value.length === 0) return
  
  gameStore.useHint()
  
  const randomIndex = Math.floor(Math.random() * unfoundDifferences.value.length)
  hintDifference.value = unfoundDifferences.value[randomIndex]
  
  setTimeout(() => {
    hintDifference.value = null
  }, 3000)
}

const endGame = (success: boolean) => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
  }
  
  gameEnded.value = true
  
  if (success) {
    gameStore.completeLevel()
    router.push({
      path: '/result',
      query: { success: 'true' }
    })
  } else {
    router.push({
      path: '/result',
      query: { success: 'false' }
    })
  }
}

watch(allDifferencesFound, (newVal) => {
  if (newVal && gameStore.isPlaying) {
    endGame(true)
  }
})

onMounted(async () => {
  if (!gameStore.currentLevelData) {
    router.push('/levels')
    return
  }
  
  await initPixiApp()
})

onUnmounted(() => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
  }
  
  if (leftApp.value) {
    leftApp.value.destroy()
  }
  if (rightApp.value) {
    rightApp.value.destroy()
  }
})
</script>
