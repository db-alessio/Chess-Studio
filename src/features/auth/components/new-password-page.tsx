"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { updatePassword } from "../server/actions";

export function NewPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setMessage(null);
    const result = await updatePassword({ password, confirmation });
    setBusy(false);
    if (!result.ok) setMessage(result.reason);
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Nuova password</h1>
        <label>
          Password
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <label>
          Conferma password
          <input
            type="password"
            autoComplete="new-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </label>
        {message && <p role="alert">{message}</p>}
        <Button disabled={busy} onClick={() => void submit()}>
          {busy ? "Attendi…" : "Aggiorna password"}
        </Button>
      </section>
    </main>
  );
}
