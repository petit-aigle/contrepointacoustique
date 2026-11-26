function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(value, maximum));
}

/**
 * Position a note beside its term while respecting the navbar and viewport.
 *
 * @param {HTMLElement} trigger - Term whose definition is open.
 * @param {HTMLElement} popup - Visible note to position.
 * @returns {void}
 * @sideEffects Updates the note's position, maximum height and arrow offset.
 */
export function positionDefinition(trigger, popup) {
  const bounds = trigger.getBoundingClientRect();
  const viewport = window.visualViewport;
  const viewportLeft = viewport?.offsetLeft || 0;
  const viewportTop = viewport?.offsetTop || 0;
  const viewportWidth = viewport?.width || window.innerWidth;
  const viewportHeight = viewport?.height || window.innerHeight;
  const navbarBottom =
    document.querySelector(".navbar")?.getBoundingClientRect().bottom || 0;
  const minimumTop = Math.max(viewportTop + 16, navbarBottom + 12);
  const maximumBottom = viewportTop + viewportHeight - 16;
  popup.style.maxHeight = `${Math.max(0, maximumBottom - minimumTop)}px`;
  popup.style.maxWidth = `${Math.max(0, viewportWidth - 32)}px`;

  const width = popup.offsetWidth;
  let height = popup.offsetHeight;
  const minimumLeft = viewportLeft + 16;
  const maximumRight = viewportLeft + viewportWidth - 16;
  let left = clamp(bounds.left, minimumLeft, maximumRight - width);
  let top = bounds.bottom + 12;
  let side = "below";

  if (top + height > maximumBottom && bounds.top - height - 12 < minimumTop) {
    if (bounds.left - minimumLeft > width + 20) {
      left = bounds.left - width - 20;
      top = bounds.top + bounds.height / 2 - height / 2;
      side = "left";
    } else if (maximumRight - bounds.right > width + 20) {
      left = bounds.right + 20;
      top = bounds.top + bounds.height / 2 - height / 2;
      side = "right";
    } else {
      const spaceAbove = Math.max(0, bounds.top - minimumTop - 12);
      const spaceBelow = Math.max(0, maximumBottom - bounds.bottom - 12);
      side = spaceAbove > spaceBelow ? "above" : "below";
      // Keep the term visible and let long definitions scroll inside the note.
      popup.style.maxHeight = `${Math.max(spaceAbove, spaceBelow)}px`;
      height = popup.offsetHeight;
      top = side === "above" ? bounds.top - height - 12 : bounds.bottom + 12;
    }
  } else if (top + height > maximumBottom) {
    top = bounds.top - height - 12;
    side = "above";
  }

  top = clamp(top, minimumTop, maximumBottom - height);
  popup.dataset.side = side;
  popup.style.setProperty(
    "--definition-arrow-y",
    `${clamp(bounds.top + bounds.height / 2 - top - 5, 16, height - 26)}px`,
  );
  popup.style.setProperty(
    "--definition-arrow-x",
    `${clamp(bounds.left + bounds.width / 2 - left - 5, 16, width - 26)}px`,
  );
  popup.style.left = `${left}px`;
  popup.style.top = `${top}px`;
}
