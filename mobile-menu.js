(() => {
  const menu = document.querySelector("#mobile-menu");
  const openButton = document.querySelector("#mobile-menu-button");
  const backdrop = document.querySelector(".mobile-menu-backdrop");
  const closeButton = menu?.querySelector(".mobile-menu-close");
  let backdropTimer;

  if (!menu || !openButton || !backdrop || !closeButton) return;

  const closeMenu = (restoreFocus = true) => {
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    menu.inert = true;
    openButton.setAttribute("aria-expanded", "false");
    openButton.setAttribute("aria-label", "Apri menu");
    backdrop.classList.remove("is-visible");
    clearTimeout(backdropTimer);
    backdropTimer = window.setTimeout(() => {
      if (!menu.classList.contains("is-open")) backdrop.hidden = true;
    }, 300);
    document.body.classList.remove("mobile-menu-open");
    if (restoreFocus) openButton.focus();
  };

  const openMenu = () => {
    clearTimeout(backdropTimer);
    menu.inert = false;
    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add("is-visible"));
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    openButton.setAttribute("aria-expanded", "true");
    openButton.setAttribute("aria-label", "Chiudi menu");
    document.body.classList.add("mobile-menu-open");
    closeButton.focus();
  };

  openButton.addEventListener("click", () => {
    if (menu.classList.contains("is-open")) closeMenu();
    else openMenu();
  });

  menu
    .querySelectorAll("[data-mobile-menu-close], [data-mobile-menu-link]")
    .forEach((element) => {
      element.addEventListener("click", () => closeMenu(false));
    });

  backdrop.addEventListener("click", () => closeMenu());

  document.addEventListener("keydown", (event) => {
    if (!menu.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      closeMenu();
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = [...menu.querySelectorAll("button, a[href], input")]
      .filter((element) => !element.hasAttribute("disabled") && element.getClientRects().length);
    const first = focusable[0];
    const last = focusable.at(-1);

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 700 && menu.classList.contains("is-open")) closeMenu(false);
  });
})();
