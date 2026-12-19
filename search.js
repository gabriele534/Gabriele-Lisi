(() => {
  const entries = [
    { label: "Montature", href: "#montature", keywords: "occhiali montature lenti sole vista brand" },
    { label: "Servizi", href: "#servizi", keywords: "servizi occhiali visita regolazioni assistenza" },
    { label: "Su misura", href: "#lenti", keywords: "lenti progressive contatto configurazione" },
    { label: "Prenota un appuntamento", href: "#appuntamento", keywords: "prenotazione appuntamento consulenza" },
    { label: "Recensioni", href: "#recensioni", keywords: "clienti recensioni opinioni" },
    { label: "Contatti e dove siamo", href: "#dove", keywords: "indirizzo cecina telefono orari mappa" },
    { label: "Privacy policy", href: "privacy.html", keywords: "privacy cookie dati personali" }
  ];

  document.querySelectorAll(".desktop-search, .mobile-search").forEach((form) => {
    const input = form.querySelector("input");
    const results = form.querySelector("ul");
    if (!input || !results) return;

    const closeResults = () => {
      results.hidden = true;
      results.replaceChildren();
    };

    const navigate = (entry) => {
      closeResults();
      if (form.classList.contains("mobile-search")) {
        document.querySelector(".mobile-menu-close")?.click();
      }
      if (entry.href.startsWith("#")) {
        const target = document.querySelector(entry.href);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.location.href = entry.href;
      }
    };

    input.addEventListener("input", () => {
      const query = input.value.trim().toLowerCase();
      if (!query) {
        closeResults();
        return;
      }

      const matches = entries
        .filter((entry) => `${entry.label} ${entry.keywords}`.toLowerCase().includes(query))
        .slice(0, 5);

      results.replaceChildren();
      for (const entry of matches) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = entry.label;
        button.addEventListener("click", () => navigate(entry));
        item.append(button);
        results.append(item);
      }
      results.hidden = matches.length === 0;
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const query = input.value.trim().toLowerCase();
      if (!query) return;
      const match = entries.find((entry) =>
        `${entry.label} ${entry.keywords}`.toLowerCase().includes(query)
      );
      if (match) navigate(match);
    });

    document.addEventListener("click", (event) => {
      if (!form.contains(event.target)) closeResults();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelectorAll(".desktop-search ul, .mobile-search ul").forEach((results) => {
        results.hidden = true;
        results.replaceChildren();
      });
    }
  });
})();
