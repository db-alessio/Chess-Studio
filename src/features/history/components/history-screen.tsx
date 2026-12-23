"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { parsePgn, PGN_MAX_CHARS } from "@/lib/chess";
import { pgnInputSchema } from "@/features/analysis/schemas";
import { saveGameForAnalysis } from "@/features/analysis";
import { deleteGame } from "../server/delete-game";
import { saveGame } from "../server/save-game";
import { exportFileName, userOutcome, type GameRow } from "../outcome";

export function HistoryScreen({
  rows,
  nextCursor,
  mode,
}: {
  rows: GameRow[];
  nextCursor: string | null;
  mode: string;
}) {
  const router = useRouter();
  const [importing, setImporting] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  function analyze(row: GameRow) {
    saveGameForAnalysis({
      pgn: row.pgn,
      whiteName: row.white_name,
      blackName: row.black_name,
      client_game_id: row.client_game_id,
    });
    router.push("/analisi");
  }

  function exportPgn(row: GameRow) {
    const blob = new Blob([row.pgn], { type: "application/x-chess-pgn;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = exportFileName(row);
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function remove(row: GameRow) {
    if (!window.confirm("Eliminare questa partita dallo storico?")) return;
    await deleteGame(row.id);
  }

  async function importPgn() {
    const schema = pgnInputSchema.safeParse(text);
    if (!schema.success) {
      setError(schema.error.issues[0]?.message ?? "Il PGN non è valido.");
      return;
    }
    const parsed = parsePgn(schema.data);
    if (!parsed.ok) {
      setError(parsed.reason === "illegal"
        ? "Il PGN contiene una mossa illegale."
        : "Il PGN non è valido.");
      return;
    }
    const result = await saveGame({
      clientGameId: crypto.randomUUID(),
      mode: "import",
      pgn: schema.data,
      whiteName: parsed.headers.White ?? "Bianco",
      blackName: parsed.headers.Black ?? "Nero",
    });
    if (!result.ok) {
      setError(result.reason === "not-finished" ? "La partita non è conclusa." : "Importazione non riuscita.");
      return;
    }
    setError(null);
    setImporting(false);
    setText("");
    router.refresh();
  }

  const modeLabels: Record<GameRow["mode"], string> = {
    bot: "Bot",
    instructor: "Istruttore",
    local: "Locale",
    import: "Importata",
  };

  return (
    <main className="history-page">
      <header className="history-heading">
        <p className="eyebrow">STORICO</p>
        <h1>Le tue partite</h1>
      </header>

      <nav className="history-filters" aria-label="Filtra per modalità">
        {[
          ["", "Tutte"],
          ["bot", "Bot"],
          ["instructor", "Istruttore"],
          ["local", "Locale"],
          ["import", "Importate"],
        ].map(([value, label]) => (
          <Button
            key={value}
            variant="outline"
            aria-pressed={mode === value}
            onClick={() => router.push(value ? `/storico?modo=${value}` : "/storico")}
          >
            {label}
          </Button>
        ))}
      </nav>

      <Button onClick={() => setImporting((value) => !value)}>Importa PGN</Button>
      {importing && (
        <section className="history-import">
          <textarea
            value={text}
            maxLength={PGN_MAX_CHARS}
            onChange={(event) => setText(event.target.value)}
            aria-label="Incolla qui il PGN"
          />
          {error && <p role="alert">{error}</p>}
          <input
            type="file"
            accept=".pgn,text/plain"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (file) setText(await file.text());
            }}
          />
          <Button onClick={() => void importPgn()}>Salva partita</Button>
        </section>
      )}

      {rows.length === 0 ? (
        <p>Non hai ancora partite salvate. Gioca una partita e comparirà qui.</p>
      ) : (
        <div className="history-list">
          {rows.map((row) => (
            <article className="history-card" key={row.id}>
              <div>
                <strong>{modeLabels[row.mode]}</strong>
                <p>{new Intl.DateTimeFormat("it-IT", { dateStyle: "medium", timeStyle: "short" }).format(new Date(row.played_at))}</p>
              </div>
              <p>{row.white_name} — {row.black_name}</p>
              <p>{userOutcome(row)} · {row.move_count} mosse · {row.termination ?? "risultato"}</p>
              {row.analysed && <p><strong>Analizzata</strong></p>}
              {row.user_color && <p>Colore: {row.user_color === "w" ? "Bianco" : "Nero"}</p>}
              <div className="history-actions">
                <Button onClick={() => analyze(row)}>Analizza</Button>
                <Button variant="outline" onClick={() => exportPgn(row)}>Esporta PGN</Button>
                <Button variant="outline" onClick={() => void remove(row)}>Elimina</Button>
              </div>
            </article>
          ))}
        </div>
      )}
      {nextCursor && (
        <Button
          variant="outline"
          onClick={() => {
            const params = new URLSearchParams();
            if (mode) params.set("modo", mode);
            params.set("cursor", nextCursor);
            router.push(`/storico?${params.toString()}`);
          }}
        >
          Carica altre
        </Button>
      )}
    </main>
  );
}
