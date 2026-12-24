const MIN_SIZE = 14;
const PAGE_MARGIN = 60;
// A long message in a headline box reads better as a quote than as a headline.
const LONG_TEXT = 80;
const LONG_TEXT_SIZE = 36;

// Finds the biggest font size, up to the one in use, at which `text` fits in a
// template's text box without running into whatever sits below it or off the
// page. Templates don't give text boxes a height, so the room is measured.
// Returns null when the current size already fits.
export function fitFontSize(el, text) {
  const page = el.closest("[data-magazine-page]") || el.parentElement;
  const scale = el.getBoundingClientRect().width / el.offsetWidth || 1;
  const box = el.getBoundingClientRect();
  const pageBox = page.getBoundingClientRect();

  let bottom = pageBox.bottom - PAGE_MARGIN * scale;
  page.querySelectorAll("[contenteditable], [data-photo-slot], img").forEach((other) => {
    if (other === el) return;
    const o = other.getBoundingClientRect();
    const sideBySide = o.right <= box.left || o.left >= box.right;
    if (!sideBySide && o.height && o.top >= box.bottom - 2) bottom = Math.min(bottom, o.top - 8 * scale);
  });
  const room = Math.max((bottom - box.top) / scale, el.offsetHeight);

  const probe = el.cloneNode(false);
  probe.removeAttribute("contenteditable");
  probe.textContent = text;
  Object.assign(probe.style, {
    position: "absolute", visibility: "hidden", left: 0, top: 0,
    width: `${el.offsetWidth}px`, height: "auto", overflowWrap: "break-word",
  });
  el.parentElement.appendChild(probe);
  const current = Math.round(parseFloat(getComputedStyle(el).fontSize));
  const fits = (size) => {
    probe.style.fontSize = `${size}px`;
    return probe.scrollHeight <= room && probe.scrollWidth <= el.offsetWidth + 1;
  };
  let size = text.length > LONG_TEXT ? Math.min(current, LONG_TEXT_SIZE) : current;
  while (size > MIN_SIZE && !fits(size)) size -= 1;
  probe.remove();
  return size < current ? size : null;
}
