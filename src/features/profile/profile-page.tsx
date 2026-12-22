"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { changePassword, signOut, updateDisplayName } from "@/features/auth";
import type { ProfileStatistics } from "./statistics";

export function ProfilePage({
  email,
  displayName,
  statistics,
  statisticsError,
}: {
  email: string;
  displayName: string;
  statistics: ProfileStatistics;
  statisticsError: boolean;
}) {
  const [name, setName] = useState(displayName);
  const [password, setPassword] = useState("");
  const [nameMessage, setNameMessage] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [busyName, setBusyName] = useState(false);
  const [busyPassword, setBusyPassword] = useState(false);

  async function saveName() {
    setBusyName(true);
    setNameMessage(null);
    const result = await updateDisplayName(name);
    setBusyName(false);
    setNameMessage(result.ok ? "Nome visualizzato salvato." : result.reason);
  }

  async function savePassword() {
    setBusyPassword(true);
    setPasswordMessage(null);
    const result = await changePassword({ password });
    setBusyPassword(false);
    if (result.ok) setPassword("");
    setPasswordMessage(result.ok ? "Password aggiornata." : result.reason);
  }

  return (
    <main className="profile-page">
      <header className="profile-heading">
        <p className="eyebrow">ACCOUNT</p>
        <h1>Profilo</h1>
      </header>

      <section className="profile-section" aria-labelledby="identity-heading">
        <h2 id="identity-heading">Identità</h2>
        <p className="profile-email"><strong>Email:</strong> {email}</p>
        <label className="profile-field" htmlFor="display-name">
          <span>Nome visualizzato</span>
          <input
            id="display-name"
            type="text"
            minLength={2}
            maxLength={30}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        {nameMessage && <p className="profile-message" role="status">{nameMessage}</p>}
        <Button type="button" disabled={busyName} onClick={() => void saveName()}>
          {busyName ? "Attendi…" : "Salva nome"}
        </Button>
      </section>

      <section className="profile-section" aria-labelledby="password-heading">
        <h2 id="password-heading">Cambia password</h2>
        <label className="profile-field" htmlFor="profile-password">
          <span>Nuova password</span>
          <input
            id="profile-password"
            type="password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
          />
        </label>
        {passwordMessage && <p className="profile-message" role="status">{passwordMessage}</p>}
        <Button type="button" disabled={busyPassword} onClick={() => void savePassword()}>
          {busyPassword ? "Attendi…" : "Aggiorna password"}
        </Button>
      </section>

      <section className="profile-section" aria-labelledby="statistics-heading">
        <h2 id="statistics-heading">Statistiche</h2>
        {statisticsError ? (
          <p role="alert">Statistiche non disponibili.</p>
        ) : statistics.total === 0 ? (
          <p>Non hai ancora partite salvate.</p>
        ) : (
          <>
            <div className="profile-stat-grid">
              <div><strong>{statistics.total}</strong><span>Partite totali</span></div>
              <div><strong>{statistics.modes.bot}</strong><span>Contro il bot</span></div>
              <div><strong>{statistics.modes.instructor}</strong><span>Istruttore</span></div>
              <div><strong>{statistics.modes.local}</strong><span>2 giocatori</span></div>
              <div><strong>{statistics.modes.import}</strong><span>Importate</span></div>
              <div><strong>{statistics.wins}</strong><span>Vittorie</span></div>
              <div><strong>{statistics.draws}</strong><span>Patte</span></div>
              <div><strong>{statistics.losses}</strong><span>Sconfitte</span></div>
            </div>
            <p className="profile-stat-note">Vittorie, patte e sconfitte includono solo bot e istruttore con colore utente.</p>
          </>
        )}
      </section>

      <section className="profile-section profile-logout" aria-labelledby="logout-heading">
        <h2 id="logout-heading">Sessione</h2>
        <form action={signOut}>
          <Button type="submit" variant="outline">Esci</Button>
        </form>
      </section>
    </main>
  );
}
