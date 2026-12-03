import settings from './analytics-settings.mjs';

const form = document.getElementById('thanks-form');
if (form && settings.endpoint) {
  const en = document.documentElement.lang === 'en';
  const t = (ru, english) => en ? english : ru;
  const box = form.closest('.thanks-note');
  const transfer = box.closest('.fund-transfer');
  const status = form.querySelector('[role="status"]');
  const button = form.querySelector('button');
  const telegram = form.elements.telegram;
  const tx = form.elements.tx;
  const network = () => transfer.querySelector('#chain-tron').checked ? 'TRC20' : 'BEP20';
  const showNetwork = () => {
    form.querySelector('#thanks-network').textContent = t('Выбранная сеть · ', 'Selected network · ') + network();
    tx.setCustomValidity('');
  };
  transfer.querySelectorAll('[name="fund-chain"]').forEach(radio => radio.addEventListener('change', showNetwork));
  tx.addEventListener('input', () => tx.setCustomValidity(''));
  showNetwork();
  async function checkAvailability() {
    if (!transfer.open || !box.hidden) return;
    try {
      const result = await fetch(new URL('/v1/thanks/status', settings.endpoint), {
        credentials:'omit', redirect:'error', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(5000)
      });
      if (result.ok && (await result.json()).accepting === true) box.hidden = false;
    } catch { /* Payment details stay usable when the private inbox is unavailable. */ }
  }
  transfer.addEventListener('toggle', checkAvailability);
  checkAvailability();
  let lastData, requestID, pending = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    const chain = network();
    const hash = tx.value.trim();
    if (hash && !(chain === 'BEP20' ? /^0x[a-f0-9]{64}$/i : /^[a-f0-9]{64}$/i).test(hash)) {
      tx.setCustomValidity(t('Проверь хеш перевода для выбранной сети.', 'Check the transaction hash for the selected network.'));
      tx.reportValidity();
      return;
    }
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
        button.hidden = true;
        telegram.disabled = tx.disabled = true;
      } else throw Error('Unavailable');
    } catch {
      status.textContent = t('Доставка не подтверждена. Попробуй ещё раз.', 'Delivery could not be confirmed. Please try again.');
    } finally { pending = false; button.disabled = false; }
  });
}
