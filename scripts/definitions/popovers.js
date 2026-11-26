import { positionDefinition } from "./position.js?v=20261126";

/**
 * Enable anchored notes on hover, focus and click for the generated terms.
 *
 * @returns {void}
 * @sideEffects Enables definition buttons, binds dismissal and manages note focus.
 */
export function initializeDefinitions() {
  const triggers = [...document.querySelectorAll(".definition-trigger")];
  if (!triggers.length) return;

  let active = null;
  let popup = null;
  let pinned = false;
  let hovering = false;
  let suppressFocus = false;
  let dismissTimer;

  function reposition() {
    if (active) positionDefinition(active, popup);
  }

  function closeDefinition(restoreFocus = false) {
    clearTimeout(dismissTimer);
    const previous = active;
    if (!previous) return;
    previous.setAttribute("aria-expanded", "false");
    popup.hidden = true;
    active = null;
    popup = null;
    pinned = false;
    hovering = false;
    if (restoreFocus) {
      suppressFocus = true;
      previous.focus({ preventScroll: true });
      suppressFocus = false;
    }
  }

  function openDefinition(trigger, keepOpen = false) {
    clearTimeout(dismissTimer);
    if (pinned && !keepOpen) return;
    const nextPopup = document.getElementById(
      trigger.getAttribute("aria-controls"),
    );
    if (!nextPopup) return;
    if (active && active !== trigger) closeDefinition();
    active = trigger;
    popup = nextPopup;
    pinned = keepOpen;
    active.setAttribute("aria-expanded", "true");
    popup.hidden = false;
    reposition();
    if (keepOpen) {
      // Focus the scrollable document so keyboard scrolling stays in the note.
      popup.querySelector(".definition-popup__body").focus({ preventScroll: true });
    }
  }

  function scheduleDismiss() {
    clearTimeout(dismissTimer);
    // Allow the pointer to cross the gap from the term into its note.
    dismissTimer = setTimeout(() => {
      if (
        active && !pinned && !hovering &&
        document.activeElement !== active &&
        !popup.contains(document.activeElement)
      ) closeDefinition();
    }, 250);
  }

  for (const trigger of triggers) {
    trigger.disabled = false;
    trigger.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      openDefinition(trigger);
      hovering = active === trigger;
    });
    trigger.addEventListener("pointerleave", () => {
      hovering = false;
      scheduleDismiss();
    });
    trigger.addEventListener("focus", () => {
      if (!suppressFocus) openDefinition(trigger);
    });
    trigger.addEventListener("blur", scheduleDismiss);
    trigger.addEventListener("click", () => openDefinition(trigger, true));
  }

  for (const note of document.querySelectorAll(".definition-popup")) {
    note.addEventListener("pointerenter", () => {
      hovering = true;
      clearTimeout(dismissTimer);
    });
    note.addEventListener("pointerleave", () => {
      hovering = false;
      scheduleDismiss();
    });
    note.addEventListener("focusout", scheduleDismiss);
  }

  document.addEventListener("pointerdown", (event) => {
    if (
      active && !popup.contains(event.target) &&
      !event.target.closest?.(".definition-trigger")
    ) closeDefinition(popup.contains(document.activeElement));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && active) {
      event.preventDefault();
      closeDefinition(true);
    }
  });
  window.addEventListener("resize", reposition);
  window.addEventListener("scroll", reposition, { passive: true });
  window.visualViewport?.addEventListener("resize", reposition);
  window.visualViewport?.addEventListener("scroll", reposition);
  document.fonts.ready.then(reposition);
}
