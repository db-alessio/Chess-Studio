"use client";

import { Area, AreaChart, ReferenceDot, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from "recharts";
import type { EvalPoint } from "../series";
import type { MoveReview } from "@/lib/review";

export function EvalChart({
  data,
  selected,
  onSelect,
  whiteAccuracy,
  blackAccuracy,
  reviews,
}: {
  data: readonly EvalPoint[];
  selected: number;
  onSelect: (index: number) => void;
  whiteAccuracy: number | null;
  blackAccuracy: number | null;
  reviews: readonly (MoveReview | null)[];
}) {
  const chartData = data.map((point) => ({
    ...point,
    value: point.value === null ? null : point.value * 100,
  }));
  return (
    <div className="analysis-chart">
      <p className="sr-only">
        Precisione stimata — Bianco: {whiteAccuracy === null ? "non disponibile" : `${whiteAccuracy.toFixed(1)}%`};
        {" "}Nero: {blackAccuracy === null ? "non disponibile" : `${blackAccuracy.toFixed(1)}%`}.
      </p>
      <ResponsiveContainer width="100%" height={72}>
        <AreaChart
          data={chartData}
          onClick={(event) => {
            const payload = (event as unknown as {
              activePayload?: readonly { payload?: EvalPoint }[];
            }).activePayload?.[0]?.payload;
            if (payload) onSelect(payload.index);
          }}
        >
          <XAxis dataKey="index" hide />
          <YAxis domain={[0, 100]} hide />
          <ReferenceLine y={50} stroke="var(--chart-neutral)" />
          <ReferenceLine x={selected} stroke="var(--chart-marker)" />
          <Area type="monotone" dataKey="value" connectNulls stroke="var(--chart-series)" fill="var(--chart-fill)" />
          {chartData.map((point) => {
            const review = reviews[point.index];
            if (point.value === null || !review || !["inaccuracy", "mistake", "miss", "blunder"].includes(review.rank)) return null;
            const color = review.rank === "blunder"
              ? "var(--loss)"
              : review.rank === "mistake"
                ? "var(--warning)"
                : "var(--accent)";
            return (
              <ReferenceDot
                key={point.index}
                x={point.index}
                y={point.value}
                r={3}
                fill={color}
                stroke="var(--surface)"
              />
            );
          })}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
