const repository = '/repos/Andrea-gpu/hemingqizhen';
const catalogPath = 'docs/data/catalog.json';

export function connectGitHub(token) {
  async function api(path, method = 'GET', body) {
    const response = await fetch('https://api.github.com' + path, {
      method,
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2026-03-10',
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(45000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error('GitHub 返回 ' + response.status + '。' + (data.message ? ' ' + data.message : ''));
      error.status = response.status;
      throw error;
    }
    return data;
  }

  async function identity() {
    const user = await api('/user');
    if (user.login?.toLowerCase() !== 'andrea-gpu') throw new Error('请使用 Andrea-gpu 的令牌。');
    await api(repository);
  }

  async function currentState() {
    const ref = await api(repository + '/git/ref/heads/main');
    const parent = ref.object.sha;
    const [commit, catalog] = await Promise.all([
      api(repository + '/git/commits/' + parent),
      api(repository + '/contents/' + catalogPath + '?ref=' + parent),
    ]);
    const bytes = Uint8Array.from(atob(catalog.content.replace(/\s+/gu, '')), character => character.charCodeAt(0));
    return { parent, tree: commit.tree.sha, catalog: JSON.parse(new TextDecoder().decode(bytes)) };
  }

  async function update(packet, removing = false) {
    const key = packet.kind === 'mentor' ? 'mentors' : 'resources';
    const filename = packet.kind === 'resource' ? 'docs/data/files/' + packet.id + '.' + packet.details.extension : null;
    const blob = !removing && filename ? await api(repository + '/git/blobs', 'POST', { content: packet.file, encoding: 'base64' }) : null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const current = await currentState();
      const records = current.catalog[key];
      const exists = records.some(entry => entry.id === packet.id);
      if (removing ? !exists : exists) return current.catalog;
      current.catalog[key] = removing
        ? records.filter(entry => entry.id !== packet.id)
        : [{ id: packet.id, ...packet.details }, ...records];
      const files = [{
        path: catalogPath, mode: '100644', type: 'blob', content: JSON.stringify(current.catalog, null, 2) + '\n',
      }];
      if (filename) files.push({ path: filename, mode: '100644', type: 'blob', sha: removing ? null : blob.sha });
      const tree = await api(repository + '/git/trees', 'POST', { base_tree: current.tree, tree: files });
      const title = packet.kind === 'mentor' ? packet.details.name : packet.details.title;
      const commit = await api(repository + '/git/commits', 'POST', {
        message: (removing ? '下架：' : '发布：') + title.replace(/\s+/gu, ' '),
        parents: [current.parent], tree: tree.sha,
      });
      try {
        await api(repository + '/git/refs/heads/main', 'PATCH', { sha: commit.sha, force: false });
        return current.catalog;
      } catch (error) {
        if (attempt === 2 || ![409, 422].includes(error.status)) throw error;
      }
    }
  }
  return { identity, currentState, update };
}
