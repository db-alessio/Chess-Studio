"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PlyAnalysis } from "@/lib/review";
import {
  calculateColorResults,
  calculateEloTimeline,
  calculateOpeningResults,
  calculatePrecisionTimeline,
  filterByDays,
  type ProgressFilter,
} from "./progress";

export interface ProgressRow {
  id: string;
  pgn: string;
  result: "1-0" | "0-1" | "1/2-1/2";
  userColor: "w" | "b" | null;
  opponentElo: number | null;
  playedAt: string;
  analyses: Record<string, PlyAnalysis>;
}

export function ProgressPage({ rows }: { rows: ProgressRow[] }) {
  const [filter, setFilter] = useState<ProgressFilter>("90");
  const filtered = useMemo(() => {
    const withDate = rows.map((row) => ({ ...row, playedAt: row.playedAt }));
    return filterByDays(withDate, filter);
  }, [filter, rows]);

  const eloPoints = useMemo(() => calculateEloTimeline(
    filtered.flatMap((row) =>
      row.userColor && row.opponentElo !== null
        ? [{
            playedAt: row.playedAt,
            result: row.result,
            userColor: row.userColor,
            opponentElo: row.opponentElo,
          }]
        : [],
    ),
  ), [filtered]);

  const precisionPoints = useMemo(() => calculatePrecisionTimeline(
    filtered.flatMap((row) =>
      row.userColor && Object.keys(row.analyses).length > 0
        ? [{
            pgn: row.pgn,
            userColor: row.userColor,
            analyses: row.analyses,
            playedAt: row.playedAt,
          }]
        : [],
    ),
  ), [filtered]);

  const colorResults = useMemo(() => calculateColorResults(
    filtered.flatMap((row) =>
      row.userColor
        ? [{ playedAt: row.playedAt, result: row.result, userColor: row.userColor }]
        : [],
    ),
  ), [filtered]);
  const openingResults = useMemo(() => calculateOpeningResults(
    filtered.flatMap((row) =>
      row.userColor
        ? [{ playedAt: row.playedAt, result: row.result, userColor: row.userColor, pgn: row.pgn }]
        : [],
    ),
  ), [filtered]);

  const eloEmpty = eloPoints.length < 2;
  const precisionEmpty = precisionPoints.length < 2;
  const colorEmpty = colorResults.white.wins + colorResults.white.draws + colorResults.white.losses
    + colorResults.black.wins + colorResults.black.draws + colorResults.black.losses === 0;
  const openingEmpty = openingResults.length === 0;

  return (
    <main className="progress-page">
      <header className="progress-heading">
        <p className="eyebrow">PROGRESSI</p>
        <h1>I tuoi andamenti</h1>
      </header>
      <div className="progress-filters" aria-label="Periodo">
        {(["30", "90", "all"] as const).map((value) => (
          <Button
            type="button"
            key={value}
            variant="outline"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {value === "30" ? "30 giorni" : value === "90" ? "90 giorni" : "Tutto"}
          </Button>
        ))}
      </div>

      <section className="progress-card" aria-labelledby="elo-progress-heading">
        <h2 id="elo-progress-heading">Elo stimato</h2>
        {eloEmpty ? (
          <p className="progress-empty">Servono almeno due partite con Elo avversario per mostrare l&apos;andamento.</p>
        ) : (
          <>
            <p className="progress-summary">Elo attuale: <strong>{eloPoints.at(-1)?.elo}</strong></p>
            <div className="progress-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={eloPoints}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[600, 3150]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="elo" stroke="var(--accent)" strokeWidth={2} dot />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </section>

      <section className="progress-card" aria-labelledby="precision-progress-heading">
        <h2 id="precision-progress-heading">Precisione media</h2>
        {precisionEmpty ? (
          <p className="progress-empty">Servono almeno due partite analizzate per mostrare la precisione.</p>
        ) : (
          <>
            <p className="progress-summary">Precisione recente: <strong>{precisionPoints.at(-1)?.precision}%</strong></p>
            <div className="progress-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={precisionPoints}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="precision" stroke="var(--accent)" strokeWidth={2} dot />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </section>

      <section className="progress-card" aria-labelledby="color-progress-heading">
        <h2 id="color-progress-heading">Risultati per colore</h2>
        {colorEmpty ? (
          <p className="progress-empty">Non ci sono ancora risultati registrati.</p>
        ) : (
          <>
            <p className="progress-summary">
              Bianco: {colorResults.white.wins} vittorie, {colorResults.white.draws} patte, {colorResults.white.losses} sconfitte.
              Nero: {colorResults.black.wins} vittorie, {colorResults.black.draws} patte, {colorResults.black.losses} sconfitte.
            </p>
            <div className="progress-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: "Bianco", ...colorResults.white },
                  { name: "Nero", ...colorResults.black },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="wins" name="Vittorie" fill="var(--accent)" />
                  <Bar dataKey="draws" name="Patte" fill="var(--draw)" />
                  <Bar dataKey="losses" name="Sconfitte" fill="var(--loss)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </section>

      <section className="progress-card" aria-labelledby="opening-progress-heading">
        <h2 id="opening-progress-heading">Aperture</h2>
        {openingEmpty ? (
          <p className="progress-empty">Non ci sono aperture riconosciute.</p>
        ) : (
          <>
            <p className="progress-summary">
              {openingResults.map((opening) => `${opening.name}: ${opening.played} partite`).join(". ")}
            </p>
            <div className="progress-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={openingResults} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={120} />
                  <Tooltip />
                  <Bar dataKey="played" name="Partite" fill="var(--accent)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
