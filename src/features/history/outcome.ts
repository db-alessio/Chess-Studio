import type { z } from "zod";
import type { gameRowSchema } from "./schemas";

export type GameRow = z.infer<typeof gameRowSchema>;

export function userOutcome(row: GameRow): "Vittoria" | "Sconfitta" | "Patta" {
  if (row.result === "1/2-1/2") return "Patta";
  if (!row.user_color) return row.result === "1-0" ? "Vittoria" : "Sconfitta";
  if (row.result === "1-0") return row.user_color === "w" ? "Vittoria" : "Sconfitta";
  return row.user_color === "b" ? "Vittoria" : "Sconfitta";
}

export function exportFileName(row: GameRow, date = new Date(row.played_at)): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `chess-studio-${yyyy}-${mm}-${dd}-${row.id.slice(0, 8)}.pgn`;
}
