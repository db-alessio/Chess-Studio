"use client";

import { Chess, type Move } from "chess.js";
import Image from "next/image";
import {
  ArrowsLeftRight as ArrowLeftRight,
  Check,
  Crown,
  Plus,
  ClockCounterClockwise as RotateCcw,
  ArrowUUpLeft as Undo2,
} from "@/components/ui/phosphor-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useActiveGameStatus } from "@/components/app-shell";
import { buildPgn, saveGameForAnalysis } from "@/features/analysis";
import { useSaveFinishedGame } from "@/features/history";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { chooseChessSound, playChessSound, readSoundMuted } from "@/lib/sound";
import { SoundMuteButton } from "@/lib/sound/mute-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  calculateMaterial,
  getGameOutcome,
  getLegalMoves,
  type Color,
  type DrawReason,
  type GameOutcome,
  type PromotionPiece,
  type Square,
} from "@/lib/chess";
import type { CapturablePiece, MaterialSummary } from "@/lib/chess/material";
import { cn } from "@/lib/utils";
import { GameBoard } from "./components/game-board";

const PIECE_GLYPHS = {
  w: { p: "♙", n: "♘", b: "♗", r: "♖", q: "♕", k: "♔" },
  b: { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" },
} as const;

const PROMOTION_PIECES: PromotionPiece[] = ["q", "r", "b", "n"];
const PROMOTION_LABELS: Record<PromotionPiece, string> = {
  q: "Donna",
  r: "Torre",
  b: "Alfiere",
  n: "Cavallo",
};

function colorName(color: Color): string {
  return color === "w" ? "Bianco" : "Nero";
}

function outcomeLabel(outcome: GameOutcome): string {
  if (outcome.type === "checkmate") {
    return `Scacco matto — vince il ${colorName(outcome.winner)}`;
  }

  if (outcome.type === "draw") {
    const reasons: Record<DrawReason, string> = {
      stalemate: "Patta per stallo",
      "threefold-repetition": "Patta per ripetizione",
      "fifty-move-rule": "Patta per la regola delle 50 mosse",
      "insufficient-material": "Patta per materiale insufficiente",
      draw: "Partita patta",
    };
    return reasons[outcome.reason];
  }

  if (outcome.inCheck) {
    return `Scacco — muove il ${colorName(outcome.turn)}`;
  }

  return `Muove il ${colorName(outcome.turn)}`;
}

function isSquare(value: string): value is Square {
  return /^[a-h][1-8]$/.test(value);
}

export function GameScreen() {
  const router = useRouter();
  const [clientGameId, setClientGameId] = useState(() => crypto.randomUUID());
  const [game, setGame] = useState(() => new Chess());
  const [revision, setRevision] = useState(0);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [promotionMove, setPromotionMove] = useState<{
    from: Square;
    to: Square;
    color: Color;
  } | null>(null);
  const soundHistoryRef = useRef(0);
  const setHasActiveGame = useActiveGameStatus();
  const board = game.board();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `revision` invalida la memo dopo ogni mossa su `game` (mutabile)
  const history = useMemo(() => game.history({ verbose: true }), [game, revision]);
  const material = useMemo(() => calculateMaterial(history), [history]);
  const outcome = getGameOutcome(game);
  const lastMove = history.at(-1);
  useEffect(() => {
    if (readSoundMuted()) {
      soundHistoryRef.current = history.length;
      return;
    }
    if (history.length > soundHistoryRef.current && lastMove) {
      playChessSound(chooseChessSound(lastMove, outcome.type !== "active"));
    }
    soundHistoryRef.current = history.length;
  }, [history.length, lastMove, outcome.type]);
  const legalMoves = selectedSquare ? getLegalMoves(game, selectedSquare) : [];
  const checkedKing = outcome.type === "active" && outcome.inCheck
    ? board.flat().find((piece) => piece?.type === "k" && piece.color === game.turn())?.square
    : undefined;
  const finishedSaveInput = isSupabaseConfigured() && history.length > 0 && outcome.type !== "active"
    ? {
        clientGameId,
        mode: "local" as const,
        pgn: buildPgn({
          moves: history.map((move) => ({
            from: move.from,
            to: move.to,
            ...(move.promotion === "q" || move.promotion === "r" || move.promotion === "b" || move.promotion === "n"
              ? { promotion: move.promotion }
              : {}),
          })),
          white: "Giocatore 1",
          black: "Giocatore 2",
          result: outcome.type === "draw"
            ? "1/2-1/2" as const
            : outcome.winner === "w" ? "1-0" as const : "0-1" as const,
        }),
        whiteName: "Giocatore 1",
        blackName: "Giocatore 2",
      }
    : null;
  const saveStatus = useSaveFinishedGame(
    finishedSaveInput,
    finishedSaveInput !== null,
  );

  useEffect(() => {
    setHasActiveGame(history.length > 0 && outcome.type === "active");
  }, [history.length, outcome.type, setHasActiveGame]);

  function analyzeFinishedGame() {
    if (history.length === 0 || outcome.type === "active") return;
    const result = outcome.type === "draw"
      ? "1/2-1/2" as const
      : outcome.winner === "w" ? "1-0" as const : "0-1" as const;
    const pgn = buildPgn({
      moves: history.map((move) => ({
        from: move.from,
        to: move.to,
        ...(move.promotion === "q" || move.promotion === "r" || move.promotion === "b" || move.promotion === "n"
          ? { promotion: move.promotion }
          : {}),
      })),
      white: "Giocatore 1",
      black: "Giocatore 2",
      result,
    });
    saveGameForAnalysis({
      pgn,
      whiteName: "Giocatore 1",
      blackName: "Giocatore 2",
      client_game_id: clientGameId,
    });
    router.push("/analisi");
  }

  function refreshGame() {
    setRevision((value) => value + 1);
  }

  const inputLocked = false;

  function playMove(from: Square, to: Square, promotion?: PromotionPiece): boolean {
    if (outcome.type !== "active" || inputLocked) {
      return false;
    }

    const candidates = getLegalMoves(game, from).filter((move) => move.to === to);
    if (candidates.length === 0) {
      return false;
    }

    if (candidates.some((move) => move.promotion) && !promotion) {
      const piece = game.get(from);
      if (!piece) {
        return false;
      }
      setPromotionMove({ from, to, color: piece.color });
      return true;
    }

    game.move({ from, to, ...(promotion ? { promotion } : {}) });
    setSelectedSquare(null);
    setPromotionMove(null);
    refreshGame();
    return true;
  }

  function selectSquare(square: Square) {
    if (outcome.type !== "active" || promotionMove || inputLocked) {
      return;
    }

    if (selectedSquare && selectedSquare !== square && playMove(selectedSquare, square)) {
      return;
    }

    const piece = game.get(square);
    if (piece?.color === game.turn()) {
      setSelectedSquare(square);
      return;
    }

    setSelectedSquare(null);
  }

  function resetGame() {
    setGame(new Chess());
    soundHistoryRef.current = 0;
    setSelectedSquare(null);
    setPromotionMove(null);
    refreshGame();
    setClientGameId(crypto.randomUUID());
  }

  function undoMove() {
    if (game.undo()) {
      soundHistoryRef.current = Math.max(0, soundHistoryRef.current - 1);
      setSelectedSquare(null);
      setPromotionMove(null);
      refreshGame();
    }
  }
  const moveRows: { number: number; white: Move; black?: Move }[] = [];
  for (let index = 0; index < history.length; index += 2) {
    const white = history[index];
    if (white) {
      moveRows.push({ number: Math.floor(index / 2) + 1, white, black: history[index + 1] });
    }
  }

  const statusLabel = outcome.type === "active"
    ? "Partita in corso"
    : "Partita terminata";

  return (
    <main className="game-workspace">
      <header className="app-header">
        <div className="brand-lockup">
          <p className="brand-name">Chess Studio</p>
          <span className="brand-mode">Partita locale</span>
        </div>
        <div className="header-status" aria-live="polite">
          <span />
          {statusLabel}
          <SoundMuteButton />
        </div>
      </header>

      <div className="game-layout">
        <section className="board-column" aria-label="Partita">
          <PlayerStrip
            color="b"
            isActive={outcome.type === "active" && outcome.turn === "b"}
            isWinner={outcome.type === "checkmate" && outcome.winner === "b"}
            outcome={outcome}
            material={material}
          />

          <div className="board-frame">
            <GameBoard
              checkedKing={checkedKing}
              flipped={isFlipped}
              fen={game.fen()}
              isGameOver={outcome.type !== "active"}
              interactionLocked={inputLocked}
              legalMoves={legalMoves}
              lastMove={lastMove}
              onDropPiece={(from, to) => playMove(from as Square, to as Square)}
              onDragPiece={(square) => {
                if (isSquare(square)) {
                  setSelectedSquare(square);
                }
              }}
              onDragCancel={() => setSelectedSquare(null)}
              onSquareClick={(square) => {
                if (isSquare(square)) {
                  selectSquare(square);
                }
              }}
              selectedSquare={selectedSquare}
              turn={game.turn()}
            />
          </div>

          <PlayerStrip
            color="w"
            isActive={outcome.type === "active" && outcome.turn === "w"}
            isWinner={outcome.type === "checkmate" && outcome.winner === "w"}
            outcome={outcome}
            material={material}
          />
          <p className="board-hint">
            <span className="hint-dot" />
            Seleziona un pezzo, poi una casa evidenziata
          </p>
        </section>

        <aside className="game-sidebar">
          <Card className="game-card">
            <CardHeader className="game-card-header">
              <div>
                <p className="eyebrow">STATO DELLA PARTITA</p>
                <CardTitle className="game-card-title">
                  {outcome.type === "active" ? "Partita in corso" : "Partita terminata"}
                </CardTitle>
              </div>
              <span className={cn("turn-indicator", outcome.type !== "active" && "turn-indicator--finished")} />
            </CardHeader>
            <CardContent className="game-card-content">
              <div className="outcome-banner" role="status" aria-live="polite">
                <span className={cn("outcome-icon", outcome.type !== "active" && "outcome-icon--finished")}>
                  {outcome.type === "checkmate" ? <Crown size={17} /> : outcome.type === "active" && outcome.inCheck ? <Check size={17} /> : <ArrowLeftRight size={17} />}
                </span>
                <span>{outcomeLabel(outcome)}</span>
              </div>

              <div className="move-list-heading">
                <div>
                  <p className="eyebrow">NOTAZIONE</p>
                  <h2>Mosse</h2>
                </div>
                <Badge variant="secondary" className="move-count">
                  {moveRows.length} {moveRows.length === 1 ? "mossa" : "mosse"}
                </Badge>
              </div>

              <div className="move-list" aria-label="Lista mosse">
                {moveRows.length === 0 ? (
                  <div className="move-list-empty">
                    <div className="empty-board-mark" aria-hidden="true">♞</div>
                    <p>La prima mossa è tutta vostra.</p>
                  </div>
                ) : (
                  <div className="move-list-table">
                    {moveRows.map(({ number, white, black }) => {
                      return (
                        <div className="move-row" key={number}>
                          <span className="move-number">{number}.</span>
                          <span className={cn("move-san", history.at(-1) === white && "move-san--latest")}>
                            {white.san}
                          </span>
                          <span className={cn("move-san", history.at(-1) === black && "move-san--latest")}>
                            {black?.san ?? "…"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="game-actions">
                {outcome.type !== "active" && history.length > 0 && isSupabaseConfigured() && (
                  <div className="history-save-status" role="status">
                    {saveStatus.status === "saving" && "Salvataggio nello storico…"}
                    {saveStatus.status === "saved" && <>Partita salvata nello storico — <a href="/storico">Storico</a></>}
                    {saveStatus.status === "error" && (
                      <>Salvataggio non riuscito <button type="button" onClick={saveStatus.retry}>Riprova</button></>
                    )}
                    {saveStatus.status === "signed-out" && <><a href="/accedi?next=/storico">Accedi per salvare le tue partite</a></>}
                  </div>
                )}
                <Button className="new-game-button" onClick={resetGame}>
                  <Plus aria-hidden="true" />
                  Nuova partita
                </Button>
                {outcome.type !== "active" && history.length > 0 && (
                  <Button className="play-button" onClick={analyzeFinishedGame}>
                    Analizza partita
                  </Button>
                )}
                <div className="secondary-actions">
                  <Button
                    variant="outline"
                    className="action-button"
                    onClick={undoMove}
                    disabled={history.length === 0}
                  >
                    <Undo2 aria-hidden="true" />
                    Annulla
                  </Button>
                  <Button
                    variant="outline"
                    className="action-button rotate-button"
                    onClick={() => setIsFlipped((flipped) => !flipped)}
                    aria-pressed={isFlipped}
                  >
                    <RotateCcw aria-hidden="true" />
                    Ruota
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

        </aside>
      </div>

      <Dialog
        open={promotionMove !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPromotionMove(null);
            setSelectedSquare(null);
          }
        }}
      >
        <DialogContent className="promotion-dialog">
          <DialogHeader>
            <DialogTitle>Promuovi il pedone</DialogTitle>
            <DialogDescription>
              Scegli il pezzo in cui trasformare il pedone.
            </DialogDescription>
          </DialogHeader>
          <div className="promotion-choices">
            {promotionMove &&
              PROMOTION_PIECES.map((piece) => (
                <Button
                  key={piece}
                  variant="outline"
                  className="promotion-choice"
                  aria-label={`Promuovi a ${PROMOTION_LABELS[piece]}`}
                  onClick={() => playMove(promotionMove.from, promotionMove.to, piece)}
                >
                  <span className={cn("promotion-glyph", promotionMove.color === "w" ? "piece-white" : "piece-black")}>
                    {PIECE_GLYPHS[promotionMove.color][piece]}
                  </span>
                  <span>{PROMOTION_LABELS[piece]}</span>
                </Button>
              ))}
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function PlayerStrip({
  color,
  isActive,
  isWinner,
  outcome,
  material,
}: {
  color: Color;
  isActive: boolean;
  isWinner: boolean;
  outcome: GameOutcome;
  material: MaterialSummary;
}) {
  const labels: Record<CapturablePiece, [string, string]> = {
    p: ["pedone", "pedoni"],
    n: ["cavallo", "cavalli"],
    b: ["alfiere", "alfieri"],
    r: ["torre", "torri"],
    q: ["donna", "donne"],
  };
  const pieces = material.captured[color];
  const capturedColor = color === "w" ? "b" : "w";
  const advantage = color === "w"
    ? Math.max(0, material.advantage)
    : Math.max(0, -material.advantage);
  return (
    <div className={cn("player-strip", isActive && "player-strip--active")}>
      <div className={cn("player-avatar", color === "w" ? "player-avatar--white" : "player-avatar--black")}>
        {color === "w" ? "♔" : "♚"}
      </div>
      <div className="player-details">
        <span className="player-name">Giocatore {color === "w" ? "1" : "2"}</span>
        <span className="player-color">{color === "w" ? "BIANCO" : "NERO"}</span>
      </div>
      <div className="player-turn">
        {(["q", "r", "b", "n", "p"] as CapturablePiece[]).map((piece) => {
          const count = pieces[piece];
          if (!count) return null;
          const [singular, plural] = labels[piece];
          return (
            <span
              className="player-captured-piece"
              key={piece}
              role="img"
              aria-label={`${count} ${count === 1 ? singular : plural} catturat${count === 1 ? "o" : "i"}`}
            >
              <Image
                src={`/pieces/cburnett/${capturedColor}${piece.toUpperCase()}.svg`}
                alt=""
                width={16}
                height={16}
                aria-hidden="true"
              />
              {count > 1 && <span aria-hidden="true">×{count}</span>}
            </span>
          );
        })}
        {advantage > 0 && (
          <span className="player-material-advantage" aria-label={`Vantaggio di ${advantage} punti materiale`}>
            +{advantage}
          </span>
        )}
        {isWinner ? (
          <Badge className="winner-badge">Vincitore</Badge>
        ) : isActive ? (
          <span className="active-turn"><span /> Tocca a lui</span>
        ) : outcome.type !== "active" ? (
          <span className="finished-label">Partita terminata</span>
        ) : null}
      </div>
    </div>
  );
}
