import { actionLink, element, loadCatalog, publicFile, showStatus } from './shared.js';

const form = document.querySelector('#library-filter');
const search = document.querySelector('#resource-search');
const status = document.querySelector('#library-status');
const list = document.querySelector('#resource-list');
const filters = Object.fromEntries(['subject', 'grade', 'type'].map(key => [key, document.querySelector('#resource-' + key)]));
let resources = [];

function resourceCard(resource) {
  const row = element('article', undefined, 'catalog-card');
  const headline = element('h3', resource.title);
  const meta = element('p', [resource.subject, resource.grade, resource.type, '分享者 ' + resource.author].join(' / '), 'catalog-meta');
  const actions = element('div', undefined, 'inline-actions');
  if (resource.extension === 'pdf') {
    const preview = actionLink('预览 PDF', publicFile(resource));
    preview.target = '_blank';
    preview.rel = 'noopener noreferrer';
    actions.append(preview);
  }
  const download = actionLink('下载资料', publicFile(resource), true);
  download.download = resource.filename;
  actions.append(download);
  row.append(headline, meta, element('p', resource.description), actions);
  return row;
}

function render() {
  const query = search.value.trim().toLocaleLowerCase();
  const visible = resources.filter(resource =>
    Object.entries(filters).every(([key, select]) => !select.value || resource[key] === select.value) &&
    (!query || [resource.title, resource.subject, resource.description, resource.author, resource.type]
      .join(' ').toLocaleLowerCase().includes(query)));
  list.replaceChildren(...visible.map(resourceCard));
  showStatus(status, !resources.length ? '资料库正在接收投稿。第一份资料发布后会出现在这里。'
    : visible.length ? '找到 ' + visible.length + ' 份资料。' : '没有找到符合条件的资料，可以换个关键词。');
}

try {
  resources = (await loadCatalog()).resources;
  for (const [key, select] of Object.entries(filters)) {
    for (const value of [...new Set(resources.map(resource => resource[key]))].sort((a, b) => a.localeCompare(b, 'zh'))) {
      const option = element('option', value);
      option.value = value;
      select.append(option);
    }
  }
  form.addEventListener('input', render);
  form.addEventListener('submit', event => {
    event.preventDefault();
    render();
  });
  render();
} catch {
  showStatus(status, '暂时无法读取资料库，请稍后重新打开。');
}
