"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { signIn, signUp } from "../server/actions";

export function AuthPage({ nextPath }: { nextPath: string }) {
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setMessage(null);
    const result = tab === "signin"
      ? await signIn({ email, password }, nextPath)
      : await signUp({ email, password });
    setBusy(false);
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
        <label>
          Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        {message && <p role="alert">{message}</p>}
        <Button disabled={busy} onClick={() => void submit()}>
          {busy ? "Attendi…" : tab === "signin" ? "Accedi" : "Crea account"}
        </Button>
      </section>
    </main>
  );
}
