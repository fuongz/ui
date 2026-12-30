const script = `(function () {
  var mode;
  try {
    mode = localStorage.getItem("theme");
  } catch (e) {}
  if (mode !== "light" && mode !== "dark") mode = "system";
  document.documentElement.dataset.themeMode = mode;
})()`;

// Render it in <head>.
export function ThemeModeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
