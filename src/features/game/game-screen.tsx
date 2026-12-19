"use client";

import { Chess, type Move } from "chess.js";
import {
  ArrowsLeftRight as ArrowLeftRight,
  Check,
  Crown,
  Plus,
  ClockCounterClockwise as RotateCcw,
  ArrowUUpLeft as Undo2,
  UsersThree as Users,
} from "@/components/ui/phosphor-icons";
import { useMemo, useState } from "react";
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
  GUARD_DEFAULT,
  GuardBanner,
  INSTRUCTOR_ELO_DEFAULT,
  InstructorPanel,
  getGuardState,
  getPersonaForElo,
  plyKey,
  useInstructor,
  type GuardLevel,
  type MoveReview,
} from "@/features/instructor";
import {
  RANK_INFO,
  getGameOutcome,
  getLegalMoves,
  getOpening,
  type Color,
  type DrawReason,
  type GameOutcome,
  type PromotionPiece,
  type Square,
} from "@/lib/chess";
import { cn } from "@/lib/utils";

const PIECE_NAMES = {
  p: "pedone",
  n: "cavallo",
  b: "alfiere",
  r: "torre",
  q: "donna",
  k: "re",
} as const;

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

function RankMark({ review }: { review: MoveReview | null | undefined }) {
  if (!review) return null;
  const info = RANK_INFO[review.rank];
  return (
    <span
      className={cn("move-rank", `rank--${review.rank}`)}
      role="img"
      aria-label={info.label}
      title={info.label}
    >
      {info.symbol}
    </span>
  );
}

