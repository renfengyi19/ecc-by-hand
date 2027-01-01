/** Small helpers for building the page. Everything passed in is a number or text written here. */

export const $ = (id) => document.getElementById(id);

export const sum = (html) => `<p class="sum">${html}</p>`;

/** Fills a row with buttons of which one is chosen at a time. Returns a function to choose one. */
export function choices(container, values, onChoose, label = String) {
  const buttons = values.map((value) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    button.textContent = label(value);
    button.ariaPressed = 'false';
    button.addEventListener('click', () => onChoose(value));
    return button;
  });
  container.replaceChildren(...buttons);
  return (chosen) =>
    buttons.forEach((button, i) => (button.ariaPressed = String(values[i] === chosen)));
}

export function random(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** Shows either a section's work or the note saying what to do first. */
export function unlock(section, open) {
  section.querySelector('.locked').hidden = open;
  section.querySelector('.work').hidden = !open;
}

export function goTo(section) {
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  section.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
}
