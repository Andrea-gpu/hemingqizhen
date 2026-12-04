export async function loadCatalog() {
  const response = await fetch(new URL('../data/catalog.json', import.meta.url), {
    signal: AbortSignal.timeout(12000),
    cache: 'no-cache'
  });
  if (!response.ok) throw new Error('暂时无法读取已发布的资料。');
  return response.json();
}

export function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function showStatus(node, message) {
  node.textContent = message;
  node.hidden = !message;
}

export function actionLink(label, href, emphasis = false) {
  const node = element('a', label, emphasis ? 'button button-primary' : 'button button-secondary');
  node.href = href;
  return node;
}

export function publicFile(resource) {
  return new URL('../data/files/' + encodeURIComponent(resource.id + '.' + resource.extension), import.meta.url).href;
}

export function saveBlob(blob, filename) {
  const href = URL.createObjectURL(blob);
  const link = element('a');
  link.href = href;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 20000);
}
