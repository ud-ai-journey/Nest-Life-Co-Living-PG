/**
 * Talks to GitHub from the owner's phone to publish changes. The website is
 * rebuilt automatically after each commit (Vercel), so this is the whole "backend".
 * Several file changes go in ONE commit, so one change = one rebuild.
 */
const API = 'https://api.github.com';

export interface TreeEntry {
  path: string;
  sha: string;
  type: 'blob' | 'tree';
}

export type Change =
  | { path: string; delete: true }
  | { path: string; base64: string }
  | { path: string; sha: string }; // add/move an existing file's content to this path

export class GitHubError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

const utf8ToBase64 = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
};

export class Repo {
  branch = 'main';
  constructor(public repo: string, private token: string, fetchImpl: typeof fetch = (...a) => fetch(...a)) {
    this.f = fetchImpl;
  }
  private f: typeof fetch;

  private async call<T = any>(path: string, init: RequestInit = {}, accept = 'application/vnd.github+json'): Promise<T> {
    const res = await this.f(`${API}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: accept,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
    if (!res.ok) {
      let msg = res.statusText;
      try {
        msg = (await res.json()).message ?? msg;
      } catch {}
      throw new GitHubError(msg, res.status);
    }
    if (accept.includes('raw')) return (await res.text()) as T;
    return res.status === 204 ? (undefined as T) : res.json();
  }

  /** Checks the key works and can write to this repository. */
  async connect(): Promise<void> {
    const r = await this.call(`/repos/${this.repo}`);
    if (!r.permissions?.push) throw new GitHubError('This key can read the website but is not allowed to change it.', 403);
    this.branch = r.default_branch;
  }

  /** Every file in the repository (path + content id) at the latest commit. */
  async listFiles(): Promise<TreeEntry[]> {
    const ref = await this.call(`/repos/${this.repo}/git/ref/heads/${this.branch}`);
    const commit = await this.call(`/repos/${this.repo}/git/commits/${ref.object.sha}`);
    const tree = await this.call(`/repos/${this.repo}/git/trees/${commit.tree.sha}?recursive=1`);
    return tree.tree as TreeEntry[];
  }

  async readText(path: string): Promise<string> {
    return this.call(`/repos/${this.repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${this.branch}`, {}, 'application/vnd.github.raw+json');
  }

  /** Photo bytes for files that are not on the live site yet. */
  async blobUrl(sha: string): Promise<string> {
    const b = await this.call(`/repos/${this.repo}/git/blobs/${sha}`);
    const bin = atob(b.content.replace(/\n/g, ''));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
  }

  /** Writes all changes as a single commit. Retries once if someone else committed meanwhile. */
  async commit(message: string, changes: (Change | { path: string; text: string })[]): Promise<void> {
    // GitHub answers "not a fast-forward" (422) when the site changed between our read and our write,
    // or when an older answer for the branch tip was served from its cache. Re-read and retry a few times.
    for (let attempt = 0; ; attempt++) {
      if (attempt > 0) await new Promise((r) => setTimeout(r, 600 * attempt));
      const ref = await this.call(`/repos/${this.repo}/git/ref/heads/${this.branch}?nocache=${Date.now()}`, { cache: 'no-store' });
      const head = ref.object.sha as string;
      const commit = await this.call(`/repos/${this.repo}/git/commits/${head}`);
      const entries = [];
      for (const c of changes) {
        if ('delete' in c) {
          entries.push({ path: c.path, mode: '100644', type: 'blob', sha: null });
        } else if ('sha' in c) {
          entries.push({ path: c.path, mode: '100644', type: 'blob', sha: c.sha });
        } else {
          const content = 'text' in c ? utf8ToBase64(c.text) : c.base64;
          const blob = await this.call(`/repos/${this.repo}/git/blobs`, {
            method: 'POST',
            body: JSON.stringify({ content, encoding: 'base64' }),
          });
          entries.push({ path: c.path, mode: '100644', type: 'blob', sha: blob.sha });
        }
      }
      const tree = await this.call(`/repos/${this.repo}/git/trees`, {
        method: 'POST',
        body: JSON.stringify({ base_tree: commit.tree.sha, tree: entries }),
      });
      const next = await this.call(`/repos/${this.repo}/git/commits`, {
        method: 'POST',
        body: JSON.stringify({ message, tree: tree.sha, parents: [head] }),
      });
      try {
        await this.call(`/repos/${this.repo}/git/refs/heads/${this.branch}`, {
          method: 'PATCH',
          body: JSON.stringify({ sha: next.sha }),
        });
        return;
      } catch (e) {
        if (attempt < 4 && e instanceof GitHubError && e.status === 422) continue;
        throw e;
      }
    }
  }
}

/** Plain-English version of common failures. */
export function friendlyError(e: unknown): string {
  if (e instanceof GitHubError) {
    if (e.status === 422 && /fast.?forward/i.test(e.message)) return 'The website was being updated at the same moment. Nothing was lost. Please tap Save again.';
    if (e.status === 401) return 'The key was not accepted. It may have expired. Ask Uday for a new one.';
    if (e.status === 403 || e.status === 404) return 'This key is not allowed to change the website. Ask Uday to check it.';
    return `GitHub said: ${e.message}`;
  }
  if (e instanceof TypeError) return 'No internet connection. Please try again.';
  return (e as Error)?.message ?? 'Something went wrong.';
}
