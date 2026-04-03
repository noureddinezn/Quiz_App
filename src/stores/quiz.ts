import { defineStore } from 'pinia';

type GameStatus = 'idle' | 'playing' | 'won' | 'lost' | 'gameover';

type LevelKey = 1 | 2 | 3;

export const useQuizStore = defineStore('quiz', {
  state: () => ({
    status: 'idle' as GameStatus,
    resultMessage: '',
    score: 0,
    level: 1 as LevelKey,
    timer: 300, // 5 Minutes
    category: null as number | null,
    amount: 5, // 5 Questions per level
    levelScores: {
      1: 0,
      2: 0,
      3: 0,
    } as Record<LevelKey, number>,
  }),
  getters: {
    formattedTimer: (state) => {
      const minutes = Math.floor(state.timer / 60)
        .toString()
        .padStart(2, '0');
      const seconds = (state.timer % 60).toString().padStart(2, '0');
      return `${minutes}:${seconds}`;
    },
    maxScore: (state) => state.amount * 20, // 5 * 20 = 100
    globalMaxScore: () => 300, // Total for 3 levels
    currentLevelScore: (state) => state.levelScores[state.level],
    currentLevelThreshold: (state) => {
      const thresholds: Record<number, number> = { 1: 40, 2: 60, 3: 80 };
      return thresholds[state.level] || 0;
    },
    difficulty: (state) => {
      const map: Record<number, 'easy' | 'medium' | 'hard'> = {
        1: 'easy',
        2: 'medium',
        3: 'hard',
      };
      return map[state.level] || 'easy';
    },
  },
  actions: {
    resetGame() {
      this.status = 'idle';
      this.resultMessage = '';
      this.score = 0;
      this.level = 1;
      this.timer = 300;
      this.levelScores = { 1: 0, 2: 0, 3: 0 };
    },
    setCategory(category: number | null) {
      this.category = category;
    },
    startGame() {
      this.status = 'playing';
    },
    addCorrectAnswer() {
      const points = 20; // 20 points per question
      this.score += points;
      this.levelScores[this.level] += points;
    },
    nextLevel() {
      if (this.level < 3) {
        this.level = (this.level + 1) as LevelKey;
      }
    },
    decrementTimer() {
      if (this.status !== 'playing') return;

      if (this.timer <= 0) {
        this.status = 'gameover';
        this.resultMessage = 'GAME OVER : Temps écoulé !';
        return;
      }

      this.timer -= 1;

      if (this.timer === 0) {
        this.status = 'gameover';
        this.resultMessage = 'GAME OVER : Temps écoulé !';
      }
    },
    setStatus(status: GameStatus) {
      this.status = status;
    },
    setResultMessage(message: string) {
      this.resultMessage = message;
    },
  },
});
