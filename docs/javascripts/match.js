import { element, loadCatalog, showStatus } from './shared.js';

const form = document.querySelector('#match-form');
const stepBox = document.querySelector('#match-step');
const status = document.querySelector('#match-status');
const next = document.querySelector('#next-step');
const previous = document.querySelector('#previous-step');
const results = document.querySelector('#match-results');
const steps = [
  { key: 'style', name: '交流习惯', question: '你喜欢怎样的聊天方式？', help: '可以写下希望对方怎么聊天，也可以直接继续。' },
  { key: 'hobbies', name: '课余爱好', question: '哪些爱好能让你聊起来？', help: '可以选择多个爱好，也可以添加自己的。' },
  { key: 'major', name: '专业方向', question: '你对什么学习方向好奇？', help: '还没想好时可以直接继续。' },
  { key: 'topics', name: '想聊的话题', question: '这次最想聊什么？', help: '你可以选具体的话题，也可以让系统综合前几步的选择。' },
];
const selections = Object.fromEntries(steps.map(({ key }) => [key, []]));
const normalize = value => value.trim().normalize('NFKC').toLocaleLowerCase();
const fields = (mentor, key) => key === 'major' ? [mentor.major] : mentor[key];
let mentors = [];
let stepIndex = 0;
let priority = '';
let pendingInput;
let catalogReady = false;

function uniqueOptions(mentorList, key) {
  const options = new Map();
  for (const value of mentorList.flatMap(mentor => fields(mentor, key))) {
    if (value && !options.has(normalize(value))) options.set(normalize(value), value);
  }
  return [...options.values()];
}

function updateChosen(tags, value) {
  const existing = tags.findIndex(tag => normalize(tag) === normalize(value));
  if (existing >= 0) tags.splice(existing, 1);
  else if (tags.length < 8) tags.push(value);
}

function makeTag(value, tags) {
  const button = element('button', value, 'tag');
  button.type = 'button';
  const setState = () => button.setAttribute('aria-pressed', String(tags.some(tag => normalize(tag) === normalize(value))));
  setState();
  button.addEventListener('click', () => {
    updateChosen(tags, value);
    setState();
  });
  return button;
}

function renderStep(focus = false) {
  const step = steps[stepIndex];
  const tags = selections[step.key];
  document.querySelector('#step-label').textContent = '第 ' + (stepIndex + 1) + ' 步，共 ' + steps.length + ' 步 · ' + step.name;
  document.querySelector('#step-progress').value = stepIndex + 1;
  previous.hidden = stepIndex === 0;
  next.textContent = stepIndex === steps.length - 1 ? '查看推荐' : '继续';

  const heading = element('h2', step.question);
  heading.tabIndex = -1;
  const optionList = element('div', undefined, 'tag-list');
  const available = uniqueOptions(mentors, step.key);
  const listed = new Set(available.map(normalize));
  for (const value of [...available, ...tags.filter(tag => !listed.has(normalize(tag)))]) {
    optionList.append(makeTag(value, tags));
  }
  const custom = element('div', undefined, 'custom-tag');
  const customLabel = element('label', '添加自己的答案');
  const input = element('input');
  input.maxLength = 24;
  input.placeholder = '输入一个词或短句';
  customLabel.append(input);
  pendingInput = () => {
    const value = input.value.trim();
    if (value && tags.length < 8 && !tags.some(tag => normalize(tag) === normalize(value))) tags.push(value);
    input.value = '';
  };
  const add = element('button', '添加', 'button button-secondary');
  add.type = 'button';
  add.addEventListener('click', () => {
    pendingInput();
    renderStep();
    stepBox.querySelector('input').focus();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      add.click();
    }
  });
  custom.append(customLabel, add);
  stepBox.replaceChildren(heading, element('p', step.help, 'step-description'), optionList, custom);

  if (stepIndex === steps.length - 1) {
    const label = element('label', '推荐时优先看什么？');
    const select = element('select');
    for (const [value, name] of [['', '综合匹配'], ...steps.map(({ key, name }) => [key, name])]) {
      const option = element('option', name);
      option.value = value;
      select.append(option);
    }
    select.value = priority;
    select.addEventListener('change', () => { priority = select.value; });
    label.append(select);
    stepBox.append(label);
  }
  if (focus) heading.focus();
}

