(() => {
  document.querySelectorAll('.footer-links a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId) return;

      if (targetId === "#cookie-info") {
        return;
      }

      const target = document.querySelector(targetId);
      if (target?.tagName === "DETAILS") {
        target.open = true;
      }
    });
  });
})();
