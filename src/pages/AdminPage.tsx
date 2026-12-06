import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Camera, Check, ExternalLink, Loader2, LogOut, Pencil, Trash2, X } from 'lucide-react';
import { ArticlesAdmin } from './AdminArticles';
import { NestLifeLogoBadge } from '../components/NestLifeLogo';
import { AMENITY_ICON_CHOICES, BRANCH_INFO, amenityLists, type BranchId } from '../data/branchInfo';
import { GitHubError, Repo, friendlyError, type Change, type TreeEntry } from '../lib/github';
import { resizeForWeb } from '../lib/imageResize';
import { smallSrc } from '../lib/photoSrc';
import { IMAGE_EXT, buildPhotoName, parsePhotoName } from '../lib/photoNames';
import {
  DAYS,
  MEALS,
  ROOMS,
  SOCIAL_FIELDS,
  applyAmenities,
  applyBranch,
  applySite,
  fieldKey,
  readAmenities,
  readBranch,
  readSite,
  validateAmenities,
  validateBranch,
  validateSite,
  type AmenitySettings,
  type BranchSettings,
} from '../lib/contentYaml';

const REPO = typeof __GITHUB_REPO__ === 'string' ? __GITHUB_REPO__ : '';
const TOKEN_KEY = 'nestlife-admin-key';
const BRANCHES = Object.values(BRANCH_INFO);
const FOLDERS = [
  { id: 'single-room', label: 'Single rooms', defaultCaption: 'Single room' },
  { id: 'double-room', label: 'Double sharing rooms', defaultCaption: 'Double sharing room' },
  { id: 'triple-room', label: 'Triple sharing rooms', defaultCaption: 'Triple sharing room' },
  { id: 'common-areas', label: 'Common areas (dining, lobby, building…)', defaultCaption: 'Common area' },
  { id: 'game-zone', label: 'Game zone', defaultCaption: 'Game zone' },
] as const;

type Tab = 'photos' | 'rent' | 'menu' | 'amenities' | 'seo' | 'links';
type Notify = (kind: 'ok' | 'error', text: string) => void;

export function AdminPage() {
  const [repo, setRepo] = useState<Repo | null>(null);
  const [booting, setBooting] = useState(() => !!localStorage.getItem(TOKEN_KEY));
  const [error, setError] = useState('');

  const connect = useCallback(async (input: string) => {
    try {
      let token = input.trim();
      // A GitHub key starts with github_pat_ / ghp_; anything else is the owner's password.
      if (!/^(github_pat_|ghp_)/.test(token)) {
        const resp = await fetch('/api/admin-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: token }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) throw new Error(data.error || 'Could not sign in.');
        token = data.token;
      }
      const r = new Repo(REPO, token);
      await r.connect();
      localStorage.setItem(TOKEN_KEY, token);
      setRepo(r);
      setError('');
    } catch (e) {
      localStorage.removeItem(TOKEN_KEY);
      setError(e instanceof Error && !(e instanceof GitHubError) ? e.message : friendlyError(e));
    } finally {
      setBooting(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'NestLife Admin';
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex, nofollow';
    document.head.append(m);
    const saved = localStorage.getItem(TOKEN_KEY);
    if (saved) connect(saved);
    return () => m.remove();
  }, [connect]);

  const signOut = () => {
    localStorage.removeItem(TOKEN_KEY);
    setRepo(null);
  };

  return (
    <div className="min-h-screen pb-24">
      <header className="mac-material border-b mac-hairline sticky top-0 z-40">
        <div className="max-w-[640px] mx-auto px-4 h-16 flex items-center gap-3">
          <NestLifeLogoBadge size={40} />
          <div className="flex-1 leading-tight">
            <p className="text-[17px] font-bold tracking-tight">NestLife Admin</p>
            <p className="text-[12px] text-ink-2 dark:text-[#aeaeb2]">Update photos, rent and menu</p>
          </div>
          <a href="/residents" className="text-[13px] font-medium text-brand px-2 whitespace-nowrap">Residents</a>
          {repo && (
            <button type="button" onClick={signOut} className="mac-icon-btn" aria-label="Sign out" title="Sign out">
              <LogOut className="w-[18px] h-[18px]" />
            </button>
          )}
        </div>
      </header>
      <main className="max-w-[640px] mx-auto px-4 pt-5">
        {booting ? (
          <p className="text-center text-ink-2 py-16"><Loader2 className="w-5 h-5 animate-spin inline" /> Opening…</p>
        ) : repo ? (
          <Panel repo={repo} />
        ) : (
          <Login onConnect={connect} error={error} />
        )}
      </main>
    </div>
  );
}

// ── Sign in ──────────────────────────────────────────────────────────────

function Login({ onConnect, error }: { onConnect: (t: string) => Promise<void>; error: string }) {
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mac-panel p-5 space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await onConnect(token);
        setBusy(false);
      }}
    >
      <div>
        <h1 className="text-[20px] font-semibold">Sign in</h1>
        <p className="text-[14px] text-ink-2 dark:text-[#aeaeb2] mt-1">
          Type the admin password (or paste the admin key). You only do this once on this phone.
        </p>
      </div>
      <input
        className="mac-field"
        type="password"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        placeholder="Password or admin key"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        aria-label="Admin password or key"
      />
      {error && <p role="alert" className="text-[14px] text-[#d70015]">{error}</p>}
      <button type="submit" className="mac-btn-primary !h-11 w-full" disabled={!token.trim() || busy}>
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign in'}
      </button>
    </form>
  );
}

