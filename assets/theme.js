// Aplicar a preferência antes da primeira pintura, inclusive nos guias.
(() => {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  let button;

  function render(dark = system.matches) {
    root.dataset.theme = dark ? "dark" : "light";
    if (!button) return;
    const en = root.lang.startsWith("en");
    button.title = dark
      ? (en ? "Switch to light mode" : "Ativar modo claro")
      : (en ? "Switch to dark mode" : "Ativar modo escuro");
    button.setAttribute("aria-label", button.title);
  }

  render();
  system.addEventListener("change", () => render());
  window.addEventListener("pageshow", event => {
    if (event.persisted) render();
  });
  document.addEventListener("DOMContentLoaded", () => {
    button = document.createElement("button");
    button.type = "button";
    button.className = "theme-toggle";
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path class="moon" d="M20.8 13.2A9 9 0 0 1 10.8 3a9.1 9.1 0 1 0 10 10.2Z"/>
      <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>
    </svg>`;
    // A troca manual vale até a próxima mudança do sistema ou recarga.
    button.onclick = () => render(root.dataset.theme !== "dark");
    render();
    document.querySelector("header .langs, header .button").before(button);
  });
})();
