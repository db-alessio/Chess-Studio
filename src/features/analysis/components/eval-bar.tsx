export function EvalBar({
  value,
  rotated,
  advanced,
}: {
  value: number | null;
  rotated: boolean;
  advanced: boolean;
}) {
  const whitePercent = value === null ? 50 : Math.round(value * 100);
  const blackPercent = 100 - whitePercent;
  const aria = value === null
    ? "Valutazione neutra, analisi non disponibile"
    : `Valutazione dal punto di vista del Bianco: ${whitePercent}%`;
  return (
    <div
      className={`eval-bar${rotated ? " eval-bar--rotated" : ""}`}
      role="meter"
      aria-label={aria}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value === null ? 50 : whitePercent}
    >
      <div className="eval-bar-white" style={{ height: `${whitePercent}%` }} />
      <div className="eval-bar-black" style={{ height: `${blackPercent}%` }} />
      {advanced && value !== null && (
        <span className="eval-bar-value">{value >= 0.5 ? "+" : ""}{(value - 0.5).toFixed(1)}</span>
      )}
    </div>
  );
}
