"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { resetPassword, signIn, signUp } from "../server/actions";

export function AuthPage({
  nextPath,
  initialError,
}: {
  nextPath: string;
  initialError?: string | null;
}) {
  const [tab, setTab] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(initialError ?? null);

  async function submit() {
    setBusy(true);
    setMessage(null);
    const result = tab === "forgot"
      ? await resetPassword({ email })
      : tab === "signin"
        ? await signIn({ email, password }, nextPath)
        : await signUp({ email, password });
    setBusy(false);
    if (tab === "forgot") {
      setMessage("Se l'account esiste, riceverai un'email.");
      return;
    }
    if (result.ok) {
      setMessage("confirmation" in result && result.confirmation
        ? "Controlla la tua email per confermare l'account"
        : "Accesso completato.");
    } else {
      setMessage(result.reason);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-tabs">
          <Button aria-pressed={tab === "signin"} onClick={() => setTab("signin")}>Accedi</Button>
          <Button aria-pressed={tab === "signup"} onClick={() => setTab("signup")}>Crea account</Button>
        </div>
        <label>
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        {tab !== "forgot" && (
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
        )}
        {tab === "signin" && (
          <button
            type="button"
            className="auth-forgot-link"
            onClick={() => {
              setMessage(null);
              setTab("forgot");
            }}
          >
            Password dimenticata?
          </button>
        )}
        {tab === "forgot" && (
          <button type="button" className="auth-forgot-link" onClick={() => setTab("signin")}>
            Torna ad accedere
          </button>
        )}
        {message && <p role="alert">{message}</p>}
        <Button disabled={busy} onClick={() => void submit()}>
          {busy
            ? "Attendi…"
            : tab === "forgot"
              ? "Invia email"
              : tab === "signin"
                ? "Accedi"
                : "Crea account"}
        </Button>
      </section>
    </main>
  );
}
