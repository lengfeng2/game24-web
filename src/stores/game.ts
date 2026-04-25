import { defineStore } from 'pinia'
import type { Level, Difference, GameState } from '@/types/game'

const levels: Level[] = [
  {
    id: 1,
    name: '第一关',
    image: 'scene1',
    timeLimit: 60,
    differences: [
      { id: 1, x: 100, y: 100, radius: 30 },
      { id: 2, x: 250, y: 150, radius: 25 },
      { id: 3, x: 400, y: 200, radius: 35 },
      { id: 4, x: 150, y: 300, radius: 28 },
      { id: 5, x: 350, y: 350, radius: 32 },
      { id: 6, x: 200, y: 450, radius: 26 },
      { id: 7, x: 450, y: 400, radius: 30 }
    ],
    unlocked: true,
    completed: false
  },
  {
    id: 2,
    name: '第二关',
    image: 'scene2',
    timeLimit: 55,
    differences: [
      { id: 1, x: 120, y: 120, radius: 28 },
      { id: 2, x: 280, y: 180, radius: 32 },
      { id: 3, x: 420, y: 220, radius: 26 },
      { id: 4, x: 180, y: 320, radius: 30 },
      { id: 5, x: 380, y: 380, radius: 34 },
      { id: 6, x: 220, y: 480, radius: 28 },
      { id: 7, x: 480, y: 420, radius: 32 }
    ],
    unlocked: false,
    completed: false
  },
  {
    id: 3,
    name: '第三关',
    image: 'scene3',
    timeLimit: 50,
    differences: [
      { id: 1, x: 140, y: 140, radius: 30 },
      { id: 2, x: 300, y: 200, radius: 28 },
      { id: 3, x: 440, y: 240, radius: 32 },
      { id: 4, x: 200, y: 340, radius: 26 },
      { id: 5, x: 400, y: 400, radius: 30 },
      { id: 6, x: 240, y: 500, radius: 34 },
      { id: 7, x: 500, y: 440, radius: 28 }
    ],
    unlocked: false,
    completed: false
  }
]

export const useGameStore = defineStore('game', {
  state: (): GameState & { levels: Level[] } => ({
    currentLevel: null,
    timeLeft: 60,
    foundDifferences: 0,
    foundDifferenceIds: [],
    wrongClicks: 0,
    hintsUsed: 0,
    totalHints: 3,
    isPlaying: false,
    isPaused: false,
    levels: levels
  }),

  getters: {
    totalDifferences: (state) => {
      if (state.currentLevel === null) return 0
      const level = state.levels.find(l => l.id === state.currentLevel)
      return level?.differences.length || 0
    },
    currentLevelData: (state) => {
      if (state.currentLevel === null) return null
      return state.levels.find(l => l.id === state.currentLevel) || null
    }
  },

  actions: {
    selectLevel(levelId: number) {
      const level = this.levels.find(l => l.id === levelId)
      if (level && level.unlocked) {
        this.currentLevel = levelId
        this.timeLeft = level.timeLimit
        this.foundDifferences = 0
        this.foundDifferenceIds = []
        this.wrongClicks = 0
        this.hintsUsed = 0
        this.isPlaying = false
        this.isPaused = false
      }
    },

    startGame() {
      this.isPlaying = true
      this.isPaused = false
    },

    pauseGame() {
      this.isPaused = true
    },

    resumeGame() {
      this.isPaused = false
    },

    updateTime() {
      if (this.isPlaying && !this.isPaused && this.timeLeft > 0) {
        this.timeLeft--
      }
    },

    findDifference(diffId: number) {
      if (!this.foundDifferenceIds.includes(diffId)) {
        this.foundDifferenceIds.push(diffId)
        this.foundDifferences = this.foundDifferenceIds.length
      }
    },

    isDifferenceFound(diffId: number): boolean {
      return this.foundDifferenceIds.includes(diffId)
    },

    wrongClick() {
      this.wrongClicks++
      const penalty = 2
      if (this.timeLeft > penalty) {
        this.timeLeft -= penalty
      } else {
        this.timeLeft = 0
      }
    },

    useHint() {
      if (this.hintsUsed < this.totalHints) {
        this.hintsUsed++
      }
    },

    completeLevel() {
      if (this.currentLevel === null) return
      
      const level = this.levels.find(l => l.id === this.currentLevel)
      if (level) {
        level.completed = true
      }
      
      const nextLevel = this.levels.find(l => l.id === (this.currentLevel || 0) + 1)
      if (nextLevel) {
        nextLevel.unlocked = true
      }
      
      this.isPlaying = false
    },

    resetGame() {
      if (this.currentLevel === null) return
      
      const level = this.levels.find(l => l.id === this.currentLevel)
      if (level) {
        this.timeLeft = level.timeLimit
        this.foundDifferences = 0
        this.foundDifferenceIds = []
        this.wrongClicks = 0
        this.hintsUsed = 0
        this.isPlaying = false
        this.isPaused = false
      }
    }
  }
})
