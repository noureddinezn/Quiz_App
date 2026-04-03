<template>
  <div class="kof-page kof-bg-root">
    <div class="kof-bg-episode" aria-hidden="true">
      <div class="kof-bg-base"></div>
      <div class="kof-bg-diagonals"></div>
      <div class="kof-bg-diagonals-reverse"></div>
      <div class="kof-bg-center-beam"></div>
      <div class="kof-bg-ember"></div>
      <div class="kof-bg-floor-mist"></div>
      <div class="kof-bg-frame"></div>
    </div>
    <div class="kof-floor"></div>
    <div class="kof-vignette"></div>

    <div class="snk-card kof-shell">
      <div class="snk-card__rule" aria-hidden="true"></div>

      <header class="snk-brand">
        <p class="snk-brand__series">THE QUIZ OF FIGHTERS</p>
        <h1 class="snk-brand__title">QUIZ <span class="accent">'97</span></h1>
        <p class="snk-brand__sub">ORDER SELECT</p>
      </header>

      <div class="snk-card__rule snk-card__rule--thin" aria-hidden="true"></div>

      <div class="kof-stack">
        <div class="snk-field">
          <span class="snk-label">STAGE DATA</span>
          <div class="snk-grid-btns">
            <button
              v-for="c in categories"
              :key="c.value"
              type="button"
              class="snk-opt"
              :class="{ 'is-on': selectedCategory === c.value }"
              @click="selectedCategory = c.value"
            >
              <span class="snk-cat-ico" aria-hidden="true">
                <svg v-if="c.icon === 'world'" class="kof-game-svg" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="15" r="9" stroke="currentColor" stroke-width="1.4" />
                  <ellipse cx="16" cy="15" rx="9" ry="3.5" stroke="currentColor" stroke-width="1.2" opacity="0.85" />
                  <path d="M16 6v18M7 15h18" stroke="currentColor" stroke-width="1.2" />
                  <path
                    d="M10 24c2-1.5 4-2 6-2s4 .5 6 2"
                    stroke="currentColor"
                    stroke-width="1.2"
                    stroke-linecap="round"
                  />
                </svg>
                <svg v-else-if="c.icon === 'tech'" class="kof-game-svg" viewBox="0 0 32 32" fill="none">
                  <path
                    d="M6 22V12a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10"
                    stroke="currentColor"
                    stroke-width="1.4"
                  />
                  <rect x="8" y="12" width="16" height="8" rx="1" stroke="currentColor" stroke-width="1.2" />
                  <circle cx="12.5" cy="16" r="2" fill="currentColor" />
                  <rect x="18" y="17" width="5" height="1.8" rx="0.4" fill="currentColor" />
                  <path d="M14 22h4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
                </svg>
                <svg v-else class="kof-game-svg" viewBox="0 0 32 32" fill="none">
                  <path
                    d="M7 14 L16 9 L25 14 V20 L16 25 L7 20Z"
                    stroke="currentColor"
                    stroke-width="1.35"
                    fill="currentColor"
                    fill-opacity="0.12"
                  />
                  <path d="M7 14V20 M25 14V20 M16 9V25" stroke="currentColor" stroke-width="1.1" opacity="0.95" />
                  <circle cx="16" cy="17" r="3" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 3" />
                </svg>
              </span>
              <span class="snk-opt__name">{{ c.label }}</span>
            </button>
          </div>
        </div>
      </div>

      <button type="button" class="snk-btn-action" :class="{ 'is-pressed': isLaunching }" @click="startQuiz">
        INSERT COIN — FIGHT !
      </button>

      <p class="snk-footer-note">NEO GEO · ARCADE QUIZ · SNK STYLE</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useQuizStore } from '../stores/quiz';
import { playCoin, resumeAudio } from '../utils/arcadeSounds';

const router = useRouter();
const quizStore = useQuizStore();

const selectedCategory = ref<number>(0);
const isLaunching = ref(false);

const categories = [
  { value: 0, icon: 'world' as const, label: 'Tournoi' },
  { value: 18, icon: 'tech' as const, label: 'Tech' },
  { value: 21, icon: 'arena' as const, label: 'Ring' },
];

function startQuiz() {
  resumeAudio();
  playCoin();
  isLaunching.value = true;
  setTimeout(() => {
    isLaunching.value = false;
    quizStore.resetGame();
    quizStore.setCategory(selectedCategory.value || null);
    router.push('/quiz');
  }, 850);
}
</script>

<style scoped>
.kof-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
  background: var(--snk-black);
  position: relative;
}

.kof-shell {
  width: min(460px, 100%);
  padding: 1.35rem 1.35rem 1.4rem;
}

.kof-stack {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 1.1rem 0 1.35rem;
}

.snk-badge {
  font-size: 1rem;
  font-weight: 700;
  min-width: 2.75rem;
  text-align: center;
  padding: 0.15rem 0.6rem;
  border: 1px solid rgba(0, 0, 0, 0.5);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15);
  background: var(--snk-gold); /* Fallback to gold as Amount slider is gone */
}

.snk-cat-ico {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  color: var(--snk-cream-faint);
}

.snk-opt.is-on .snk-cat-ico,
.snk-opt:hover .snk-cat-ico {
  color: var(--snk-gold);
}

.kof-game-svg {
  width: 1.85rem;
  height: 1.85rem;
}

.kof-floor {
  position: absolute;
  bottom: 0;
  left: -30%;
  width: 160%;
  height: 42%;
  background-image:
    linear-gradient(rgba(202, 138, 4, 0.15) 1px, transparent 1px),
    linear-gradient(90deg, rgba(153, 27, 27, 0.1) 1px, transparent 1px);
  background-size: 44px 44px;
  transform: perspective(320px) rotateX(62deg);
  transform-origin: center top;
  pointer-events: none;
  z-index: 0;
  mask-image: linear-gradient(to top, black 0%, transparent 92%);
}

.kof-vignette {
  position: absolute;
  inset: 0;
  box-shadow: inset 0 0 100px rgba(0, 0, 0, 0.45);
  pointer-events: none;
  z-index: 1;
}
</style>
