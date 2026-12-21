"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveGame } from "../server/save-game";
import type { SaveGameInput } from "../schemas";

export type SaveStatus = "idle" | "saving" | "saved" | "error" | "signed-out";

export function useSaveFinishedGame(input: SaveGameInput | null, enabled: boolean) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const attempted = useRef<string | null>(null);
  const [retryAttempt, setRetryAttempt] = useState(0);

  const execute = useCallback(async () => {
    if (!input || !enabled) return;
    attempted.current = input.clientGameId;
    setStatus("saving");
    const result = await saveGame(input);
    if (result.ok) setStatus("saved");
    else if (result.reason === "not-signed-in") setStatus("signed-out");
    else setStatus("error");
  }, [enabled, input]);

  useEffect(() => {
    if (!input || !enabled || attempted.current === input.clientGameId) return;
    void execute();
  }, [enabled, execute, input, retryAttempt]);

  const retry = useCallback(() => {
    attempted.current = null;
    setRetryAttempt((value) => value + 1);
  }, []);

  return { status, retry };
}
