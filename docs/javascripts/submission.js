const maxBytes = 15 * 1024 * 1024;
const extensions = new Set(['pdf', 'docx', 'pptx', 'xlsx', 'png', 'jpg', 'jpeg', 'txt', 'md']);
const idPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u;
const signatures = {
  pdf: '%PDF-', png: '\u0089PNG\r\n\u001a\n', jpg: '\u00ff\u00d8\u00ff', jpeg: '\u00ff\u00d8\u00ff',
  docx: 'PK\u0003\u0004', pptx: 'PK\u0003\u0004', xlsx: 'PK\u0003\u0004'
};

function text(value, label, limit, required = true) {
  const clean = typeof value === 'string' ? value.trim() : '';
  if ((required && !clean) || clean.length > limit) throw new Error('请检查' + label + '。');
  return clean;
}

function tags(value, label, required = false) {
  const items = Array.isArray(value) ? value : (value || '').split(/[、，,；;\n]+/u);
  const clean = [...new Set(items.map(item => text(item, label, 24, false)).filter(Boolean))];
  if (clean.length > 8 || (required && !clean.length)) throw new Error('请检查' + label + '，最多填写 8 个短标签。');
  return clean;
}

function mentor(data) {
  const year = text(data.year, '年级', 12);
  const contactMethod = text(data.contactMethod, '联系方式类型', 12);
  if (!['大一', '大二', '大三', '大四', '大五及以上', '研究生'].includes(year)) throw new Error('请选择正确的年级。');
  if (!['QQ', '微信', '邮箱', '其他'].includes(contactMethod)) throw new Error('请选择联系方式类型。');
  return {
    name: text(data.name, '公开昵称', 24),
    year, major: text(data.major, '专业方向', 50),
    hobbies: tags(data.hobbies, '兴趣爱好'),
    topics: tags(data.topics, '愿意聊的话题', true),
    style: tags(data.style, '交流习惯'),
    bio: text(data.bio, '自我介绍', 220, false),
    contactMethod, contact: text(data.contact, '联系方式', 100),
  };
}

function resource(data) {
  const filename = text(data.filename, '文件名', 160);
  const extension = filename.split('.').at(-1).toLowerCase();
  if (!extensions.has(extension) || /[\\/\u0000-\u001f\u007f]/u.test(filename)) throw new Error('请选择支持的资料格式。');
  if (!Number.isSafeInteger(data.size) || data.size < 1 || data.size > maxBytes) throw new Error('请选择 15 MB 以内的资料文件。');
  return {
    title: text(data.title, '资料标题', 80),
    author: text(data.author, '公开署名', 24),
    subject: text(data.subject, '科目或主题', 24),
    grade: text(data.grade, '适用年级', 12),
    type: text(data.type, '资料类型', 20),
    description: text(data.description, '资料简介', 400),
    filename, extension, size: data.size,
  };
}

function bytes(value, details) {
  if (typeof value !== 'string' || value.length !== Math.ceil(details.size / 3) * 4) throw new Error('投稿包中的文件不完整。');
  let binary;
  try { binary = atob(value); } catch { throw new Error('投稿包中的文件编码有误。'); }
  if (binary.length !== details.size) throw new Error('投稿包中的文件大小不一致。');
  const signature = signatures[details.extension];
  if (signature && !binary.startsWith(signature)) throw new Error('文件内容与扩展名不一致。');
  return binary;
}

export function decodePackage(value) {
  if (value?.version !== 1 || !idPattern.test(value.id) || value.consent !== true || !['mentor', 'resource'].includes(value.kind)) {
    throw new Error('请选择从鹤鸣启真网站下载的有效投稿包。');
  }
  if (!value.details || typeof value.details !== 'object') throw new Error('投稿包缺少资料内容。');
  if (value.kind === 'mentor') return { id: value.id, kind: value.kind, details: mentor(value.details) };
  const details = resource(value.details);
  bytes(value.file, details);
  return { id: value.id, kind: value.kind, details, file: value.file };
}

export async function createPackage(kind, form) {
  if (form.get('consent') !== 'on') throw new Error('请确认同意公开展示或分享。');
  const fields = Object.fromEntries(form.entries());
  const base = { version: 1, id: crypto.randomUUID(), kind, consent: true };
  if (kind === 'mentor') return { ...base, details: mentor(fields) };
  if (!(fields.file instanceof File)) throw new Error('请上传资料文件。');
  const details = resource({ ...fields, filename: fields.file.name, size: fields.file.size });
  const file = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1));
    reader.onerror = () => reject(new Error('暂时无法读取文件，请重新选择。'));
    reader.readAsDataURL(fields.file);
  });
  bytes(file, details);
  return { ...base, details, file };
}

export function attachmentFor(packet) {
  return new Blob([Uint8Array.from(bytes(packet.file, packet.details), character => character.charCodeAt(0))]);
}