// ── Main panel ───────────────────────────────────────────────────────────

function Panel({ repo }: { repo: Repo }) {
  const [tab, setTab] = useState<Tab>('photos');
  const [branch, setBranch] = useState<BranchId>('gowlidoddi');
  const [files, setFiles] = useState<TreeEntry[] | null>(null);
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const timer = useRef<number>(0);

  const notify: Notify = useCallback((kind, text) => {
    setToast({ kind, text });
    window.clearTimeout(timer.current);
    if (kind === 'ok') timer.current = window.setTimeout(() => setToast(null), 9000);
  }, []);

  const refresh = useCallback(async () => {
    try {
      setFiles(await repo.listFiles());
    } catch (e) {
      notify('error', friendlyError(e));
    }
  }, [repo, notify]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const savedOk = useCallback(
    async (what: string) => {
      notify('ok', `${what} Saved. The website updates in about 2 minutes.`);
      await refresh();
    },
    [notify, refresh]
  );

  return (
    <>
      <div className="mac-segmented w-full">
        {BRANCHES.map((b) => (
          <button key={b.id} type="button" aria-pressed={branch === b.id} onClick={() => setBranch(b.id)} className="mac-segment flex-1 px-3">
            {b.locality}
          </button>
        ))}
      </div>
      <div className="mac-segmented w-full mt-2.5">
        {([['photos', 'Photos'], ['rent', 'Rent'], ['menu', 'Menu'], ['amenities', 'Amenities'], ['seo', 'SEO'], ['links', 'Links']] as const).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className="mac-segment flex-1 px-2">
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {tab === 'photos' && <Photos repo={repo} branch={branch} files={files} savedOk={savedOk} notify={notify} />}
        {tab === 'rent' && <BranchForm key={`rent-${branch}`} repo={repo} branch={branch} mode="rent" savedOk={savedOk} notify={notify} />}
        {tab === 'menu' && <BranchForm key={`menu-${branch}`} repo={repo} branch={branch} mode="menu" savedOk={savedOk} notify={notify} />}
        {tab === 'amenities' && <AmenitiesForm key={`am-${branch}`} repo={repo} branch={branch} savedOk={savedOk} notify={notify} />}
        {tab === 'seo' && <ArticlesAdmin repo={repo} files={files} savedOk={savedOk} notify={notify} />}
        {tab === 'links' && <Links repo={repo} savedOk={savedOk} notify={notify} />}
      </div>

      {toast && (
        <div
          role="status"
          className={`fixed left-4 right-4 bottom-5 max-w-[608px] mx-auto z-50 rounded-2xl px-4 py-3 text-[14px] shadow-lg flex items-start gap-3 ${
            toast.kind === 'ok' ? 'bg-[#1d7a36] text-white' : 'bg-[#d70015] text-white'
          }`}
        >
          <span className="flex-1">{toast.text}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setToast(null)}><X className="w-4 h-4" /></button>
        </div>
      )}
    </>
  );
}

function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="text-[17px] font-semibold">{title}</h2>
      {hint && <p className="text-[13px] text-ink-2 dark:text-[#aeaeb2] mt-0.5">{hint}</p>}
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

// ── Photos ───────────────────────────────────────────────────────────────

interface PhotoItem {
  path: string;
  sha: string;
  file: string;
  folder: string;
  order: number;
  caption: string;
  ext: string;
}

interface Staged {
  id: number;
  base64: string;
  previewUrl: string;
  caption: string;
}

function Photos({ repo, branch, files, savedOk, notify }: { repo: Repo; branch: BranchId; files: TreeEntry[] | null; savedOk: (m: string) => Promise<void>; notify: Notify }) {
  const [busy, setBusy] = useState(false);
  const prefix = `content/photos/${branch}/`;

  const items = useMemo<PhotoItem[]>(() => {
    const out: PhotoItem[] = [];
    for (const f of files ?? []) {
      if (f.type !== 'blob' || !f.path.startsWith(prefix)) continue;
      const [folder, file, ...rest] = f.path.slice(prefix.length).split('/');
      if (!folder || !file || rest.length || !IMAGE_EXT.test(file)) continue;
      const { order, caption } = parsePhotoName(file);
      out.push({ path: f.path, sha: f.sha, file, folder, order, caption, ext: file.split('.').pop()!.toLowerCase() });
    }
    return out.sort((a, b) => a.order - b.order || a.file.localeCompare(b.file));
  }, [files, prefix]);

  const run = async (message: string, changes: Parameters<Repo['commit']>[1], done: string) => {
    setBusy(true);
    try {
      // A change with the same path as a deletion wins (e.g. swapping two same-caption files).
      const byPath = new Map<string, (typeof changes)[number]>();
      for (const c of changes) if (!byPath.has(c.path) || !('delete' in c)) byPath.set(c.path, c);
      await repo.commit(message, [...byPath.values()]);
      await savedOk(done);
    } catch (e) {
      notify('error', friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const rename = (it: PhotoItem, order: number, caption: string): Change[] => {
    const to = `${prefix}${it.folder}/${buildPhotoName(order, caption, it.ext)}`;
    return to === it.path ? [] : [{ path: it.path, delete: true }, { path: to, sha: it.sha }];
  };

  const move = (folderItems: PhotoItem[], i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= folderItems.length) return;
    // Give every photo in the folder its own number first, then swap the two.
    const nums: number[] = [];
    folderItems.forEach((it, k) => nums.push(k === 0 ? it.order : Math.max(it.order, nums[k - 1] + 1)));
    const swapped = [...folderItems];
    [swapped[i], swapped[j]] = [swapped[j], swapped[i]];
    const changes = swapped.flatMap((it, k) => rename(it, nums[k], it.caption));
    return run(`Admin: reorder photos (${branch})`, changes, 'Order changed.');
  };

  const editCaption = (it: PhotoItem) => {
    const next = window.prompt('Photo caption (shown under the photo):', it.caption);
    if (next == null || !next.trim() || next.trim() === it.caption) return;
    return run(`Admin: rename photo caption (${branch})`, rename(it, it.order, next.trim()), 'Caption changed.');
  };

  const remove = (it: PhotoItem) => {
    if (!window.confirm(`Delete this photo?\n\n${it.caption}\n\nThis removes it from the website.`)) return;
    return run(`Admin: delete photo (${branch}/${it.folder})`, [{ path: it.path, delete: true }], 'Photo deleted.');
  };

  const upload = async (folder: string, staged: Staged[]) => {
    let next = Math.max(0, ...items.map((i) => i.order)) + 1;
    const taken = new Set(items.map((i) => i.path));
    const changes: Change[] = staged.map((s) => {
      let path = '';
      do {
        path = `${prefix}${folder}/${buildPhotoName(next++, s.caption)}`;
      } while (taken.has(path));
      taken.add(path);
      return { path, base64: s.base64 };
    });
    await run(`Admin: add ${staged.length} photo${staged.length > 1 ? 's' : ''} (${branch}/${folder})`, changes, `${staged.length} photo${staged.length > 1 ? 's' : ''} added.`);
  };

  if (!files) return <p className="text-center text-ink-2 py-10"><Loader2 className="w-5 h-5 animate-spin inline" /> Loading photos…</p>;

  return (
    <div className={busy ? 'opacity-60 pointer-events-none' : ''}>
      {FOLDERS.map((f) => {
        const list = items.filter((i) => i.folder === f.id);
        return (
          <Card key={f.id} title={f.label} hint={list.length ? 'The first photo is the one people see first.' : 'No photos yet.'}>
            {list.length > 0 && (
              <ul className="mac-panel overflow-hidden mac-rows mb-3">
                {list.map((it, i) => (
                  <li key={it.path} className="flex items-center gap-1.5 p-2.5">
                    <Thumb repo={repo} item={it} branch={branch} />
                    <div className="flex-1 min-w-0 pl-1.5">
                      <p className="text-[14px] font-medium leading-snug line-clamp-2">{it.caption || '(no caption)'}</p>
                      <p className="text-[12px] text-ink-3">Position {i + 1}</p>
                    </div>
                    <IconBtn label="Move up" disabled={i === 0} onClick={() => move(list, i, -1)}><ArrowUp className="w-4 h-4" /></IconBtn>
                    <IconBtn label="Move down" disabled={i === list.length - 1} onClick={() => move(list, i, 1)}><ArrowDown className="w-4 h-4" /></IconBtn>
                    <IconBtn label="Change caption" onClick={() => editCaption(it)}><Pencil className="w-4 h-4" /></IconBtn>
                    <IconBtn label="Delete photo" onClick={() => remove(it)}><Trash2 className="w-4 h-4 text-[#d70015]" /></IconBtn>
                  </li>
                ))}
              </ul>
            )}
            <Uploader defaultCaption={f.defaultCaption} onPublish={(s) => upload(f.id, s)} notify={notify} />
          </Card>
        );
      })}
    </div>
  );
}

function IconBtn({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="mac-icon-btn disabled:opacity-30">
      {children}
    </button>
  );
}

/** Full-screen view of one photo. Tap anywhere, press Esc or tap the X to close. */
function PhotoViewer({ src, caption, onClose }: { src: string; caption?: string; onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={caption || 'Photo'} className="fixed inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-3" onClick={onClose}>
      <button type="button" aria-label="Close photo" className="absolute right-3 top-3 w-11 h-11 rounded-full bg-white/15 text-white inline-flex items-center justify-center" onClick={onClose}>
        <X className="w-5 h-5" />
      </button>
      <img src={src} alt={caption || ''} className="max-w-full max-h-[85vh] object-contain rounded-lg" onClick={(e) => e.stopPropagation()} />
      {caption && <p className="mt-3 text-white/90 text-[14px] text-center max-w-xl">{caption}</p>}
    </div>
  );
}

/** A small photo that opens full size when tapped. */
function ZoomImg({ src, full, caption, className, onError }: { src: string; full?: string; caption?: string; className: string; onError?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-label={`View photo${caption ? `: ${caption}` : ''}`} className="shrink-0 cursor-zoom-in" onClick={() => setOpen(true)}>
        <img src={src} alt="" loading="lazy" className={className} onError={onError} />
      </button>
      {open && <PhotoViewer src={full ?? src} caption={caption} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Live-site copy if it exists; otherwise (not deployed yet) the file straight from GitHub. */
function Thumb({ repo, item, branch }: { repo: Repo; item: PhotoItem; branch: BranchId }) {
  const live = smallSrc(`/photos/${branch}/${item.folder}/${encodeURIComponent(item.file)}`);
  const liveFull = `/photos/${branch}/${item.folder}/${encodeURIComponent(item.file)}`;
  const [src, setSrc] = useState(live);
  const [blob, setBlob] = useState<string | null>(null);
  useEffect(() => { setSrc(live); setBlob(null); }, [live]);
  return (
    <ZoomImg
      src={src}
      full={blob ?? (src === live ? liveFull : src)}
      caption={item.caption}
      className="w-14 h-14 rounded-lg object-cover bg-black/5"
      onError={() => {
        if (src === live) repo.blobUrl(item.sha).then((u) => { setBlob(u); setSrc(u); }).catch(() => {});
      }}
    />
  );
}

function Uploader({ defaultCaption, onPublish, notify }: { defaultCaption: string; onPublish: (s: Staged[]) => Promise<void>; notify: Notify }) {
  const [staged, setStaged] = useState<Staged[]>([]);
  const [working, setWorking] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const seq = useRef(0);

  const pick = async (list: FileList | null) => {
    if (!list?.length) return;
    setWorking(true);
    const added: Staged[] = [];
    for (const file of Array.from(list)) {
      try {
        const r = await resizeForWeb(file);
        added.push({ id: seq.current++, caption: defaultCaption, ...r });
      } catch (e) {
        notify('error', (e as Error).message);
      }
    }
    setStaged((s) => [...s, ...added]);
    setWorking(false);
    if (input.current) input.current.value = '';
  };

  return (
    <div>
      {staged.length > 0 && (
        <div className="mac-panel p-3 mb-3 space-y-3">
          <p className="text-[13px] text-ink-2">Check the caption of each new photo, then publish.</p>
          {staged.map((s) => (
            <div key={s.id} className="flex items-center gap-3">
              <ZoomImg src={s.previewUrl} caption={s.caption} className="w-14 h-14 rounded-lg object-cover" />
              <input
                className="mac-field flex-1"
                value={s.caption}
                aria-label="Photo caption"
                onChange={(e) => setStaged((l) => l.map((x) => (x.id === s.id ? { ...x, caption: e.target.value } : x)))}
              />
              <IconBtn label="Remove" onClick={() => setStaged((l) => l.filter((x) => x.id !== s.id))}><X className="w-4 h-4" /></IconBtn>
            </div>
          ))}
          <button
            type="button"
            className="mac-btn-primary !h-11 w-full"
            onClick={async () => {
              setWorking(true);
              await onPublish(staged);
              setStaged([]);
              setWorking(false);
            }}
            disabled={working}
          >
            {working ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Publish {staged.length} photo{staged.length > 1 ? 's' : ''}
          </button>
        </div>
      )}
      <label className="mac-btn !h-11 w-full cursor-pointer">
        {working && !staged.length ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />} Add photos
        <input ref={input} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => pick(e.target.files)} />
      </label>
    </div>
  );
}

// ── Rent / phone and Menu ────────────────────────────────────────────────

function useYamlFile(repo: Repo, path: string, notify: Notify) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    repo.readText(path).then((t) => live && setText(t)).catch((e) => notify('error', friendlyError(e)));
    return () => {
      live = false;
    };
  }, [repo, path, notify]);
  return [text, setText] as const;
}

function SaveBar({ dirty, busy, onSave }: { dirty: boolean; busy: boolean; onSave: () => void }) {
  return (
    <button type="button" className="mac-btn-primary !h-11 w-full" disabled={!dirty || busy} onClick={onSave}>
      {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} {dirty ? 'Save changes' : 'No changes yet'}
    </button>
  );
}

function AmenitiesForm({ repo, branch, savedOk, notify }: { repo: Repo; branch: BranchId; savedOk: (m: string) => Promise<void>; notify: Notify }) {
  const path = `content/${branch}.yaml`;
  const [text, setText] = useYamlFile(repo, path, notify);
  const [form, setForm] = useState<AmenitySettings | null>(null);
  const [orig, setOrig] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (text == null) return;
    const base = amenityLists(BRANCH_INFO[branch]);
    const s = readAmenities(text, { room: base.room, services: base.services });
    setForm(s);
    setOrig(JSON.stringify(s));
  }, [text, branch]);

  if (!form || text == null) return <p className="text-center text-ink-2 py-10"><Loader2 className="w-5 h-5 animate-spin inline" /> Loading…</p>;

  const dirty = JSON.stringify(form) !== orig;
  const save = async () => {
    const problem = validateAmenities(form);
    if (problem) return notify('error', problem);
    setBusy(true);
    try {
      const next = applyAmenities(text, form);
      await repo.commit(`Admin: update amenities (${branch})`, [{ path, text: next }]);
      setText(next);
      await savedOk('Amenities updated.');
    } catch (e) {
      notify('error', friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const list = (key: 'room' | 'services', title: string, hint: string) => {
    const rows = form[key];
    const set = (next: typeof rows) => setForm({ ...form, [key]: next });
    const swap = (i: number, j: number) => {
      if (j < 0 || j >= rows.length) return;
      const n = [...rows];
      [n[i], n[j]] = [n[j], n[i]];
      set(n);
    };
    return (
      <Card title={title} hint={hint}>
        <div className="mac-panel overflow-hidden mac-rows">
          {rows.map((r, i) => (
            <div key={i} className="px-3 py-2.5 space-y-2">
              <input className="mac-field w-full" value={r.label} placeholder="Name, e.g. Gym" aria-label="Amenity name" onChange={(e) => set(rows.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
              <div className="flex items-center gap-2">
                <select className="mac-field flex-1 min-w-0" value={r.icon} aria-label={`Icon for ${r.label || 'item'}`} onChange={(e) => set(rows.map((x, k) => (k === i ? { ...x, icon: e.target.value } : x)))}>
                  {AMENITY_ICON_CHOICES.map((c) => <option key={c.id} value={c.id}>Icon: {c.label}</option>)}
                </select>
                <button type="button" className="mac-icon-btn !w-9 !h-9" aria-label="Move up" disabled={i === 0} onClick={() => swap(i, i - 1)}><ArrowUp className="w-4 h-4" /></button>
                <button type="button" className="mac-icon-btn !w-9 !h-9" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => swap(i, i + 1)}><ArrowDown className="w-4 h-4" /></button>
                <button type="button" className="mac-icon-btn !w-9 !h-9 text-[#d70015]" aria-label={`Remove ${r.label || 'item'}`} onClick={() => set(rows.filter((_, k) => k !== i))}><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="mac-btn mt-2.5" onClick={() => set([...rows, { icon: 'other', label: '' }])}>+ Add</button>
      </Card>
    );
  };

  return (
    <>
      {list('room', 'In your room', 'What every room has.')}
      {list('services', 'Services', 'Shared facilities and services.')}
      <SaveBar dirty={dirty} busy={busy} onSave={save} />
    </>
  );
}

function BranchForm({ repo, branch, mode, savedOk, notify }: { repo: Repo; branch: BranchId; mode: 'rent' | 'menu'; savedOk: (m: string) => Promise<void>; notify: Notify }) {
  const path = `content/${branch}.yaml`;
  const [text, setText] = useYamlFile(repo, path, notify);
  const [form, setForm] = useState<BranchSettings | null>(null);
  const [orig, setOrig] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (text == null) return;
    const s = readBranch(text);
    setForm(s);
    setOrig(JSON.stringify(s));
  }, [text]);

  if (!form || text == null) return <p className="text-center text-ink-2 py-10"><Loader2 className="w-5 h-5 animate-spin inline" /> Loading…</p>;

  const dirty = JSON.stringify(form) !== orig;
  const save = async () => {
    const problem = validateBranch(form);
    if (problem) return notify('error', problem);
    setBusy(true);
    try {
      const next = applyBranch(text, form);
      await repo.commit(`Admin: update ${mode === 'rent' ? 'rent and phone' : 'food menu'} (${branch})`, [{ path, text: next }]);
      setText(next);
      await savedOk(mode === 'rent' ? 'Rent updated.' : 'Menu updated.');
    } catch (e) {
      notify('error', friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'rent') {
    return (
      <>
        <Card title="Phone number" hint="Used for the Call and WhatsApp buttons.">
          <input className="mac-field" inputMode="numeric" maxLength={14} value={form.phone} aria-label="Phone number" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </Card>
        <Card title="Monthly rent (₹)" hint="Per person. Leave a room empty to hide it from the website. Fill the AC box only if AC costs more; the website then shows both prices.">
          <div className="mac-panel overflow-hidden mac-rows">
            <div className="grid grid-cols-[1fr_6.5rem_6.5rem] gap-2 px-4 py-2 text-[12px] font-semibold text-ink-3 border-b mac-hairline">
              <span />
              <span className="text-right pr-2">Non-AC</span>
              <span className="text-right pr-2">AC</span>
            </div>
            {ROOMS.map((r) => (
              <div key={r.key} className="grid grid-cols-[1fr_6.5rem_6.5rem] gap-2 items-center px-4 py-2.5">
                <span className="text-[15px]">{r.label}</span>
                <input
                  className="mac-field text-right"
                  inputMode="numeric"
                  placeholder="—"
                  value={form.prices[r.key]}
                  aria-label={`${r.label} non-AC rent`}
                  onChange={(e) => setForm({ ...form, prices: { ...form.prices, [r.key]: e.target.value } })}
                />
                <input
                  className="mac-field text-right"
                  inputMode="numeric"
                  placeholder="same"
                  value={form.acPrices[r.key]}
                  aria-label={`${r.label} AC rent`}
                  onChange={(e) => setForm({ ...form, acPrices: { ...form.acPrices, [r.key]: e.target.value } })}
                />
              </div>
            ))}
          </div>
        </Card>
        <SaveBar dirty={dirty} busy={busy} onSave={save} />
      </>
    );
  }

  return (
    <>
      <Card title="Meal timings" hint="Shown above the menu, like 7:30 – 9:00 AM.">
        <div className="mac-panel overflow-hidden mac-rows">
          {MEALS.map((m) => (
            <label key={m} className="flex items-center gap-3 px-4 py-2.5">
              <span className="w-24 text-[15px] capitalize">{m}</span>
              <input className="mac-field flex-1" value={form.timings[m]} aria-label={`${m} time`} onChange={(e) => setForm({ ...form, timings: { ...form.timings, [m]: e.target.value } })} />
            </label>
          ))}
        </div>
      </Card>
      <Card title="Weekly menu" hint="Separate dishes with commas. Leave the whole menu empty to hide it from the website.">
        <div className="space-y-2">
          {DAYS.map((d) => (
            <details key={d} className="mac-panel group">
              <summary className="px-4 py-3 cursor-pointer text-[15px] font-medium list-none [&::-webkit-details-marker]:hidden flex items-center">
                <span className="flex-1">{d}</span>
                <span className="text-[12px] text-ink-3 group-open:hidden truncate max-w-[55%]">{form.menu[d].lunch}</span>
              </summary>
              <div className="px-4 pb-4 space-y-3">
                {MEALS.map((m) => (
                  <label key={m} className="block">
                    <span className="block text-[12px] font-medium text-ink-2 capitalize mb-1">{m}</span>
                    <textarea
                      className="mac-field !h-auto py-2"
                      rows={2}
                      value={form.menu[d][m]}
                      onChange={(e) => setForm({ ...form, menu: { ...form.menu, [d]: { ...form.menu[d], [m]: e.target.value } } })}
                    />
                  </label>
                ))}
              </div>
            </details>
          ))}
        </div>
      </Card>
      <SaveBar dirty={dirty} busy={busy} onSave={save} />
    </>
  );
}

// ── Social links ─────────────────────────────────────────────────────────

function Links({ repo, savedOk, notify }: { repo: Repo; savedOk: (m: string) => Promise<void>; notify: Notify }) {
  const path = 'content/site.yaml';
  const [text, setText] = useYamlFile(repo, path, notify);
  const [vals, setVals] = useState<Record<string, string> | null>(null);
  const [orig, setOrig] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (text == null) return;
    const v = readSite(text);
    setVals(v);
    setOrig(JSON.stringify(v));
  }, [text]);

  if (!vals || text == null) return <p className="text-center text-ink-2 py-10"><Loader2 className="w-5 h-5 animate-spin inline" /> Loading…</p>;

  const save = async () => {
    const problem = validateSite(vals);
    if (problem) return notify('error', problem);
    setBusy(true);
    try {
      const next = applySite(text, vals);
      await repo.commit('Admin: update social and Google links', [{ path, text: next }]);
      setText(next);
      await savedOk('Links updated.');
    } catch (e) {
      notify('error', friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Card title="Social media and Google" hint="Paste the full link. Filled links show in the website footer. Leave empty to hide.">
        <div className="space-y-3">
          {SOCIAL_FIELDS.map((f) => {
            const k = fieldKey(f.path);
            return (
              <label key={k} className="block">
                <span className="block text-[13px] font-medium text-ink-2 mb-1">{f.label}</span>
                <input
                  className="mac-field"
                  inputMode="url"
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder={f.placeholder}
                  value={vals[k]}
                  onChange={(e) => setVals({ ...vals, [k]: e.target.value })}
                />
              </label>
            );
          })}
        </div>
      </Card>
      <SaveBar dirty={JSON.stringify(vals) !== orig} busy={busy} onSave={save} />
      <a href="/" target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-brand dark:text-[#6fd34f] font-semibold">
        View website <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </>
  );
}
