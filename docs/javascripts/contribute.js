import { saveBlob, showStatus } from './shared.js';
import { createPackage } from './submission.js';

const tabs = [...document.querySelectorAll('[data-form]')];
const forms = Object.fromEntries(tabs.map(tab => [tab.dataset.form, document.querySelector('#' + tab.dataset.form + '-form')]));

function openForm(kind) {
  for (const tab of tabs) {
    const selected = tab.dataset.form === kind;
    tab.setAttribute('aria-pressed', String(selected));
    forms[tab.dataset.form].hidden = !selected;
  }
}

for (const tab of tabs) tab.addEventListener('click', () => openForm(tab.dataset.form));
if (location.hash === '#resource-form') openForm('resource');

for (const [kind, form] of Object.entries(forms)) {
  const status = document.querySelector('#' + kind + '-form-status');
  const submit = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    submit.disabled = true;
    showStatus(status, '正在生成投稿包…');
    try {
      const packet = await createPackage(kind, new FormData(form));
      const blob = new Blob([JSON.stringify(packet)], { type: 'application/json' });
      saveBlob(blob, 'heming-' + kind + '-' + packet.id.slice(0, 8) + '.json');
      showStatus(status, '投稿包已生成。请把下载的 JSON 文件发给宣讲负责人，核对发布后会出现在网站上。');
    } catch (error) {
      showStatus(status, error.message || '暂时无法生成投稿包，请稍后重试。');
    } finally {
      submit.disabled = false;
    }
  });
}
