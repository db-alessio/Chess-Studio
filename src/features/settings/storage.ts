"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  DEFAULT_SETTINGS,
  parseSettings,
  type AppSettings,
  type ThemePreference,
} from "./schema";

export const SETTINGS_STORAGE_KEY = "chess-studio:settings";
const SETTINGS_EVENT = "chess-studio:settings";
let cachedRaw: string | null = null;
let cachedSettings: AppSettings = { ...DEFAULT_SETTINGS };
let cacheInitialized = false;

export function readSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (cacheInitialized && raw === cachedRaw) return cachedSettings;
    const next = raw ? parseSettings(JSON.parse(raw)) : { ...DEFAULT_SETTINGS };
    cachedRaw = raw;
    cachedSettings = next;
    cacheInitialized = true;
    return next;
  } catch {
    cachedRaw = null;
    cachedSettings = { ...DEFAULT_SETTINGS };
    cacheInitialized = true;
    return cachedSettings;
  }
}

export function writeSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}

export function applySettingsToDocument(settings: AppSettings): void {
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = settings.theme === "dark" || (settings.theme === "system" && prefersDark);
  root.classList.toggle("dark", isDark);
  root.dataset.board = settings.boardSet;
}

function subscribeSettings(onStoreChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SETTINGS_STORAGE_KEY || event.key === null) onStoreChange();
  };
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  window.addEventListener("storage", onStorage);
  window.addEventListener(SETTINGS_EVENT, onStoreChange);
  media.addEventListener("change", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SETTINGS_EVENT, onStoreChange);
    media.removeEventListener("change", onStoreChange);
  };
}

function getSettingsSnapshot(): AppSettings {
  return readSettings();
}

const SETTINGS_SERVER_SNAPSHOT = { ...DEFAULT_SETTINGS };

function getSettingsServerSnapshot(): AppSettings {
  return SETTINGS_SERVER_SNAPSHOT;
}

export function useSettings(): AppSettings {
  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getSettingsServerSnapshot,
  );

  useEffect(() => {
    applySettingsToDocument(settings);
  }, [settings]);

  return settings;
}

export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  const next = parseSettings({ ...readSettings(), ...patch });
  writeSettings(next);
  applySettingsToDocument(next);
  return next;
}

export function setTheme(theme: ThemePreference): void {
  updateSettings({ theme });
}
