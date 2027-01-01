/*
 * Shared by the static themes. Receives the couple's data from the app around the frame, puts it in the page
 * and hands replies back. Couple and guest text only ever goes in through textContent or a plain attribute.
 *
 * In the page:
 *   data-text="key"   text of the element          data-show="key"  hidden while the value is empty
 *   data-href="key"   link, http(s) only           data-src="key"   image or frame, http(s) only
 *   data-alt="key"    alternative text             data-label="key" accessible name
 *   data-copy="key"   button that copies the value
 *   data-list="key"   repeats its <template> for every item; keys inside belong to the item
 *   data-count="days|hours|minutes|seconds", data-count-run, data-count-today   countdown
 *   data-form="rsvp|wish"   the form is built here
 * The keys are those of ThemeView in src/templates/themeView.ts.
 */

const HOME = location.origin;
const root = document.documentElement;
const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));

/** three.js is large, so a theme asks for it after the drawn version is on screen. */
export const loadThree = () =>
  new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = new URL('three-r128.min.js', import.meta.url).href;
    script.onload = () => resolve(window.THREE);
    script.onerror = () => resolve(null);
    document.head.append(script);
  });

/** The app checks links as well. This is the second lock on everything that becomes an address. */
function webLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

/* ---------- filling the page ---------- */

const filled = (value) => (Array.isArray(value) ? value.length > 0 : Boolean(value));

function fill(scope, values) {
  all('[data-text]', scope).forEach((el) => { el.textContent = values[el.dataset.text] ?? ''; });
  all('[data-show]', scope).forEach((el) => { el.hidden = !filled(values[el.dataset.show]); });
  all('[data-alt]', scope).forEach((el) => { el.alt = values[el.dataset.alt] ?? ''; });
  all('[data-label]', scope).forEach((el) => { el.setAttribute('aria-label', values[el.dataset.label] ?? ''); });
  all('[data-copy]', scope).forEach((el) => { el.copyValue = values[el.dataset.copy] ?? ''; });
  all('[data-href]', scope).forEach((el) => {
    const link = webLink(values[el.dataset.href]);
    el.hidden = !link;
    if (link) el.href = link;
    else el.removeAttribute('href');
  });
  all('[data-src]', scope).forEach((el) => {
    const link = webLink(values[el.dataset.src]);
    el.hidden = !link;
    if (!link) el.removeAttribute('src');
    else if (el.src !== link) el.src = link;
  });
}

function place(view) {
  const lists = all('[data-list]');
  lists.forEach((list) => all(':scope > :not(template)', list).forEach((el) => el.remove()));
  fill(document, view);
  lists.forEach((list) => {
    const template = list.querySelector(':scope > template');
    (view[list.dataset.list] || []).forEach((item) => {
      const copy = template.content.cloneNode(true);
      fill(copy, item);
      list.append(copy);
    });
  });
  // Themes size the names with these: the longest word, and both names together when they fit on one line.
  const word = Math.max(4, ...`${view.groom} ${view.bride}`.split(/\s+/).map((w) => [...w].length));
  const total = [...view.names].length;
  root.style.setProperty('--word', word);
  root.style.setProperty('--fit', total <= 14 ? total : word);
  root.classList.toggle('one-line', total <= 14);
  root.classList.toggle('has-music', view.hasMusic);
}

/* ---------- countdown ---------- */

let timer = 0;

function count(to) {
  clearInterval(timer);
  if (!to) return;
  const tick = () => {
    const left = Math.max(0, to - Date.now());
    const parts = { days: left / 864e5, hours: (left / 36e5) % 24, minutes: (left / 6e4) % 60, seconds: (left / 1e3) % 60 };
    all('[data-count]').forEach((el) => { el.textContent = String(Math.floor(parts[el.dataset.count])).padStart(2, '0'); });
    all('[data-count-run]').forEach((el) => { el.hidden = left === 0; });
    all('[data-count-today]').forEach((el) => { el.hidden = left > 0; });
    if (left === 0) clearInterval(timer);
  };
  timer = setInterval(tick, 1000);
  tick();
}

/* ---------- talking to the app ---------- */

const waiting = new Map();
let asked = 0;

/** Resolves to true when the reply was stored. */
function hand(message) {
  return new Promise((resolve) => {
    const id = ++asked;
    waiting.set(id, resolve);
    parent.postMessage({ ...message, id }, HOME);
  });
}

/* ---------- forms: the same fields as the app's own reply card ---------- */

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  Object.entries(props).forEach(([key, value]) => (key in el ? (el[key] = value) : el.setAttribute(key, value)));
  el.append(...children);
  return el;
}

const field = (id, label, control) => {
  control.id = id;
  control.className = 'field';
  return h('div', { className: 'field-row' }, h('label', { htmlFor: id, className: 'label' }, label), control);
};

