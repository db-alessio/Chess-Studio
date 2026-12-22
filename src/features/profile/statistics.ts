import { userOutcome, type GameRow } from "@/features/history/outcome";

export type StatisticsGame = Pick<GameRow, "mode" | "result" | "user_color">;

export interface ProfileStatistics {
  total: number;
  modes: Record<GameRow["mode"], number>;
  wins: number;
  draws: number;
  losses: number;
}

export function calculateProfileStatistics(rows: readonly StatisticsGame[]): ProfileStatistics {
  const modes: ProfileStatistics["modes"] = {
    bot: 0,
    instructor: 0,
    local: 0,
    import: 0,
  };
  let wins = 0;
  let draws = 0;
  let losses = 0;

  for (const row of rows) {
    modes[row.mode] += 1;
    if ((row.mode !== "bot" && row.mode !== "instructor") || !row.user_color) continue;
    const outcome = userOutcome(row as GameRow);
    if (outcome === "Vittoria") wins += 1;
    else if (outcome === "Patta") draws += 1;
    else losses += 1;
  }

  return { total: rows.length, modes, wins, draws, losses };
}
