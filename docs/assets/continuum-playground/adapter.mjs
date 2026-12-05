import { normalizeSnapshot, snapshotToMarkdown } from './markdown.mjs';

export const GUEST_PROTOCOL = 'continuum-guest-v1';
const STORAGE_KEY = 'wensday.continuum.guest.v1';

/** Independent host bridge. It contains no Continuum application code. */
export function attachContinuumGuest({ container, runtimeUrl, language = 'ru', onStatus = () => {} }) {
  const url = new URL(runtimeUrl, location.href);
  const runtimeDirectory = new URL('./runtime/', import.meta.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(runtimeDirectory.pathname) || !url.pathname.endsWith('.html')) {
    throw new Error('The guest runtime must be a public static HTML entry inside the local runtime directory.');
  }
  const lang = language === 'en' ? 'en' : 'ru';
  const channel = crypto.randomUUID();
  url.searchParams.set('guestChannel', channel);
  url.searchParams.set('lang', lang);
  let state = normalizeSnapshot({});
  let ready = false;
  let pending = null;
  try { state = normalizeSnapshot(JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')); } catch { /* Clean guest state. */ }
  const frame = document.createElement('iframe');
  frame.title = lang === 'en' ? 'Continuum guest goal editor' : 'Гостевой редактор целей Continuum';
  frame.className = 'continuum-guest-frame';
  frame.setAttribute('sandbox', 'allow-scripts allow-modals');
  frame.setAttribute('credentialless', '');
  frame.referrerPolicy = 'no-referrer';
  frame.src = url.href;
  const send = payload => frame.contentWindow?.postMessage({ protocol: GUEST_PROTOCOL, channel, ...payload }, '*');
  const save = snapshot => {
    state = normalizeSnapshot(snapshot);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
    catch { onStatus({ type: 'storage-unavailable' }); return false; }
  };
  const download = () => {
    const blob = new Blob([snapshotToMarkdown(state, lang)], { type: 'text/markdown;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = 'continuum-goals.md';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  };
  const receive = event => {
    const data = event.data;
    // A sandbox without allow-same-origin has an opaque origin. Match its exact
    // WindowProxy and a fresh channel instead of trusting an arbitrary null origin.
    if (event.source !== frame.contentWindow || event.origin !== 'null' || !data ||
        data.protocol !== GUEST_PROTOCOL || data.channel !== channel) return;
    if (data.type === 'ready') {
      ready = true;
      send({ type: 'init', language: lang, snapshot: state });
      onStatus({ type: 'ready' });
    } else if (ready && data.type === 'snapshot') {
      save(data.snapshot);
      if (pending && data.requestId === pending.id) {
        clearTimeout(pending.timer);
        pending = null;
        download();
        onStatus({ type: 'exported' });
      }
    } else if (ready && data.type === 'changed') {
      if (save(data.snapshot)) onStatus({ type: 'changed', goalCount: state.goals.length });
    }
  };
  window.addEventListener('message', receive);
  container.replaceChildren(frame);
  onStatus({ type: 'loading' });
  return {
    /** Call only from an explicit user action, such as the Export button. */
    exportMarkdown() {
      if (!ready || pending) return false;
      const id = crypto.randomUUID();
      pending = { id, timer: setTimeout(() => {
        pending = null;
        onStatus({ type: 'export-timeout' });
      }, 5000) };
      send({ type: 'request-snapshot', requestId: id });
      return true;
    },
    destroy() {
      if (pending) clearTimeout(pending.timer);
      window.removeEventListener('message', receive);
      frame.remove();
    },
  };
}
