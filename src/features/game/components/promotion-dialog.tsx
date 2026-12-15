"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PromotionPiece } from "@/lib/chess";
import type { PromotionRequest } from "../use-local-game";
import { cburnettPieces } from "./cburnett-pieces";

const PROMOTION_PIECES: PromotionPiece[] = ["q", "r", "b", "n"];
const PROMOTION_LABELS: Record<PromotionPiece, string> = {
  q: "Donna",
  r: "Torre",
  b: "Alfiere",
  n: "Cavallo",
};

export function PromotionDialog({
  request,
  onChoose,
  onClose,
}: {
  request: PromotionRequest | null;
  onChoose: (piece: PromotionPiece) => void;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={request !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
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
          {request &&
            PROMOTION_PIECES.map((piece) => {
              const PieceSvg = cburnettPieces[`${request.color}${piece.toUpperCase()}`];
              return (
                <Button
                  key={piece}
                  variant="outline"
                  className="promotion-choice"
                  aria-label={`Promuovi a ${PROMOTION_LABELS[piece]}`}
                  onClick={() => onChoose(piece)}
                >
                  <span className="promotion-glyph">
                    <PieceSvg />
                  </span>
                  <span>{PROMOTION_LABELS[piece]}</span>
                </Button>
              );
            })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
