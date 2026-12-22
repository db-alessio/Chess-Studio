export {
  DEFAULT_SETTINGS,
  parseSettings,
  settingsSchema,
  type AppSettings,
  type BoardSet,
  type ThemePreference,
} from "./schema";
export {
  SETTINGS_STORAGE_KEY,
  applySettingsToDocument,
  readSettings,
  updateSettings,
  useSettings,
  writeSettings,
} from "./storage";
export { SettingsPage } from "./settings-page";
