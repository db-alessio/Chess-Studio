import type { Move } from "chess.js";

export type ChessSound =
  | "move"
  | "capture"
  | "castle"
  | "promotion"
  | "check"
  | "gameEnd"
  | "lowTime"
  | "premove";

const SOUND_STORAGE_KEY = "chess-studio-sound-muted";
let audioContext: AudioContext | null = null;

export function chooseChessSound(move: Move, gameOver = false): ChessSound {
  if (gameOver) return "gameEnd";
  if (move.san.includes("O-O")) return "castle";
  if (move.promotion) return "promotion";
  if (move.san.includes("+") || move.san.includes("#")) return "check";
  if (move.captured) return "capture";
  return "move";
}

export function readSoundMuted(): boolean {
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function writeSoundMuted(muted: boolean): void {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, String(muted));
  } catch {
    // Audio preferences are optional.
  }
}

function createTone(frequency: number, duration: number, volume: number, delay = 0): void {
  if (!audioContext) return;
  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

export function playChessSound(sound: ChessSound): void {
  if (typeof window === "undefined") return;
  if (!("AudioContext" in window) && !("webkitAudioContext" in window)) return;
  try {
    const Context = (window as typeof window & {
      webkitAudioContext?: typeof AudioContext;
    }).AudioContext ?? (window as typeof window & {
      webkitAudioContext?: typeof AudioContext;
    }).webkitAudioContext;
    if (!Context) return;
    if (!audioContext) audioContext = new Context();
    if (audioContext.state === "suspended") void audioContext.resume();

    if (sound === "capture") {
      createTone(180, 0.12, 0.08);
      createTone(120, 0.10, 0.06, 0.08);
    } else if (sound === "castle") {
      createTone(220, 0.08, 0.06);
      createTone(330, 0.12, 0.06, 0.07);
    } else if (sound === "promotion") {
      createTone(440, 0.10, 0.07);
      createTone(660, 0.14, 0.05, 0.09);
    } else if (sound === "check") {
      createTone(520, 0.10, 0.07);
      createTone(390, 0.10, 0.06, 0.08);
    } else if (sound === "gameEnd") {
      createTone(320, 0.16, 0.07);
      createTone(240, 0.20, 0.06, 0.14);
    } else if (sound === "lowTime") {
      createTone(760, 0.06, 0.08);
      createTone(760, 0.06, 0.08, 0.12);
    } else if (sound === "premove") {
      createTone(300, 0.05, 0.04);
    } else {
      createTone(260, 0.07, 0.055);
    }
  } catch {
    // Audio is optional; never affect chess interactions.
  }
}
