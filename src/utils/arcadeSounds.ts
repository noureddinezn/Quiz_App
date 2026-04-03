/** Fichiers issus de MyInstants (téléchargés dans public/sounds). Sources :
 *  neo-geo-coin-variant — https://www.myinstants.com/en/instant/neo-geo-coin-variant-10241/
 *  ready-go-kof98 — https://www.myinstants.com/en/instant/ready-go-kof98-94207/
 *  knockout-kof-2003-ko — https://www.myinstants.com/en/instant/knockout-kof-2003-ko-84512/
 *  winner-you-win — https://www.myinstants.com/en/instant/you-win/ (Street Fighter II « You Win »)
 */
const base = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

const SOUND = {
  coin: `${base}sounds/neo-geo-coin-variant.mp3`,
  readyGo: `${base}sounds/ready-go-kof98.mp3`,
  knockoutKof2003: `${base}sounds/knockout-kof-2003-ko.mp3`,
  winnerYouWin: `${base}sounds/winner-you-win.mp3`,
} as const;

function playMp3(src: string): void {
  const audio = new Audio(src);
  audio.volume = 1;
  void audio.play().catch(() => {});
}

export function playCoin(): void {
  playMp3(SOUND.coin);
}

export function playReadyGo(): void {
  playMp3(SOUND.readyGo);
}

/** K.O. — défaite / temps écoulé (KOF 2003). */
export function playGameOver(): void {
  playMp3(SOUND.knockoutKof2003);
}

/** Victoire — annonce « You Win » (style arcade). */
export function playWinner(): void {
  playMp3(SOUND.winnerYouWin);
}

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

/** À appeler après un clic utilisateur pour débloquer l’audio (navigateurs). */
export function resumeAudio(): void {
  void getCtx().resume();
}

export function playCorrect(): void {
  const c = getCtx();
  const t = c.currentTime;
  const freqs = [523.25, 659.25, 783.99];
  freqs.forEach((f, i) => {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.connect(g);
    g.connect(c.destination);
    osc.type = 'square';
    osc.frequency.value = f;
    g.gain.setValueAtTime(0, t + i * 0.055);
    g.gain.linearRampToValueAtTime(0.09, t + i * 0.055 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.18);
    osc.start(t + i * 0.055);
    osc.stop(t + i * 0.055 + 0.2);
  });
}

export function playWrong(): void {
  const c = getCtx();
  const t = c.currentTime;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.connect(g);
  g.connect(c.destination);
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(180, t);
  osc.frequency.exponentialRampToValueAtTime(90, t + 0.28);
  g.gain.setValueAtTime(0.11, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
  osc.start(t);
  osc.stop(t + 0.34);
}

