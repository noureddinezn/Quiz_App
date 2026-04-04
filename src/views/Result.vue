<template>
  <main class="kof-result kof-bg-root">
    <div class="kof-bg-episode" aria-hidden="true">
      <div class="kof-bg-base"></div>
      <div class="kof-bg-diagonals"></div>
      <div class="kof-bg-diagonals-reverse"></div>
      <div class="kof-bg-center-beam"></div>
      <div class="kof-bg-ember"></div>
      <div class="kof-bg-floor-mist"></div>
      <div class="kof-bg-frame"></div>
    </div>
    <div class="kof-result-floor"></div>
    <div class="kof-result-vignette"></div>

    <section class="snk-card snk-result-card kof-result-z" :class="{ 'is-win': isWon, 'is-lose': !isWon }">
      <div class="snk-card__rule" aria-hidden="true"></div>

      <p class="snk-brand__series" style="margin: 0 0 0.5rem">THE KING OF FIGHTERS</p>

      <div class="snk-brand" style="padding-top: 0">
        <h1 class="snk-result__title">{{ title }}</h1>
        <p class="snk-result__sub">{{ subtitle }}</p>
      </div>

      <div class="snk-card__rule snk-card__rule--thin" aria-hidden="true"></div>

      <div class="snk-stat-grid">
        <div class="snk-stat-box">
          <span class="snk-stat-box__lab">ROUNDS</span>
          <strong class="snk-stat-box__val">{{ quizStore.amount }}</strong>
        </div>
        <div class="snk-stat-box">
          <span class="snk-stat-box__lab">LEVEL</span>
          <strong class="snk-stat-box__val">{{ difficultyLabel }}</strong>
        </div>
        <div class="snk-stat-box snk-stat-box--wide">
          <span class="snk-stat-box__lab">TOTAL SCORE</span>
          <strong class="snk-stat-box__val snk-stat-box__val--score">{{ quizStore.score }} / {{ quizStore.globalMaxScore }}</strong>
          <div class="snk-stat-box__track">
            <div
              class="snk-stat-box__fill"
              :style="{
                width: scorePercentage + '%',
                background: 'linear-gradient(90deg, var(--snk-red-deep), var(--snk-red))',
              }"
            />
          </div>
        </div>
        <div class="snk-stat-box snk-stat-box--wide">
          <span class="snk-stat-box__lab">RATE</span>
          <strong
            class="snk-stat-box__val"
            :class="scorePercentage >= 50 ? 'snk-stat-box__val--ok' : 'snk-stat-box__val--bad'"
          >
            {{ scorePercentage }}%
          </strong>
          <div class="snk-stat-box__track">
            <div
              class="snk-stat-box__fill"
              :style="{ width: scorePercentage + '%', background: 'linear-gradient(90deg, var(--snk-gold-dark), var(--snk-gold))' }"
            />
          </div>
        </div>
      </div>

      <div class="snk-actions-row">
        <button type="button" class="snk-btn-result snk-btn-result--primary" @click="playAgain">REMATCH</button>
        <button type="button" class="snk-btn-result snk-btn-result--ghost" @click="goHome">MENU</button>
      </div>

      <p class="snk-footer-note" style="margin-top: 1.25rem">K.O.F. '97 — ARCADE QUIZ</p>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useQuizStore } from '../stores/quiz';
import { playGameOver, playWinner, resumeAudio } from '../utils/arcadeSounds';

const router = useRouter();
const quizStore = useQuizStore();

const isWon = computed(() => quizStore.status === 'won');

const scorePercentage = computed(() => {
  if (quizStore.globalMaxScore === 0) return 0;
  return Math.round((quizStore.score / quizStore.globalMaxScore) * 100);
});

const difficultyLabel = computed(() => {
  const map: Record<string, string> = { easy: 'EASY', medium: 'NORMAL', hard: 'HARD' };
  return map[quizStore.difficulty] || quizStore.difficulty;
});

const title = computed(() => {
  if (quizStore.status === 'won') return 'YOU WIN';
  if (quizStore.status === 'gameover') return 'GAME OVER';
  return 'CONTINUE?';
});

const subtitle = computed(() => {
  if (quizStore.resultMessage) return quizStore.resultMessage;
  if (quizStore.status === 'won') return 'Perfect victory.';
  return 'Réessayez pour la gloire.';
});

function playAgain() {
  resumeAudio();
  quizStore.resetGame();
  router.push('/');
}

function goHome() {
  resumeAudio();
  router.push('/');
}

onMounted(() => {
  resumeAudio();
  if (quizStore.status === 'won') {
    playWinner();
  } else if (quizStore.status === 'lost' || quizStore.status === 'gameover') {
    playGameOver();
  }
});
</script>

<style scoped>
.kof-result {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: var(--snk-black);
  position: relative;
  overflow: hidden;
}

.kof-result-z {
  position: relative;
  z-index: 2;
}

.kof-result-floor {
  position: absolute;
  bottom: 0;
  left: -25%;
  width: 150%;
  height: 40%;
  background-image:
    linear-gradient(rgba(202, 138, 4, 0.12) 1px, transparent 1px),
    linear-gradient(90deg, rgba(153, 27, 27, 0.08) 1px, transparent 1px);
  background-size: 44px 44px;
  transform: perspective(300px) rotateX(60deg);
  transform-origin: center top;
  pointer-events: none;
  z-index: 0;
  mask-image: linear-gradient(to top, black 0%, transparent 92%);
}

.kof-result-vignette {
  position: absolute;
  inset: 0;
  box-shadow: inset 0 0 100px rgba(0, 0, 0, 0.45);
  pointer-events: none;
  z-index: 1;
}
</style>
