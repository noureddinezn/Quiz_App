<template>
  <main class="kof-quiz kof-bg-root">
    <div class="kof-bg-episode" aria-hidden="true">
      <div class="kof-bg-base"></div>
      <div class="kof-bg-diagonals"></div>
      <div class="kof-bg-diagonals-reverse"></div>
      <div class="kof-bg-center-beam"></div>
      <div class="kof-bg-ember"></div>
      <div class="kof-bg-floor-mist"></div>
      <div class="kof-bg-frame"></div>
    </div>
    <div class="kof-quiz-floor"></div>
    <div class="kof-quiz-vignette"></div>

    <section class="snk-hud-row kof-hud-z">
      <div class="snk-hud-cell snk-hud-cell--level">
        <span class="snk-hud-cell__tag">LEVEL</span>
        <span class="snk-hud-cell__val">LVL {{ quizStore.level }} — {{ difficultyLabel }}</span>
      </div>
      <div class="snk-hud-cell">
        <span class="snk-hud-cell__tag">SCORE (GOAL: {{ quizStore.currentLevelThreshold }})</span>
        <span class="snk-hud-cell__val snk-hud-cell__val--gold">{{ quizStore.currentLevelScore }} / {{ quizStore.maxScore }}</span>
      </div>
      <div class="snk-hud-cell snk-hud-cell--timer" :class="{ 'is-danger': quizStore.timer <= 10 }">
        <span class="snk-hud-cell__tag">TIME</span>
        <span class="snk-hud-cell__val">{{ quizStore.formattedTimer }}</span>
      </div>
    </section>

    <section class="snk-meters kof-hud-z">
      <div class="snk-meter">
        <div class="snk-meter__head">
          <span>ROUND</span>
          <span>{{ currentQuestionIndex + 1 }} / {{ quizStore.amount }}</span>
        </div>
        <div class="snk-meter__track">
          <div
            class="snk-meter__fill snk-meter__fill--red"
            :style="{ width: ((currentQuestionIndex + 1) / quizStore.amount) * 100 + '%' }"
          />
        </div>
      </div>
      <div class="snk-meter">
        <div class="snk-meter__head">
          <span>POWER</span>
          <span>{{ quizStore.currentLevelScore }} / {{ quizStore.maxScore }}</span>
        </div>
        <div class="snk-meter__track">
          <div
            class="snk-meter__fill snk-meter__fill--gold"
            :style="{ width: (quizStore.maxScore > 0 ? (quizStore.currentLevelScore / quizStore.maxScore) * 100 : 0) + '%' }"
          />
        </div>
      </div>
    </section>

    <section v-if="isLoading" class="snk-card snk-battle snk-state kof-panel-z">
      <p class="snk-state__pixel">NOW LOADING…</p>
      <h2 class="snk-state__title">Match Setup</h2>
      <p class="snk-state__sub">{{ quizStore.amount }} questions · {{ difficultyLabel }}</p>
    </section>

    <section v-else-if="errorMessage" class="snk-card snk-battle snk-state kof-panel-z">
      <h2 class="snk-state__title">Connection Error</h2>
      <p class="snk-state__sub">{{ errorMessage }}</p>
      <button type="button" class="snk-btn-inline" @click="loadQuestions">Retry</button>
    </section>

    <section v-else-if="currentQuestion" class="snk-card snk-battle kof-panel-z">
      <div class="snk-battle__head">
        <span class="snk-battle__round">ROUND {{ currentQuestionIndex + 1 }}</span>
        <span class="snk-battle__total">/ {{ quizStore.amount }}</span>
      </div>
      <h2 class="snk-battle__question">{{ currentQuestion.question }}</h2>
      <div class="snk-answers">
        <button
          v-for="(answer, idx) in currentQuestion.answers"
          :key="answer"
          type="button"
          class="snk-answer"
          :disabled="answerLocked"
          :class="{
            'is-good': answerClass(answer) === 'good',
            'is-bad': answerClass(answer) === 'bad',
            'is-dim':
              answerLocked && answer !== selectedAnswer && answer !== currentQuestion.correctAnswer,
          }"
          @click="selectAnswer(answer)"
        >
          <span class="snk-answer__key">{{ answerKeys[idx] }}</span>
          <span class="snk-answer__text">{{ answer }}</span>
          <span v-if="answerClass(answer) === 'good'" class="snk-answer__mark" style="color: var(--snk-green)">OK</span>
          <span v-if="answerClass(answer) === 'bad'" class="snk-answer__mark" style="color: var(--snk-red)">NO</span>
        </button>
      </div>
      <button v-if="answerLocked" type="button" class="snk-btn-action snk-btn-gold kof-next-mt" @click="goToNextQuestion">
        {{ isLastQuestion ? 'FIN DU MATCH' : 'NEXT ROUND' }}
      </button>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useQuizStore } from '../stores/quiz';
import { playCorrect, playReadyGo, playWrong, resumeAudio } from '../utils/arcadeSounds';

type ApiQuestion = {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};

type ApiResponse = {
  response_code: number;
  results: ApiQuestion[];
};

type QuizQuestion = {
  question: string;
  correctAnswer: string;
  answers: string[];
};

const quizStore = useQuizStore();
const router = useRouter();

const questions = ref<QuizQuestion[]>([]);
const currentQuestionIndex = ref(0);
const selectedAnswer = ref<string | null>(null);
const answerLocked = ref(false);
const isLoading = ref(false);
const errorMessage = ref('');
let timerHandle: number | null = null;

