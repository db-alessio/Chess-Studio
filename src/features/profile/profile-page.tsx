"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { changePassword, signOut, updateDisplayName } from "@/features/auth";
import type { ProfileStatistics } from "./statistics";
import { Fire } from "@/components/ui/phosphor-icons";
import type { StreakResult } from "@/features/progress";

export function ProfilePage({
  email,
  displayName,
  statistics,
  statisticsError,
  userId,
  evilElo,
  eloProvisional,
  eloValidCount,
  streak,
}: {
  email: string;
  displayName: string;
  statistics: ProfileStatistics;
  statisticsError: boolean;
  userId: string;
  evilElo: number;
  eloProvisional: boolean;
  eloValidCount: number;
  streak: StreakResult;
}) {
  const [name, setName] = useState(displayName);
  const [password, setPassword] = useState("");
  const [nameMessage, setNameMessage] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [busyName, setBusyName] = useState(false);
  const [busyPassword, setBusyPassword] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem(`chess-studio-profile-photo:${userId}`);
    } catch {
      return null;
    }
  });
  const [photoMessage, setPhotoMessage] = useState<string | null>(null);
  const [manualElo, setManualElo] = useState(() => {
    if (typeof window === "undefined") return evilElo;
    try {
      const saved = localStorage.getItem(`chess-studio-evil-elo:${userId}`);
      return saved ? Number(saved) : evilElo;
    } catch {
      return evilElo;
    }
  });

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

  async function changeProfilePhoto(file: File | undefined) {
    setPhotoMessage(null);
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoMessage("Formato non supportato.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoMessage("La foto supera 5 MB.");
      return;
    }

    try {
      const bitmap = await createImageBitmap(file);
      const size = Math.min(bitmap.width, bitmap.height);
      const sx = Math.round((bitmap.width - size) / 2);
      const sy = Math.round((bitmap.height - size) / 2);
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const context = canvas.getContext("2d");
      if (!context) {
        setPhotoMessage("Impossibile elaborare la foto.");
        bitmap.close();
        return;
      }
      context.drawImage(bitmap, sx, sy, size, size, 0, 0, 128, 128);
      bitmap.close();
      const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
      localStorage.setItem(`chess-studio-profile-photo:${userId}`, dataUrl);
      setProfilePhoto(dataUrl);
      setPhotoMessage("Foto profilo aggiornata.");
    } catch {
      setPhotoMessage("Impossibile elaborare la foto.");
    }
  }

  function changeManualElo(elo: number) {
    setManualElo(elo);
    try {
      localStorage.setItem(`chess-studio-evil-elo:${userId}`, String(elo));
    } catch {
      // The estimated Elo remains available for this session.
    }
  }

  return (
    <main className="profile-page">
      <header className="profile-heading">
        <p className="eyebrow">ACCOUNT</p>
        <h1>Profilo</h1>
      </header>

      <section className="profile-section profile-streak-section" aria-label="Serie giornaliera">
        <Fire
          size={28}
          weight={streak.status === "spenta" ? "regular" : "fill"}
          aria-hidden="true"
        />
        <div>
          <span>Serie attuale</span>
          <strong>{streak.current} giorni</strong>
        </div>
        <div>
          <span>Record</span>
          <strong>{streak.best} giorni</strong>
        </div>
        <p>
          {streak.status === "accesa"
            ? "Serie al sicuro per oggi"
            : streak.status === "da-salvare"
              ? "Gioca oggi per non perderla"
              : "Serie spenta"}
        </p>
      </section>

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
        <div className="profile-photo-picker">
          {profilePhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="profile-photo-preview" src={profilePhoto} alt="Foto profilo" />
          ) : (
            <div className="profile-photo-preview profile-photo-preview--empty" aria-hidden="true">Tu</div>
          )}
          <label className="profile-field" htmlFor="profile-photo">
            <span>Foto profilo</span>
            <input
              id="profile-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => void changeProfilePhoto(event.target.files?.[0])}
            />
          </label>
        </div>
        {photoMessage && <p className="profile-message" role="status">{photoMessage}</p>}
        <div className="profile-elo">
          <strong>{eloProvisional ? "Stima provvisoria" : "Elo Chess Studio"}</strong>
          <span>{eloProvisional ? manualElo : evilElo}</span>
        </div>
        {eloProvisional && (
          <label className="profile-field" htmlFor="profile-evil-elo">
            <span>Scegli il tuo Elo iniziale</span>
            <input
              id="profile-evil-elo"
              type="range"
              min={100}
              max={3150}
              step={50}
              value={manualElo}
              onChange={(event) => changeManualElo(Number(event.target.value))}
            />
            <strong>{manualElo}</strong>
          </label>
        )}
        {eloValidCount > 0 && <p className="profile-message">{eloValidCount} partite valide nella stima.</p>}
        <Link className="profile-progress-link" href="/progressi">Vedi i tuoi progressi</Link>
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
