"use client";

import { AuthNavStatus } from "@/features/auth";
import Link from "next/link";
import { GUARD_LEVELS, InstructorAvatar } from "@/features/instructor";
import { getPersonaForElo, PERSONAS } from "@/features/instructor/personas";
import { ENGINE_ELO_MAX, ENGINE_ELO_MIN } from "@/features/game/bot-strength";
import { SoundMuteButton } from "@/lib/sound/mute-button";
import {
  updateSettings,
  useSettings,
  type BoardSet,
  type ThemePreference,
} from ".";

export function SettingsPage() {
  const settings = useSettings();
  const instructorPersona = getPersonaForElo(settings.instructorElo);

  function changeTheme(theme: ThemePreference) {
    updateSettings({ theme });
  }

  function changeBoardSet(boardSet: BoardSet) {
    updateSettings({ boardSet });
  }

  return (
    <main className="settings-page">
      <header className="settings-heading">
        <p className="eyebrow">PREFERENZE</p>
        <h1>Impostazioni</h1>
      </header>

      <Link className="settings-history-link" href="/storico">
        Storico
      </Link>

      <section className="settings-section" aria-labelledby="theme-heading">
        <h2 id="theme-heading">Tema</h2>
        <div className="settings-segments">
          {([
            ["dark", "Scuro"],
            ["light", "Chiaro"],
            ["system", "Sistema"],
          ] as const).map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={`settings-option${settings.theme === value ? " settings-option--active" : ""}`}
              aria-pressed={settings.theme === value}
              onClick={() => changeTheme(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section" aria-labelledby="board-heading">
        <h2 id="board-heading">Colori scacchiera</h2>
        <div className="settings-board-options">
          {([
            ["classic", "Attuale"],
            ["green", "Verde"],
            ["blue", "Blu"],
          ] as const).map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={`settings-board-option${settings.boardSet === value ? " settings-board-option--active" : ""}`}
              aria-pressed={settings.boardSet === value}
              onClick={() => changeBoardSet(value)}
            >
              <span className={`settings-board-preview settings-board-preview--${value}`} aria-hidden="true">
                {Array.from({ length: 16 }, (_, index) => (
                  <span key={index} className={(Math.floor(index / 4) + index % 4) % 2 === 0 ? "is-light" : "is-dark"} />
                ))}
              </span>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section" aria-labelledby="display-heading">
        <h2 id="display-heading">Visualizzazione</h2>
        <SoundMuteButton />
        <label className="settings-toggle">
          <span>Coordinate</span>
          <input
            type="checkbox"
            checked={settings.coordinates}
            onChange={(event) => updateSettings({ coordinates: event.target.checked })}
          />
        </label>
        <label className="settings-toggle">
          <span>Animazioni</span>
          <input
            type="checkbox"
            checked={settings.animations}
            onChange={(event) => updateSettings({ animations: event.target.checked })}
          />
        </label>
      </section>

      <section className="settings-section" aria-labelledby="game-heading">
        <h2 id="game-heading">Predefiniti di partita</h2>
        <label className="settings-field" htmlFor="settings-bot-level">
          <span>Elo del Motore: <strong>{settings.engineElo === "max" ? "Massima" : settings.engineElo}</strong></span>
          <input
            id="settings-bot-level"
            type="range"
            min={ENGINE_ELO_MIN}
            max={ENGINE_ELO_MAX}
            step={50}
            value={settings.engineElo === "max" ? ENGINE_ELO_MAX : settings.engineElo}
            onChange={(event) => updateSettings({ engineElo: Number(event.target.value) })}
          />
        </label>
        <label className="settings-field" htmlFor="settings-instructor-elo">
          <span>Elo istruttore: <strong>{settings.instructorElo}</strong></span>
          <div className="instructor-persona-list" role="radiogroup" aria-label="Istruttore">
            {PERSONAS.map((persona) => (
              <button
                type="button"
                key={persona.id}
                className={`instructor-persona-card${persona.id === instructorPersona.id ? " instructor-persona-card--active" : ""}`}
                role="radio"
                aria-checked={persona.id === instructorPersona.id}
                onClick={() => updateSettings({ instructorElo: persona.elo })}
              >
                <InstructorAvatar persona={persona} />
                <span className="instructor-persona-name">{persona.name}</span>
                <span className="instructor-persona-title">{persona.title}</span>
                <span className="instructor-persona-range">{persona.eloMin}–{persona.eloMax}</span>
              </button>
            ))}
          </div>
          <input
            id="settings-instructor-elo"
            type="range"
            min={instructorPersona.eloMin}
            max={instructorPersona.eloMax}
            step={100}
            value={settings.instructorElo}
            onChange={(event) => updateSettings({ instructorElo: Number(event.target.value) })}
          />
        </label>
        <div className="settings-field">
          <span>Livello della guardia</span>
          <div className="settings-segments">
            {GUARD_LEVELS.map((level) => (
              <button
                type="button"
                key={level.id}
                className={`settings-option${settings.guardLevel === level.id ? " settings-option--active" : ""}`}
                aria-pressed={settings.guardLevel === level.id}
                onClick={() => updateSettings({ guardLevel: level.id })}
              >
                {level.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="settings-section" aria-labelledby="account-heading">
        <h2 id="account-heading">Account</h2>
        <div className="settings-account">
          <Link className="settings-profile-link" href="/profilo">Profilo</Link>
          <AuthNavStatus />
        </div>
      </section>
    </main>
  );
}
