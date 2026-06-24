/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 * Tudo atrás de `import.meta.env.DEV && isBrowser()` → some no `vite build`.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://atmusbr.github.io/theme.json";
  const BACKGROUND_URL = "https://atmusbr.github.io/background-blur.jpg";
  const FAVICON_URL = "https://atmusbr.github.io/favicon.png";

  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "boosting";
  }

  const realFetch = window.fetch.bind(window);

  // Tema: busca o JSON real do CDN; fallback com `main` válido (loadTheme deriva
  // de hexToRgb(main), então o fallback precisa ter cor — `{}` quebraria).
  let themeCache = null;
  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {
        main: "#7826ff",
        mainText: "#ffffff",
        shadow: true,
        currency: "$",
      };
    }
    return themeCache;
  };

  const pendings = [
    {
      Number: 1,
      Vehicle: "Pfister 811",
      Value: 12500,
      Class: 6,
      Scratch: true,
    },
    {
      Number: 2,
      Vehicle: "Ocelot Pariah",
      Value: 8000,
      Class: 5,
      Scratch: false,
    },
    {
      Number: 3,
      Vehicle: "Annis Elegy RH8",
      Value: 3200,
      Class: 3,
      Scratch: true,
    },
  ];

  const callbacks = {
    Theme: () => getTheme(),
    Pending: () => pendings,
    Active: () => ({ Number: 1, Vehicle: "Pfister 811", Timer: 600 }),
    Accept: () => true,
    Decline: () => true,
    Scratch: () => true,
    Transfer: () => true,
    Close: () => ({}),
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:boosting|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const method = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    // Payload de Open = [experience, levels]
    open: (experience = 1500, levels = [0, 100, 250, 500, 1000, 2000]) =>
      send("Open", [experience, levels]),
    close: () => send("Close"),
  };

  setTimeout(() => {
    window.nui.open();
    console.log(
      [
        "%c[mock] Helpers (window.nui):",
        "  nui.open(experience, levels)   // abre a NUI",
        "  nui.close()                    // fecha",
      ].join("\n"),
      "font-weight:bold",
    );
  }, 50);
}