const answerKeys = ['A', 'B', 'C', 'D'];

const currentQuestion = computed(() => questions.value[currentQuestionIndex.value]);
const isLastQuestion = computed(() => currentQuestionIndex.value === questions.value.length - 1);

const difficultyLabel = computed(() => {
  const map: Record<string, string> = { easy: 'EASY', medium: 'NORMAL', hard: 'HARD' };
  return map[quizStore.difficulty] || quizStore.difficulty;
});

function decodeHtml(value: string): string {
  const parser = document.createElement('textarea');
  parser.innerHTML = value;
  return parser.value;
}

function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildApiUrl() {
  const categoryParam = quizStore.category ? `&category=${quizStore.category}` : '';
  return `https://opentdb.com/api.php?amount=${quizStore.amount}&type=multiple&difficulty=${quizStore.difficulty}${categoryParam}`;
}

async function loadQuestions() {
  if (quizStore.status !== 'playing') return;

  isLoading.value = true;
  errorMessage.value = '';
  selectedAnswer.value = null;
  answerLocked.value = false;
  currentQuestionIndex.value = 0;

  try {
    const response = await fetch(buildApiUrl());
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = (await response.json()) as ApiResponse;

    if (data.response_code !== 0 || data.results.length === 0) {
      throw new Error('Aucune question disponible');
    }

    questions.value = data.results.map((item) => {
      const correct = decodeHtml(item.correct_answer);
      const incorrect = item.incorrect_answers.map((ans) => decodeHtml(ans));
      return {
        question: decodeHtml(item.question),
        correctAnswer: correct,
        answers: shuffle([correct, ...incorrect]),
      };
    });
    playReadyGo();
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Erreur inconnue';
  } finally {
    isLoading.value = false;
  }
}

function selectAnswer(answer: string) {
  if (!currentQuestion.value || answerLocked.value || quizStore.status !== 'playing') return;

  selectedAnswer.value = answer;
  answerLocked.value = true;

  if (answer === currentQuestion.value.correctAnswer) {
    playCorrect();
    quizStore.addCorrectAnswer();
  } else {
    playWrong();
  }
}

function answerClass(answer: string) {
  if (!answerLocked.value || !currentQuestion.value) return '';

  if (answer === currentQuestion.value.correctAnswer) return 'good';
  if (answer === selectedAnswer.value && answer !== currentQuestion.value.correctAnswer) return 'bad';
  return '';
}

function endLevel() {
  const levelMax = quizStore.maxScore; // 100
  const levelScore = quizStore.levelScores[quizStore.level];

  // Requirements: L1 >= 40, L2 >= 60, L3 >= 80
  const passingMap: Record<number, number> = { 1: 40, 2: 60, 3: 80 };
  const passScore = passingMap[quizStore.level];

  if (levelScore >= passScore) {
    if (quizStore.level < 3) {
      // Pass to next level
      quizStore.nextLevel();
      loadQuestions();
    } else {
      // All levels passed!
      quizStore.setResultMessage("YOU WIN !! Tous les niveaux sont validés.");
      quizStore.setStatus('won');
    }
  } else {
    // Failed to meet threshold
    quizStore.setResultMessage(`Échec au Niveau ${quizStore.level} : ${levelScore}/${levelMax} (min. ${passScore}).`);
    quizStore.setStatus('lost');
  }
}

function goToNextQuestion() {
  if (!answerLocked.value || quizStore.status !== 'playing') return;

  if (isLastQuestion.value) {
    endLevel();
    return;
  }

  currentQuestionIndex.value += 1;
  selectedAnswer.value = null;
  answerLocked.value = false;
}

function startGlobalTimer() {
  if (timerHandle !== null) return;
  timerHandle = window.setInterval(() => {
    if (quizStore.status === 'playing') quizStore.decrementTimer();
  }, 1000);
}

function stopGlobalTimer() {
  if (timerHandle !== null) {
    window.clearInterval(timerHandle);
    timerHandle = null;
  }
}

onMounted(async () => {
  resumeAudio();
  if (quizStore.status === 'idle') quizStore.startGame();
  startGlobalTimer();
  await loadQuestions();
});

onUnmounted(() => stopGlobalTimer());

watch(
  () => quizStore.status,
  (status) => {
    if (status === 'won' || status === 'lost' || status === 'gameover') {
      stopGlobalTimer();
      router.replace('/result');
    }
  }
);
</script>

<style scoped>
.kof-quiz {
  min-height: 100vh;
  padding: 1rem;
  background: var(--snk-black);
  position: relative;
  overflow-x: hidden;
}

.kof-hud-z,
.kof-panel-z {
  position: relative;
  z-index: 2;
}

.kof-quiz-floor {
  position: absolute;
  bottom: 0;
  left: -25%;
  width: 150%;
  height: 38%;
  background-image:
    linear-gradient(rgba(202, 138, 4, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(153, 27, 27, 0.08) 1px, transparent 1px);
  background-size: 44px 44px;
  transform: perspective(300px) rotateX(60deg);
  transform-origin: center top;
  pointer-events: none;
  z-index: 0;
  mask-image: linear-gradient(to top, black 0%, transparent 92%);
}

.kof-quiz-vignette {
  position: absolute;
  inset: 0;
  box-shadow: inset 0 0 90px rgba(0, 0, 0, 0.4);
  pointer-events: none;
  z-index: 1;
}

.kof-next-mt {
  margin-top: 1.15rem;
}
</style>
