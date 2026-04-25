export interface Difference {
  id: number
  x: number
  y: number
  radius: number
  found: boolean
}

export interface Level {
  id: number
  name: string
  image: string
  timeLimit: number
  differences: Omit<Difference, 'found'>[]
  unlocked: boolean
  completed: boolean
}

export interface GameState {
  currentLevel: number | null
  timeLeft: number
  foundDifferences: number
  foundDifferenceIds: number[]
  wrongClicks: number
  hintsUsed: number
  totalHints: number
  isPlaying: boolean
  isPaused: boolean
}
