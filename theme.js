export const THEME_QUERY = "(prefers-color-scheme: dark)";

export function normalizeTheme(value) {
  return value === "light" || value === "dark" ? value : "system";
}

export function themeIsLight(mode, systemDark) {
  return mode === "light" || (normalizeTheme(mode) === "system" && !systemDark);
}

export function readTheme() {
  try {
    return normalizeTheme(localStorage.getItem("theme"));
  } catch {
    return "system";
  }
}

export function saveTheme(mode) {
  try {
    localStorage.setItem("theme", normalizeTheme(mode));
  } catch {}
}
