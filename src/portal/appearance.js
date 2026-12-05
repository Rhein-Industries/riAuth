"use strict";
// This small script runs before stylesheets so a saved choice applies before paint.
(() => {
  const base = document.querySelector('meta[name="riauth-base"]').content;
  const key = `riauth:appearance:${base}`;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const valid = (value) => ["light", "dark", "system"].includes(value) ? value : "system";
  let choice = "system";
  try { choice = valid(localStorage.getItem(key)); } catch { /* Storage is optional. */ }
  function apply() {
    document.documentElement.dataset.theme = choice === "system" ? system.matches ? "dark" : "light" : choice;
    for (const control of document.querySelectorAll("[data-appearance]")) control.value = choice;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = document.documentElement.dataset.theme === "dark" ? "#111522" : "#f7f8fc";
  }
  function set(value) {
    choice = valid(value);
    try { localStorage.setItem(key, choice); } catch { /* Keep the choice in this tab. */ }
    apply();
  }
  system.addEventListener("change", apply);
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) { choice = valid(event.key === null ? null : event.newValue); apply(); }
  });
  // Password fields get a Show/Hide control on their label row and a Caps Lock hint below the input.
  // The control and hint stay inside the field, so scripts that hide a field by its parent still hide them.
  function enhancePassword(input) {
    const field = input.parentElement;
    const label = input.previousElementSibling;
    if (!input.id || !field?.classList.contains("field") || label?.tagName !== "LABEL") return;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "reveal";
    toggle.textContent = "Show";
    toggle.setAttribute("aria-pressed", "false");
    toggle.setAttribute("aria-controls", input.id);
    const hide = () => {
      input.type = "password";
      toggle.textContent = "Show";
      toggle.setAttribute("aria-pressed", "false");
    };
    toggle.addEventListener("click", () => {
      if (input.type !== "password") hide();
      else {
        input.type = "text";
        toggle.textContent = "Hide";
        toggle.setAttribute("aria-pressed", "true");
      }
      input.focus();
    });
    // In the DOM the control follows the input, so Tab moves from the password to its control; CSS shows it on the label row.
    input.after(toggle);
    const caps = document.createElement("p");
    caps.className = "field-hint caps-hint";
    caps.textContent = "Caps Lock is on.";
    caps.hidden = true;
    toggle.after(caps);
    const check = (event) => { if (event.getModifierState) caps.hidden = !event.getModifierState("CapsLock"); };
    input.addEventListener("keydown", check);
    input.addEventListener("keyup", check);
    input.addEventListener("blur", () => { caps.hidden = true; });
    // Submitting, or the form being reset, never leaves a password readable on screen.
    input.form?.addEventListener("submit", hide);
    input.form?.addEventListener("reset", hide);
  }
  document.addEventListener("DOMContentLoaded", () => {
    for (const control of document.querySelectorAll("[data-appearance]")) control.addEventListener("change", () => set(control.value));
    for (const input of document.querySelectorAll('.field input[type="password"]')) enhancePassword(input);
    apply();
  });
  window.RiAuthAppearance = Object.freeze({ get: () => choice, set });
  apply();
})();
