function createDefinitionBlock(block) {
  if (block.type === "paragraph") {
    const paragraph = document.createElement("p");
    paragraph.textContent = block.text;
    return paragraph;
  }

  const list = document.createElement(block.ordered ? "ol" : "ul");
  for (const item of block.items) {
    const entry = document.createElement("li");
    if (item.lead) {
      const lead = document.createElement("strong");
      lead.textContent = item.lead;
      entry.append(lead, document.createTextNode(" "));
    }
    entry.append(document.createTextNode(item.text));
    list.append(entry);
  }
  return list;
}

function createDefinitionPopup(id, definition) {
  const popup = document.createElement("section");
  popup.id = `definition-${id}`;
  popup.className = "definition-popup";
  popup.setAttribute("role", "dialog");
  popup.setAttribute("aria-modal", "false");
  popup.setAttribute("aria-label", definition.label);
  popup.tabIndex = -1;
  popup.hidden = true;

  const body = document.createElement("div");
  body.className = "definition-popup__body";
  body.setAttribute("role", "document");
  body.tabIndex = -1;
  body.append(...definition.blocks.map(createDefinitionBlock));
  popup.append(body);
  return popup;
}

function markDefinitionTerms(definitions) {
  const idsByTerm = new Map(
    Object.entries(definitions).map(([id, definition]) => [
      definition.label.toLowerCase(),
      id,
    ]),
  );
  const terms = [...idsByTerm.keys()].map((term) =>
    term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  const pattern = new RegExp(terms.join("|"), "gi");
  const walker = document.createTreeWalker(document.querySelector("main"), 4);
  const textNodes = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (
      !node.parentElement.closest("a, button, script, style") &&
      node.textContent.match(pattern)
    ) {
      textNodes.push(node);
    }
  }

  for (const node of textNodes) {
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const match of node.textContent.matchAll(pattern)) {
      fragment.append(
        document.createTextNode(node.textContent.slice(cursor, match.index)),
      );
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "definition-trigger";
      trigger.textContent = match[0];
      trigger.disabled = true;
      trigger.setAttribute("aria-haspopup", "dialog");
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute(
        "aria-controls",
        `definition-${idsByTerm.get(match[0].toLowerCase())}`,
      );
      fragment.append(trigger);
      cursor = match.index + match[0].length;
    }
    fragment.append(document.createTextNode(node.textContent.slice(cursor)));
    node.replaceWith(fragment);
  }
}

/**
 * Add localized definition notes and mark their terms in the existing lignes.
 *
 * @param {Object<string, {label: string, blocks: object[]}>} definitions - Proofread definitions for this language.
 * @returns {void}
 * @sideEffects Wraps matching words in disabled buttons and appends hidden notes.
 */
export function renderDefinitions(definitions) {
  if (!Object.keys(definitions).length) return;
  markDefinitionTerms(definitions);
  for (const [id, definition] of Object.entries(definitions)) {
    document.body.append(createDefinitionPopup(id, definition));
  }
}
