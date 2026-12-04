import { actionLink, element, publicFile, saveBlob, showStatus } from './shared.js';
import { attachmentFor, decodePackage } from './submission.js';
import { connectGitHub } from './github.js';

const login = document.querySelector('#review-login');
const queue = document.querySelector('#review-queue');
const status = document.querySelector('#review-status');
const importer = document.querySelector('#review-import');
const fileInput = document.querySelector('#review-package');
const draft = document.querySelector('#review-draft');
let github;
let busy = false;

function renderCatalog(catalog) {
  const items = [
    ...catalog.mentors.map(details => ({ id: details.id, kind: 'mentor', details })),
    ...catalog.resources.map(details => ({ id: details.id, kind: 'resource', details })),
  ];
  queue.replaceChildren(...items.map(packet => entryCard(packet, false)));
  if (!items.length) queue.append(element('p', '网站暂未发布报名资料或学习资料。', 'notice'));
  queue.hidden = false;
  document.querySelector('#published-heading').hidden = false;
}

function entryCard(packet, pending) {
  const entry = packet.details;
  const card = element('article', undefined, 'catalog-card');
  const meta = packet.kind === 'mentor' ? entry.year + ' / ' + entry.major
    : [entry.subject, entry.grade, entry.type, entry.author].join(' / ');
  card.append(element('h3', entry.title || entry.name), element('p', meta, 'catalog-meta'));
  if (packet.kind === 'mentor') {
    if (entry.bio) card.append(element('p', entry.bio));
    if (entry.hobbies.length) card.append(element('p', '爱好：' + entry.hobbies.join('、')));
    card.append(element('p', '话题：' + entry.topics.join('、')));
    if (entry.style.length) card.append(element('p', '交流方式：' + entry.style.join('、')));
    card.append(element('p', entry.contactMethod + '：' + entry.contact));
  } else {
    card.append(element('p', entry.description));
  }
  const actions = element('div', undefined, 'inline-actions');
  const publish = element('button', pending ? '确认公开发布' : '下架', 'button button-primary');
  publish.type = 'button';
  publish.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    publish.disabled = true;
    showStatus(status, pending ? '正在发布到 GitHub…' : '正在下架…');
    try {
      const catalog = await github.update(packet, !pending);
      if (pending) draft.replaceChildren();
      renderCatalog(catalog);
      showStatus(status, '已提交到 GitHub。公开页面会在 GitHub Pages 自动更新后刷新。');
    } catch (error) {
      showStatus(status, error.message);
    } finally {
      publish.disabled = false;
      busy = false;
    }
  });
  actions.append(publish);
  if (packet.kind === 'resource' && pending) {
    const file = element('button', '下载原文件核对', 'button button-secondary');
    file.type = 'button';
    file.addEventListener('click', () => saveBlob(attachmentFor(packet), entry.filename));
    actions.append(file);
  } else if (packet.kind === 'resource') {
    const download = actionLink('下载公开文件', publicFile(entry));
    download.download = entry.filename;
    actions.append(download);
  }
  card.append(actions);
  return card;
}

fileInput.addEventListener('change', async () => {
  const file = fileInput.files[0];
  if (!file || busy) return;
  try {
    if (file.size > 22 * 1024 * 1024) throw new Error('投稿包超过 22 MB。');
    const packet = decodePackage(JSON.parse(await file.text()));
    draft.replaceChildren(entryCard(packet, true));
    showStatus(status, '已读入投稿包。请先核对内容。');
  } catch (error) {
    draft.replaceChildren();
    showStatus(status, error.message);
  } finally {
    fileInput.value = '';
  }
});

login.addEventListener('submit', async event => {
  event.preventDefault();
  const button = login.querySelector('button');
  button.disabled = true;
  const candidate = connectGitHub(new FormData(login).get('token').trim());
  showStatus(status, '正在验证组织者身份…');
  try {
    await candidate.identity();
    const { catalog } = await candidate.currentState();
    github = candidate;
    login.reset();
    login.hidden = true;
    importer.hidden = false;
    renderCatalog(catalog);
    showStatus(status, '');
  } catch (error) {
    showStatus(status, error.message);
  } finally {
    button.disabled = false;
  }
});
