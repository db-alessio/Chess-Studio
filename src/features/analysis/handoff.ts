import { analysisHandoffSchema } from "./schemas";

const HANDOFF_KEY = "chess-studio:analysis-handoff";
const HANDOFF_TTL_MS = 10 * 60 * 1000;

export function saveGameForAnalysis(data: {
  pgn: string;
  whiteName: string;
  blackName: string;
  client_game_id?: string;
}): void {
  try {
    const handedOffAt = Date.now();
    const parsed = analysisHandoffSchema.safeParse({
      ...data,
      createdAt: handedOffAt,
    });
    if (!parsed.success) return;
    sessionStorage.setItem(
      HANDOFF_KEY,
      JSON.stringify(parsed.data),
    );
  } catch {
    return;
  }
}

export function takeGameForAnalysis():
  | { pgn: string; whiteName: string; blackName: string; client_game_id?: string; createdAt: number }
  | null {
  try {
    const raw = sessionStorage.getItem(HANDOFF_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(HANDOFF_KEY);
    const parsed = analysisHandoffSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    if (Date.now() - parsed.data.createdAt > HANDOFF_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}
