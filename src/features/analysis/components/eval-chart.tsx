"use client";

import { Area, AreaChart, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from "recharts";
import type { EvalPoint } from "../series";

export function EvalChart({
  data,
  selected,
  onSelect,
  whiteAccuracy,
  blackAccuracy,
}: {
  data: readonly EvalPoint[];
  selected: number;
  onSelect: (index: number) => void;
  whiteAccuracy: number | null;
  blackAccuracy: number | null;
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
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart
          data={chartData}
          onClick={(event) => {
            const payload = (event as unknown as {
              activePayload?: readonly { payload?: EvalPoint }[];
            }).activePayload?.[0]?.payload;
            if (payload) onSelect(payload.index);
          }}
        >
          <XAxis dataKey="index" />
          <YAxis domain={[0, 100]} />
          <ReferenceLine y={50} stroke="var(--chart-neutral)" />
          <ReferenceLine x={selected} stroke="var(--chart-marker)" />
          <Area type="monotone" dataKey="value" connectNulls stroke="var(--chart-series)" fill="var(--chart-fill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
