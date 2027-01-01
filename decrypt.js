import { isOnCurve, reveal } from './ecc.js';
import { multiplySteps, signed } from './multiply-steps.js';
import { $, step, sum, unlock } from './page.js';
import { show } from './plot.js';

/** Part 3: recover the digit with the private key. */
export function startDecrypt() {
  const inputs = { x: $('received-x'), y: $('received-y'), hidden: $('received-digit') };
  let keys = null;
  let sent = null;

  const clear = () => {
    $('decrypt-steps').replaceChildren();
    $('decrypt-result').hidden = true;
    $('decrypt-status').textContent = '';
  };
  const fill = () => {
    clear();
    inputs.x.value = sent.R.x;
    inputs.y.value = sent.R.y;
    inputs.hidden.value = sent.hidden;
    inputs.x.focus({ preventScroll: true });
  };

  for (const input of Object.values(inputs)) input.addEventListener('input', clear);
  $('use-sent').addEventListener('click', fill);
  $('decrypt-form').addEventListener('submit', (event) => {
    event.preventDefault();
    clear();
    const R = { x: inputs.x.valueAsNumber, y: inputs.y.valueAsNumber };
    const hidden = inputs.hidden.valueAsNumber;
    const problem = !isOnCurve(R, keys.curve)
      ? 'R must be one of the points on the curve. Check both numbers.'
      : !Number.isInteger(hidden) || hidden < 0 || hidden > 9
        ? 'The encrypted digit must be from 0 to 9.'
        : '';
    $('decrypt-status').textContent = problem;
    if (!problem) open(R, hidden);
  });

  function open(R, hidden) {
    const { curve, d } = keys;
    const S = multiplySteps(d, R, 'R', 'S', curve);
    const digit = reveal(hidden, S.result);
    const difference = hidden - S.result.x;
    const added = digit - difference;

    $('decrypt-steps').innerHTML =
      step(
        `Work out the shared point S = dR = ${d}R`,
        'This is the same point the sender used. They worked out k × Q = k × d × G, and you work ' +
          'out d × R = d × k × G.',
        S.html,
      ) +
      step(
        'Take S away again',
        `Subtract the x of S, which is ${S.result.x}, from the encrypted digit.` +
          (added ? ' If that is negative, add tens until it is a digit.' : ''),
        sum(
          `m = ${hidden} − ${S.result.x} = ` +
            (added ? `${signed(difference)}, and ${signed(difference)} + ${added} = ` : '') +
            `<b>${digit}</b>`,
        ),
      );
    $('decrypted').textContent = digit;
    const asSent = show(R) === show(sent.R) && hidden === sent.hidden;
    $('decrypt-note').textContent = asSent
      ? 'That is the digit you encrypted.'
      : 'This is not the message you received, so the answer says nothing about your digit.';
    $('decrypt-result').hidden = false;
  }

  return {
    deliver: fill,
    /** A new key or a new message makes whatever was decrypted before out of date. */
    setMessage(newKeys, newSent) {
      keys = newKeys;
      sent = newSent;
      for (const input of Object.values(inputs)) input.value = '';
      clear();
      unlock($('decrypt'), sent !== null);
      $('decrypt-key').textContent = `d = ${keys.d}`;
    },
  };
}
