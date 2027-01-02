// Run before the application so the first paint and loader follow the theme.
(() => {
  const root = document.documentElement;
  let mode = "system";
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") mode = saved;
  } catch {}
  root.dataset.theme = mode === "system"
    ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : mode;
  const favicon = document.getElementById("site-favicon");
  if (favicon) favicon.href = "./icon-" + root.dataset.theme + ".svg";
  root.dataset.loading = "true";
  root.dataset.bootAt = String(performance.now());
  // A failed module must never leave a permanent splash screen.
  setTimeout(() => { delete root.dataset.loading; }, 8000);
})();
