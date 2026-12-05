import { attachContinuumGuest } from './adapter.mjs';

const params = new URLSearchParams(location.search);
const lang = params.get('lang') === 'en' ? 'en' : 'ru';
const text = lang === 'en' ? {
  export: 'Export Markdown', heading: 'Opening your goal editor…', explanation: 'Your goals are saved in this browser.',
  idle: 'Loading the goal editor…', loading: 'Loading the guest editor…', ready: 'Your guest goals stay in this browser.', changed: 'Saved in this browser.',
  exported: 'Markdown file saved on your device.', 'storage-unavailable': 'Browser storage is unavailable. Export your goals to keep them.', 'export-timeout': 'The editor did not return a snapshot. Your file was not exported.',
} : {
  export: 'Скачать Markdown', heading: 'Открываем редактор целей…', explanation: 'Ваши цели сохраняются в этом браузере.',
  idle: 'Загрузка редактора целей…', loading: 'Загрузка гостевого редактора…', ready: 'Ваши гостевые цели остаются в этом браузере.', changed: 'Сохранено в этом браузере.',
  exported: 'Markdown-файл сохранён на устройстве.', 'storage-unavailable': 'Хранилище браузера недоступно. Скачайте цели, чтобы сохранить их.', 'export-timeout': 'Редактор не вернул цели. Файл не был экспортирован.',
};
document.documentElement.lang = lang;
document.title = lang === 'en' ? 'Continuum · Goal editor' : 'Continuum · Редактор целей';
document.getElementById('workspace').setAttribute('aria-label', lang === 'en' ? 'Guest goal editor' : 'Гостевой редактор целей');
const exportButton = document.getElementById('export');
const status = document.getElementById('status');
exportButton.textContent = text.export;
document.getElementById('heading').textContent = text.heading;
document.getElementById('explanation').textContent = text.explanation;
status.textContent = text.idle;

// Only the isolated compiled public editor is loaded here.
{
  const bridge = attachContinuumGuest({
    container: document.getElementById('workspace'),
    runtimeUrl: new URL('./runtime/index.html', import.meta.url),
    language: lang,
    onStatus(event) {
      status.textContent = text[event.type] || text.ready;
      if (event.type === 'ready') exportButton.disabled = false;
    },
  });
  exportButton.addEventListener('click', () => bridge.exportMarkdown());
  window.addEventListener('pagehide', event => { if (!event.persisted) bridge.destroy(); });
}