function buildRsvp(slot) {
  const name = h('input', { type: 'text', required: true, autocomplete: 'name', maxLength: 200 });
  const radio = (value, text, checked) => h('label', { className: 'choice' }, h('input', { type: 'radio', name: 'status', value, checked }), h('span', {}, text));
  const guests = h('input', { type: 'number', inputMode: 'numeric', min: '1', max: '10', value: '1' });
  const guestRow = field('rsvp-count', 'Number of guests', guests);
  const message = h('textarea', { rows: 3 });
  const button = h('button', { type: 'submit', className: 'btn' }, 'Send RSVP');
  const error = h('p', { className: 'form-error', role: 'alert' });
  const form = h('form', { className: 'form' },
    field('rsvp-name', 'Your name', name),
    h('fieldset', {}, h('legend', { className: 'label' }, 'Will you attend?'), h('div', { className: 'choices' }, radio('attending', 'Will attend', true), radio('not_attending', 'Cannot attend', false))),
    guestRow,
    field('rsvp-message', 'Message (optional)', message),
    button,
    error
  );
  const status = () => new FormData(form).get('status');
  form.addEventListener('change', () => {
    guestRow.hidden = status() !== 'attending';
    guests.disabled = guestRow.hidden;
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    button.disabled = true;
    error.textContent = '';
    const ok = await hand({ type: 'rsvp', name: name.value, status: status(), count: guests.value, message: message.value });
    button.disabled = false;
    if (!ok) {
      error.textContent = 'Your RSVP was not sent. Please try again.';
      return;
    }
    const thanks = h('div', { className: 'form thanks-note', role: 'status', tabIndex: -1 }, h('p', { className: 'thanks-title' }, 'Thank you!'), h('p', {}, 'Your RSVP has been received.'));
    form.replaceWith(thanks);
    thanks.focus();
  });
  slot.append(form);
}

function buildWish(slot) {
  const name = h('input', { type: 'text', required: true, autocomplete: 'name', maxLength: 200 });
  const message = h('textarea', { rows: 3, required: true });
  const button = h('button', { type: 'submit', className: 'btn' }, 'Send wishes');
  const error = h('p', { className: 'form-error', role: 'alert' });
  const done = h('p', { className: 'form-done', role: 'status' });
  const form = h('form', { className: 'form' }, field('wish-name', 'Your name', name), field('wish-message', 'Your wishes', message), button, error, done);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    button.disabled = true;
    error.textContent = done.textContent = '';
    const ok = await hand({ type: 'wish', name: name.value, message: message.value });
    button.disabled = false;
    if (ok) form.reset();
    (ok ? done : error).textContent = ok ? 'Thank you for your wishes!' : 'Your wishes were not sent. Please try again.';
  });
  slot.append(form);
}

/* ---------- copy button ---------- */

async function copy(button) {
  let ok = true;
  try {
    await navigator.clipboard.writeText(button.copyValue);
  } catch {
    // Without https, or when the browser refuses: the old way.
    const box = h('textarea', { value: button.copyValue, className: 'offscreen' });
    document.body.append(box);
    box.select();
    ok = document.execCommand('copy');
    box.remove();
    button.focus({ preventScroll: true });
  }
  button.restText ??= button.textContent;
  button.textContent = ok ? 'Copied' : 'Could not copy';
  clearTimeout(button.restTimer);
  button.restTimer = setTimeout(() => { button.textContent = button.restText; }, 2000);
  spoken.textContent = '';
  spoken.textContent = ok ? 'Number copied' : 'Could not copy the number';
}

const spoken = h('p', { className: 'offscreen', role: 'status' });

/* ---------- photo viewer ---------- */

const viewer = (() => {
  const image = h('img', { alt: '' });
  const caption = h('p');
  const number = h('p');
  const button = (text, label, onclick) => h('button', { type: 'button', className: 'viewer-button', ariaLabel: label, onclick }, text);
  let index = 0;
  const show = (step) => {
    const photos = view.gallery;
    index = (index + step + photos.length) % photos.length;
    image.src = webLink(photos[index].url);
    image.alt = photos[index].alt;
    caption.textContent = photos[index].caption;
    number.textContent = `${index + 1} / ${photos.length}`;
  };
  const dialog = h('dialog', { className: 'viewer', ariaLabel: 'Photo' },
    h('div', { className: 'viewer-bar' }, number, button('×', 'Close', () => dialog.close())),
    image,
    h('div', { className: 'viewer-bar' }, button('‹', 'Previous photo', () => show(-1)), caption, button('›', 'Next photo', () => show(1)))
  );
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(-1);
    if (e.key === 'ArrowRight') show(1);
  });
  return {
    dialog,
    open(at) {
      index = at;
      show(0);
      dialog.showModal();
    },
  };
})();

/* ---------- start ---------- */

let view = null;
let seen = '';

/** Call once. `render` runs after the page is filled, first with the data and again whenever it changes. */
export function start(render) {
  if (parent === window) {
    document.body.replaceChildren(h('p', { className: 'standalone' }, 'This design is shown inside an invitation.'));
    root.classList.add('ready');
    return;
  }
  all('[data-form="rsvp"]').forEach(buildRsvp);
  all('[data-form="wish"]').forEach(buildWish);
  document.body.append(spoken, viewer.dialog);

  document.addEventListener('click', (e) => {
    const copyButton = e.target.closest('[data-copy]');
    if (copyButton) copy(copyButton);
    const photo = e.target.closest('[data-photo]');
    if (photo) viewer.open(all('[data-photo]').indexOf(photo));
    // A jump must not end up in the browser history: Back leaves the invitation.
    const jump = e.target.closest('a[href^="#"]');
    if (jump) {
      e.preventDefault();
      const target = document.querySelector(jump.getAttribute('href'));
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    }
  });

  addEventListener('message', ({ origin, source, data }) => {
    if (origin !== HOME || source !== parent) return;
    if (data?.type === 'result') {
      waiting.get(data.id)?.(data.ok === true);
      waiting.delete(data.id);
    }
    if (data?.type === 'invitation') {
      const text = JSON.stringify(data.view);
      if (text === seen) return;
      seen = text;
      view = data.view;
      place(view);
      count(view.countdownTo);
      root.classList.add('ready');
      render(view);
    }
  });
  parent.postMessage({ type: 'ready' }, HOME);
}
