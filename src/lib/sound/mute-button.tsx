"use client";

import { useState } from "react";
import { readSoundMuted, writeSoundMuted } from "./index";

export function SoundMuteButton() {
  const [muted, setMuted] = useState(readSoundMuted);

  function toggle() {
    const next = !muted;
    setMuted(next);
    writeSoundMuted(next);
  }

  return (
    <button
      type="button"
      className="sound-mute-button"
      aria-label={muted ? "Attiva suoni" : "Disattiva suoni"}
      aria-pressed={muted}
      onClick={toggle}
    >
      {muted ? "Suoni disattivati" : "Suoni attivi"}
    </button>
  );
}