function equalTag(first, second) {
  const a = normalize(first);
  const b = normalize(second);
  return a === b || (Math.min(a.length, b.length) >= 2 && (a.includes(b) || b.includes(a)));
}

function rankMentors() {
  const matches = mentors.map(mentor => {
    const reasons = [];
    let score = 0;
    for (const step of steps) {
      const matched = selections[step.key].filter(tag => fields(mentor, step.key).some(value => equalTag(tag, value)));
      if (matched.length) {
        reasons.push(step.name + '：' + matched.join('、'));
        score += matched.length * (priority === step.key ? 3 : 1);
      }
    }
    return { mentor, score, reasons };
  });
  return matches.filter(entry => entry.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
}

function mentorCard({ mentor, reasons }) {
  const card = element('article', undefined, 'catalog-card');
  card.append(element('h3', mentor.name), element('p', mentor.year + ' / ' + mentor.major, 'catalog-meta'));
  if (mentor.bio) card.append(element('p', mentor.bio));
  card.append(element('p', '推荐理由：' + reasons.join('；')));

  const details = element('details');
  const contactLine = element('div', undefined, 'contact-line');
  const copy = element('button', '复制', 'button button-secondary');
  copy.type = 'button';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(mentor.contact);
      copy.textContent = '已复制';
    } catch {
      copy.textContent = '请长按或选中文字复制';
    }
  });
  contactLine.append(element('p', mentor.contactMethod + '：' + mentor.contact), copy);
  details.append(element('summary', '联系这位学长学姐'), contactLine);
  card.append(details);
  return card;
}

function showResults() {
  const heading = element('h2', '你的兴趣卡');
  heading.tabIndex = -1;
  const summary = element('section', undefined, 'surface interest-summary');
  const tags = element('div', undefined, 'tag-list');
  const chosen = Object.values(selections).flat();
  for (const value of [...new Set(chosen)]) tags.append(element('span', value, 'noninteractive-tag'));
  const edit = element('button', '调整答案', 'button button-secondary');
  edit.type = 'button';
  edit.addEventListener('click', () => {
    stepIndex = 0;
    results.hidden = true;
    form.hidden = false;
    renderStep(true);
  });
  const editRow = element('div', undefined, 'form-actions');
  editRow.append(edit);
  summary.append(heading, chosen.length ? tags : element('p', '还可以添加想聊的话题或兴趣。'), editRow);

  const candidates = rankMentors();
  const list = element('div', undefined, 'catalog-list');
  for (const candidate of candidates) list.append(mentorCard(candidate));
  if (!candidates.length) {
    const message = !catalogReady ? '暂时无法读取学长学姐名录。' : !mentors.length
      ? '第一批学长学姐资料公布后，这里会显示推荐。'
      : !chosen.length ? '先添加一个兴趣或话题，就可以生成有依据的推荐。'
      : '暂时没有相符的学长学姐，可以试着添加或调整关键词。';
    list.append(element('p', message, 'notice'));
  }
  results.replaceChildren(summary, element('h2', '推荐的学长学姐'), list);
  form.hidden = true;
  results.hidden = false;
  heading.focus();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  pendingInput();
  if (stepIndex === steps.length - 1) showResults();
  else {
    stepIndex += 1;
    renderStep(true);
  }
});

previous.addEventListener('click', () => {
  pendingInput();
  stepIndex -= 1;
  renderStep(true);
});

showStatus(status, '正在读取学长学姐名录…');
try {
  const catalog = await loadCatalog();
  mentors = catalog.mentors;
  catalogReady = true;
  showStatus(status, mentors.length ? '' : '名录正在开放登记。你可以先填写自己的兴趣卡。');
} catch {
  showStatus(status, '暂时无法读取学长学姐名录。你仍然可以填写兴趣卡。');
}
form.hidden = false;
renderStep();
