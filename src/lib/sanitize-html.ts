const TAGS = new Set(
  "P DIV BR B STRONG I EM U S STRIKE SPAN FONT H1 H2 H3 UL OL LI A IMG PRE CODE BLOCKQUOTE HR".split(" "),
);
/** Removed along with everything inside them; other unknown tags keep their text. */
const DROP = new Set("SCRIPT STYLE IFRAME OBJECT EMBED TEMPLATE NOSCRIPT SVG MATH".split(" "));

function allowedAttribute(el: Element, name: string, value: string) {
  if (el.tagName === "A" && name === "href") return /^(https:\/\/|mailto:)/i.test(value);
  if (el.tagName === "IMG" && name === "src") return /^data:image\/(png|jpeg|gif|webp);base64,/.test(value);
  if (name === "align") return /^(left|center|right)$/.test(value);
  return el.tagName === "FONT" && name === "color" && /^#[0-9a-f]{6}$/i.test(value);
}

/** Keeps only the formatting our letter editor makes, so saved letters are safe to show to other people. */
export function sanitizeHtml(html: string) {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  for (const el of [...body.querySelectorAll("*")]) {
    const tag = el.tagName.toUpperCase();
    if (DROP.has(tag)) {
      el.remove();
      continue;
    }
    if (!TAGS.has(tag)) {
      el.replaceWith(...el.childNodes);
      continue;
    }
    const style = (el as HTMLElement).style;
    const textAlign = style?.textAlign;
    for (const { name, value } of [...el.attributes]) {
      if (!allowedAttribute(el, name, value)) el.removeAttribute(name);
    }
    if (/^(left|center|right)$/.test(textAlign)) style.textAlign = textAlign;
  }
  return body.innerHTML;
}

export const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);
