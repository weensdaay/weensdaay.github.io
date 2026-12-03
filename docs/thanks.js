import settings from './analytics-settings.mjs';

const form = document.getElementById('thanks-form');
if (form) {
  const en = document.documentElement.lang === 'en';
  const t = (ru, english) => en ? english : ru;
  const box = form.closest('.thanks-note');
  const transfer = box.closest('.travel-fund').querySelector('.fund-transfer');
  const status = form.querySelector('[role="status"]');
  const button = form.querySelector('button');
  const telegram = form.elements.telegram;
  const tx = form.elements.tx;
  const network = () => form.elements.thanksNetwork.value;
  const mail = form.querySelector('.thanks-mail');
  const draft = mail.querySelector('a');
  const address = new URL(draft.href).pathname;
  const updateDraft = () => {
    const handle = telegram.value.trim().replace(/^@/, '');
    const lines = [t('Мой Telegram', 'My Telegram') + ': @' + handle, 'USDT · ' + network()];
    if (tx.value.trim()) lines.push(t('Хеш перевода', 'Transaction hash') + ': ' + tx.value.trim());
    draft.href = 'mailto:' + address + '?subject=' + encodeURIComponent(t('Поддержка поездки WENSDAY', 'Supporting the WENSDAY trip')) + '&body=' + encodeURIComponent(lines.join('\r\n'));
  };
  const showNetwork = () => {
    updateDraft();
    form.querySelector('#thanks-network').textContent = t('Выбранная сеть · ', 'Selected network · ') + network();
    tx.setCustomValidity('');
  };
  const radios = [...transfer.querySelectorAll('[name="fund-chain"]')];
  const followWallet = () => {
    form.elements.thanksNetwork.value = radios.find(radio => radio.checked)?.id === 'chain-tron' ? 'TRC20' : 'BEP20';
    showNetwork();
  };
  radios.forEach(radio => radio.addEventListener('change', followWallet));
  form.elements.thanksNetwork.addEventListener('change', () => {
    const selected = transfer.querySelector(network() === 'TRC20' ? '#chain-tron' : '#chain-bsc');
    selected.checked = true;
    showNetwork();
  });
  followWallet();
  form.addEventListener('input', updateDraft);
  tx.addEventListener('input', () => tx.setCustomValidity(''));
  showNetwork();
  box.querySelector('.thanks-basic').hidden = true;
  form.hidden = false;
  let direct = false;
  async function checkAvailability() {
    if (!settings.endpoint || !(transfer.open || box.open) || direct) return;
    try {
      const result = await fetch(new URL('/v1/thanks/status', settings.endpoint), {
        credentials:'omit', redirect:'error', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(5000)
      });
      if (result.ok && (await result.json()).accepting === true) {
        direct = true;
        mail.hidden = true;
        form.querySelectorAll('[data-direct-only]').forEach(element => { element.hidden = false; });
      }
    } catch { /* Payment details stay usable when the private inbox is unavailable. */ }
  }
  transfer.addEventListener('toggle', checkAvailability);
  box.addEventListener('toggle', checkAvailability);
  const openLinkedForm = () => { if (location.hash === '#thanks') box.open = true; };
  openLinkedForm();
  window.addEventListener('hashchange', openLinkedForm);
  checkAvailability();
  let lastData, requestID, pending = false;
  function validContact() {
    const hash = tx.value.trim();
    const validHash = network() === 'BEP20' ? /^0x[a-f0-9]{64}$/i : /^[a-f0-9]{64}$/i;
    tx.setCustomValidity(hash && !validHash.test(hash) ? t('Проверь хеш перевода для выбранной сети.', 'Check the transaction hash for the selected network.') : '');
    return form.reportValidity();
  }
  draft.addEventListener('click', event => {
    if (!validContact()) { event.preventDefault(); return; }
    updateDraft();
    status.textContent = t('Отправь письмо из своей почты. Если черновик не открылся, напиши на адрес выше.', 'Send the draft in your email app. If it didn’t open, use the address above.');
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending || !validContact()) return;
    if (!direct) { draft.click(); return; }
    const chain = network();
    const hash = tx.value.trim();
    const data = {telegram:telegram.value.trim().replace(/^@/,''),network:chain,txHash:hash || null};
    if (JSON.stringify(data) !== lastData) {
      requestID = crypto.randomUUID();
      lastData = JSON.stringify(data);
    }
    pending = true;
    button.disabled = true;
    status.textContent = t('Отправляю…','Sending…');
    try {
      const response = await fetch(new URL('/v1/thanks', settings.endpoint), {method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...data,id:requestID}),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)});
      if (response.status === 429) {
        status.textContent = t('Слишком много заявок. Попробуй позже.', 'Too many requests. Please try again later.');
      } else if (response.status === 202 && (await response.json()).accepted === true) {
        status.textContent = t('Спасибо! Твой контакт у меня.', 'Thank you! I’ve got your contact.');
        form.reset();
        mail.hidden = true;
        button.hidden = true;
        telegram.disabled = tx.disabled = true;
      } else throw Error('Unavailable');
    } catch {
      mail.hidden = false;
      status.textContent = t('Доставка не подтверждена. Попробуй ещё раз.', 'Delivery could not be confirmed. Please try again.');
    } finally { pending = false; button.disabled = false; }
  });
}
