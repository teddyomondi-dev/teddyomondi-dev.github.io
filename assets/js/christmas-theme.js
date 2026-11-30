(() => {
  const initChristmasToggle = () => {
    const toggle = document.getElementById("christmas-toggle");
    if (!toggle) return;

    const label = toggle.querySelector(".christmas-toggle-label");
    const savedMode = (() => {
      try {
        return localStorage.getItem("christmasMode") === "true";
      } catch {
        return false;
      }
    })();

    const setMode = (enabled) => {
      document.body.classList.toggle("festive-theme", enabled);
      toggle.setAttribute("aria-pressed", String(enabled));
      if (label) label.textContent = `Christmas: ${enabled ? "On" : "Off"}`;

      try {
        localStorage.setItem("christmasMode", String(enabled));
      } catch {
        // The theme still works for this visit if storage is unavailable.
      }
    };

    setMode(savedMode);
    toggle.addEventListener("click", () => {
      setMode(!document.body.classList.contains("festive-theme"));
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChristmasToggle, { once: true });
  } else {
    initChristmasToggle();
  }
})();
