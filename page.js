/** Small helpers for building the page. Everything passed in is a number or text written here. */

export const $ = (id) => document.getElementById(id);

/** One numbered step: what happens, why, and the working. */
export function step(title, why, working) {
  return `<li class="step"><h3>${title}</h3><p>${why}</p>${working}</li>`;
}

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

/** A slider with its value beside it and a button that moves it somewhere random. */
export function slider(id, onInput) {
  const input = $(id);
  const output = $(`${id}-value`);
  const show = () => (output.textContent = input.value);
  const randomize = () => {
    const [min, max] = [Number(input.min), Number(input.max)];
    input.value = min + Math.floor(Math.random() * (max - min + 1));
    show();
  };
  input.addEventListener('input', () => {
    show();
    onInput();
  });
  $(`${id}-random`).addEventListener('click', () => {
    randomize();
    onInput();
  });
  return {
    get value() {
      return input.valueAsNumber;
    },
    setRange(min, max) {
      input.min = min;
      input.max = max;
      randomize();
    },
  };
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
