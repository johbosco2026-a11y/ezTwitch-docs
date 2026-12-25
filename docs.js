(function () {
  "use strict";

  const main = document.getElementById("docsMain");
  const links = Array.from(document.querySelectorAll(".docs-nav-link"));
  const sections = Array.from(document.querySelectorAll(".docs-section"));
  const langLink = document.getElementById("docsLangToggle");
  const english = document.documentElement.lang === "en";
  let activeId = "";

  function setActive(id) {
    if (!id || id === activeId) return;
    activeId = id;
    for (const link of links) {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", active);
      link.classList.toggle("on", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  function showSection(id, updateHash = true) {
    const section = sections.find((item) => item.id === id) || sections[0];
    if (!section) return;
    for (const item of sections) {
      item.hidden = item !== section;
    }
    setActive(section.id);
    if (main) main.scrollTop = 0;
    if (updateHash) {
      try {
        history.replaceState(null, "", `#${section.id}`);
      } catch (_) {}
    }
  }

  if (main && sections.length) {
    for (const link of links) {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        const id = String(link.getAttribute("href") || "").slice(1);
        if (id) showSection(id);
      });
    }
    const initial = String(location.hash || "").slice(1);
    if (initial && sections.some((section) => section.id === initial)) {
      showSection(initial, false);
    } else {
      showSection(sections[0].id, false);
    }
    window.addEventListener("hashchange", () => {
      const id = String(location.hash || "").slice(1);
      if (id && sections.some((section) => section.id === id)) showSection(id, false);
    });
  }

  if (langLink) {
    langLink.addEventListener("click", (event) => {
      const target = langLink.getAttribute("href") || "";
      if (!target) return;
      event.preventDefault();
      window.location.href = target + (window.location.hash || "");
    });
  }

  document.addEventListener("click", async (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const copyButton = target.closest("[data-copy]");
    if (copyButton) {
      const source = document.getElementById(copyButton.dataset.copy || "");
      if (!source) return;
      const text = source.textContent || "";
      let copied = false;
      try {
        const tauri = window.__TAURI__;
        if (tauri?.core?.invoke) {
          await tauri.core.invoke("copy_to_clipboard", { text });
          copied = true;
        } else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          copied = true;
        }
      } catch (_) {}
      const original = copyButton.dataset.label || copyButton.textContent;
      copyButton.dataset.label = original;
      copyButton.textContent = copied
        ? english
          ? "Copied"
          : "Скопировано"
        : english
          ? "Failed"
          : "Не удалось";
      window.setTimeout(() => {
        copyButton.textContent = original;
      }, 1600);
      return;
    }

    const link = target.closest("[data-external-url]");
    if (!link) return;
    event.preventDefault();
    const url = link.dataset.externalUrl || "";
    if (!url) return;
    try {
      const tauri = window.__TAURI__;
      if (tauri?.core?.invoke) {
        await tauri.core.invoke("open_external", { url });
      } else {
        window.open(url, "_blank", "noopener");
      }
    } catch (_) {}
  });
})();