export function GameScreen() {
  const [game, setGame] = useState(() => new Chess());
  const [revision, setRevision] = useState(0);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [promotionMove, setPromotionMove] = useState<{
    from: Square;
    to: Square;
    color: Color;
  } | null>(null);
  const [instructorEnabled, setInstructorEnabled] = useState(false);
  const [instructorElo, setInstructorElo] = useState(INSTRUCTOR_ELO_DEFAULT);
  const [guardLevel, setGuardLevel] = useState<GuardLevel>(GUARD_DEFAULT);
  const [openingId, setOpeningId] = useState("");
  const [acknowledged, setAcknowledged] = useState<ReadonlySet<string>>(() => new Set());

  const board = game.board();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `revision` invalida la memo dopo ogni mossa su `game` (mutabile)
  const history = useMemo(() => game.history({ verbose: true }), [game, revision]);
  const outcome = getGameOutcome(game);
  const lastMove = history.at(-1);
  const legalMoves = selectedSquare ? getLegalMoves(game, selectedSquare) : [];
  const legalTargets = new Set(legalMoves.map((move) => move.to));
  const checkedKing = outcome.type === "active" && outcome.inCheck
    ? board.flat().find((piece) => piece?.type === "k" && piece.color === game.turn())?.square
    : undefined;

  const opening = getOpening(openingId);
  const persona = getPersonaForElo(instructorElo);
  const instructor = useInstructor({
    moves: history,
    enabled: instructorEnabled,
    elo: instructorElo,
    repertoire: opening,
  });
  const lastReview = instructorEnabled ? (instructor.reviews.at(-1) ?? null) : null;

  const lastKey = lastMove ? plyKey(history.length - 1, lastMove) : null;
  const guard = getGuardState({
    enabled: instructorEnabled,
    level: guardLevel,
    engineError: instructor.error !== null,
    moveCount: history.length,
    lastKey,
    lastReview: instructor.reviews.at(-1),
    acknowledged,
  });
  // Mentre l'istruttore controlla o segnala un errore, la scacchiera non accetta mosse.
  const inputLocked = guard.status !== "idle";

  function refreshGame() {
    setRevision((value) => value + 1);
  }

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

  function handleDrop(event: React.DragEvent<HTMLButtonElement>, target: Square) {
    event.preventDefault();
    const source = event.dataTransfer.getData("text/plain");
    if (isSquare(source)) {
      playMove(source, target);
    }
  }

  function resetGame() {
    setGame(new Chess());
    setSelectedSquare(null);
    setPromotionMove(null);
    setAcknowledged(new Set());
    refreshGame();
  }

  function undoMove() {
    if (game.undo()) {
      setSelectedSquare(null);
      setPromotionMove(null);
      refreshGame();
    }
  }

  function acknowledgeLastMove() {
    if (lastKey) {
      setAcknowledged((previous) => new Set(previous).add(lastKey));
    }
  }

  function toggleInstructor(enabled: boolean) {
    setInstructorEnabled(enabled);
    if (enabled) instructor.retry();
  }

  const moveRows: { number: number; white: Move; black?: Move }[] = [];
  for (let index = 0; index < history.length; index += 2) {
    const white = history[index];
    if (white) {
      moveRows.push({ number: Math.floor(index / 2) + 1, white, black: history[index + 1] });
    }
  }

  const canDrag = (piece: { color: Color } | null | undefined) =>
    piece?.color === game.turn() && outcome.type === "active" && !inputLocked;

  return (
    <main className="game-workspace">
      <header className="app-header">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <Crown size={19} strokeWidth={1.7} />
          </div>
          <div>
            <p className="brand-name">Chess Studio</p>
            <p className="brand-caption">Il piacere di una partita, senza distrazioni</p>
          </div>
        </div>
        <div className="local-badge">
          <span className="local-indicator" />
          <span>PARTITA LOCALE</span>
          <span className="local-divider" />
          <Users size={14} aria-hidden="true" />
          <span>2 giocatori</span>
        </div>
      </header>

      <div className="game-heading">
        <div>
          <p className="eyebrow">ALLO STESSO DISPOSITIVO</p>
          <h1>La scacchiera è vostra.</h1>
          <p className="heading-subtitle">
            Fate una mossa a turno e passate il dispositivo.
          </p>
        </div>
        <Badge variant="outline" className="game-mode-badge">
          <span className="badge-dot" />
          Nessun orologio
        </Badge>
      </div>

      <div className="game-layout">
        <section className="board-column" aria-label="Partita">
          <PlayerStrip
            color="b"
            isActive={outcome.type === "active" && outcome.turn === "b"}
            isWinner={outcome.type === "checkmate" && outcome.winner === "b"}
            outcome={outcome}
          />

          <div className="board-frame">
            <div className="chessboard" role="group" aria-label="Scacchiera">
              {Array.from({ length: 8 }, (_, row) =>
                Array.from({ length: 8 }, (_, column) => {
                  const boardRow = isFlipped ? 7 - row : row;
                  const boardColumn = isFlipped ? 7 - column : column;
                  const piece = board[boardRow]?.[boardColumn];
                  const square = `${String.fromCharCode(97 + boardColumn)}${8 - boardRow}` as Square;
                  const isLight = (boardRow + boardColumn) % 2 === 0;
                  const isSelected = selectedSquare === square;
                  const isTarget = legalTargets.has(square);
                  const isLastMove = lastMove?.from === square || lastMove?.to === square;
                  const isCheckedKing = checkedKing === square;
                  const rank = square[1];
                  const file = square[0];
                  const badge = lastReview && lastMove?.to === square ? lastReview : null;

                  return (
                    <button
                      key={square}
                      type="button"
                      aria-label={`${square}, ${piece ? `${PIECE_NAMES[piece.type]} ${colorName(piece.color).toLowerCase()}` : "vuota"}`}
                      aria-pressed={isSelected}
                      aria-disabled={outcome.type !== "active" || inputLocked}
                      data-square={square}
                      data-testid={`square-${square}`}
                      data-legal={isTarget ? "true" : undefined}
                      className={cn(
                        "chess-square",
                        isLight ? "chess-square--light" : "chess-square--dark",
                        isSelected && "chess-square--selected",
                        isLastMove && "chess-square--last-move",
                        isCheckedKing && "chess-square--check",
                      )}
                      onClick={() => selectSquare(square)}
                      onDragStart={(event) => {
                        if (!canDrag(piece)) {
                          event.preventDefault();
                          return;
                        }
                        event.dataTransfer.setData("text/plain", square);
                        event.dataTransfer.effectAllowed = "move";
                        setSelectedSquare(square);
                      }}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => handleDrop(event, square)}
                      draggable={canDrag(piece)}
                    >
                      {piece && (
                        <span
                          aria-hidden="true"
                          className={cn("chess-piece", piece.color === "w" ? "piece-white" : "piece-black")}
                        >
                          {PIECE_GLYPHS[piece.color][piece.type]}
                        </span>
                      )}
                      {isTarget && (
                        <span
                          aria-hidden="true"
                          className={cn("move-indicator", piece && "move-indicator--capture")}
                        />
                      )}
                      {badge && (
                        <span
                          aria-hidden="true"
                          className={cn("rank-badge", `rank--${badge.rank}`)}
                        >
                          {RANK_INFO[badge.rank].symbol}
                        </span>
                      )}
                      {column === 0 && <span className="rank-label">{rank}</span>}
                      {row === 7 && <span className="file-label">{file}</span>}
                    </button>
                  );
                }),
              )}
            </div>
          </div>

          <GuardBanner
            persona={persona}
            state={guard}
            onRetry={undoMove}
            onContinue={acknowledgeLastMove}
            onSkip={acknowledgeLastMove}
          />

          <PlayerStrip
            color="w"
            isActive={outcome.type === "active" && outcome.turn === "w"}
            isWinner={outcome.type === "checkmate" && outcome.winner === "w"}
            outcome={outcome}
          />
          <p className="board-hint">
            <span className="hint-dot" />
            Seleziona un pezzo, poi una casa evidenziata
          </p>
        </section>

        <aside className="game-sidebar">
          <InstructorPanel
            enabled={instructorEnabled}
            onEnabledChange={toggleInstructor}
            elo={instructorElo}
            onEloChange={setInstructorElo}
            persona={persona}
            guardLevel={guardLevel}
            onGuardLevelChange={setGuardLevel}
            opening={opening}
            onOpeningChange={setOpeningId}
            moveCount={history.length}
            lastReview={lastReview}
            busy={instructor.busy}
            error={instructor.error}
            onRetry={instructor.retry}
          />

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
                      const whiteIndex = (number - 1) * 2;
                      return (
                        <div className="move-row" key={number}>
                          <span className="move-number">{number}.</span>
                          <span className={cn("move-san", history.at(-1) === white && "move-san--latest")}>
                            {white.san}
                            {instructorEnabled && <RankMark review={instructor.reviews[whiteIndex]} />}
                          </span>
                          <span className={cn("move-san", history.at(-1) === black && "move-san--latest")}>
                            {black?.san ?? "…"}
                            {instructorEnabled && black && (
                              <RankMark review={instructor.reviews[whiteIndex + 1]} />
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="game-actions">
                <Button className="new-game-button" onClick={resetGame}>
                  <Plus aria-hidden="true" />
                  Nuova partita
                </Button>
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

          <div className="privacy-note">
            <span className="privacy-icon" aria-hidden="true">✦</span>
            <p>
              <strong>Solo voi, la scacchiera e una sfida.</strong>
              <span>Nessun account. Nessuna partita online.</span>
            </p>
          </div>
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
}: {
  color: Color;
  isActive: boolean;
  isWinner: boolean;
  outcome: GameOutcome;
}) {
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
