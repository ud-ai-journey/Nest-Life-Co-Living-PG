import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Camera, Check, ExternalLink, Eye, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { friendlyError, type Change, type Repo, type TreeEntry } from '../lib/github';
import { resizeForWeb } from '../lib/imageResize';
import { buildArticleFile, parseArticleFile, slugFromTitle, splitFrontMatter } from '../lib/articles';
import { articleImageUrl, fmtArticleDate, humanizeSlug } from '../lib/articleView';
import { countWords, plainText, renderMarkdown } from '../lib/markdown';

type Notify = (kind: 'ok' | 'error', text: string) => void;
const DIR = 'content/articles/';
const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

interface Draft {
  /** Existing file name when editing; undefined for a new article. */
  file?: string;
  date: string;
  slug: string;
  title: string;
  description: string;
  body: string;
  /** Cover picture already on the site (file name inside content/articles/images). */
  image?: string;
  /** Newly chosen cover picture, not uploaded yet. */
  newImage?: { base64: string; previewUrl: string };
}

function Label({ children, hint, right }: { children: ReactNode; hint?: string; right?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 mb-1.5">
      <span className="text-[13px] font-medium text-ink-2 dark:text-[#aeaeb2]">
        {children}
        {hint && <span className="font-normal text-ink-3"> · {hint}</span>}
      </span>
      {right}
    </div>
  );
}

export function ArticlesAdmin({ repo, files, savedOk, notify }: { repo: Repo; files: TreeEntry[] | null; savedOk: (m: string) => Promise<void>; notify: Notify }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState('');

  const items = useMemo(() => {
    const out: { file: string; path: string; date: string; slug: string }[] = [];
    for (const f of files ?? []) {
      if (f.type !== 'blob' || !f.path.startsWith(DIR)) continue;
      const file = f.path.slice(DIR.length);
      const p = parseArticleFile(file);
      if (p) out.push({ file, path: f.path, ...p });
    }
    return out.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  }, [files]);

  const open = async (it: (typeof items)[number]) => {
    setBusy(it.file);
    try {
      const { front, body } = splitFrontMatter(await repo.readText(it.path));
      setDraft({
        file: it.file,
        date: it.date,
        slug: it.slug,
        title: String(front.title ?? ''),
        description: String(front.description ?? ''),
        body: body.trim(),
        image: front.image ? String(front.image) : undefined,
      });
    } catch (e) {
      notify('error', friendlyError(e));
    } finally {
      setBusy('');
    }
  };

  const remove = async (it: (typeof items)[number]) => {
    if (!window.confirm(`Delete this article?\n\n${humanizeSlug(it.slug)}\n\nIt will disappear from the website and Google will stop showing it.`)) return;
    setBusy(it.file);
    try {
      const changes: Change[] = [{ path: it.path, delete: true }];
      const imgPath = `${DIR}images/${it.slug}.jpg`;
      if ((files ?? []).some((f) => f.path === imgPath)) changes.push({ path: imgPath, delete: true });
      await repo.commit(`Admin: delete article (${it.slug})`, changes);
      await savedOk('Article deleted.');
    } catch (e) {
      notify('error', friendlyError(e));
    } finally {
      setBusy('');
    }
  };

  if (draft) {
    return (
      <Editor
        repo={repo}
        draft={draft}
        existingSlugs={items.filter((i) => i.file !== draft.file).map((i) => i.slug)}
        existingFiles={(files ?? []).map((f) => f.path)}
        onClose={() => setDraft(null)}
        onSaved={async (msg) => {
          setDraft(null);
          await savedOk(msg);
        }}
        notify={notify}
      />
    );
  }

  return (
    <>
      <button type="button" className="mac-btn-primary !h-11 w-full" onClick={() => setDraft({ date: todayLocal(), slug: '', title: '', description: '', body: '' })}>
        <Plus className="w-4 h-4" /> Write a new article
      </button>
      <p className="text-[13px] text-ink-2 dark:text-[#aeaeb2] mt-2.5">
        Articles help people find NestLife on Google. Write in ChatGPT, read and edit it, paste it here, and publish. It appears on the website in about 2 minutes.
      </p>

      <h2 className="text-[17px] font-semibold mt-6 mb-2.5">Published articles ({items.length})</h2>
      {files === null ? (
        <p className="text-center py-8"><Loader2 className="w-5 h-5 animate-spin inline text-ink-3" /></p>
      ) : items.length === 0 ? (
        <p className="mac-panel p-5 text-[14px] text-ink-2">No articles yet. Your first one will show up here.</p>
      ) : (
        <div className="mac-panel mac-rows overflow-hidden">
          {items.map((it) => (
            <div key={it.file} className="flex items-center gap-2 px-4 py-3">
              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-medium truncate">{humanizeSlug(it.slug)}</p>
                <p className="text-[12px] text-ink-3">{fmtArticleDate(it.date)}</p>
              </div>
              <a className="mac-icon-btn !w-9 !h-9" href={`/articles/${it.slug}`} target="_blank" rel="noopener" aria-label="View on the website"><ExternalLink className="w-4 h-4" /></a>
              <button type="button" className="mac-icon-btn !w-9 !h-9" aria-label="Edit" disabled={!!busy} onClick={() => open(it)}>
                {busy === it.file ? <Loader2 className="w-4 h-4 animate-spin" /> : <Pencil className="w-4 h-4" />}
              </button>
              <button type="button" className="mac-icon-btn !w-9 !h-9 text-[#d70015]" aria-label="Delete" disabled={!!busy} onClick={() => remove(it)}><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function Editor({
  repo, draft: initial, existingSlugs, existingFiles, onClose, onSaved, notify,
}: {
  repo: Repo;
  draft: Draft;
  existingSlugs: string[];
  existingFiles: string[];
  onClose: () => void;
  onSaved: (msg: string) => Promise<void>;
  notify: Notify;
}) {
  const [d, setD] = useState<Draft>(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.file);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const editing = !!initial.file;
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));

  const html = useMemo(() => (preview ? renderMarkdown(d.body) : ''), [preview, d.body]);
  const words = useMemo(() => countWords(plainText(renderMarkdown(d.body))), [d.body]);

  const checks = [
    { ok: d.title.trim().length >= 30 && d.title.trim().length <= 65, text: `Title is ${d.title.trim().length} letters (30–65 shows fully in Google)` },
    { ok: d.description.trim().length >= 110 && d.description.trim().length <= 160, text: `Description is ${d.description.trim().length} letters (110–160 is ideal)` },
    { ok: words >= 500, text: `${words} words (500 or more ranks best; under 300 is thin)` },
    { ok: (d.body.match(/^#{2,3}\s/gm) ?? []).length >= 2, text: 'Has at least two headings (start a line with ##)' },
    { ok: /\]\((\/|https?:\/\/(www\.)?nestlifecoliving\.com)/.test(d.body), text: 'Links to a NestLife page, like [our Gowlidoddi branch](/gowlidoddi)' },
  ];

  const slugClash = !editing && existingSlugs.includes(d.slug);
  const problem = !d.title.trim()
    ? 'Add a title.'
    : !d.description.trim()
      ? 'Add a short description (shown in Google).'
      : !d.slug
        ? 'Add a web address.'
        : slugClash
          ? 'Another article already uses this web address.'
          : words < 50
            ? 'The article text is too short.'
            : '';

  const pickImage = async (file?: File) => {
    if (!file) return;
    try {
      const r = await resizeForWeb(file, 1600);
      set({ newImage: r });
    } catch (e) {
      notify('error', e instanceof Error ? e.message : 'Could not read that photo.');
    }
  };

  const publish = async () => {
    if (problem) return notify('error', problem);
    setBusy(true);
    try {
      const path = `${DIR}${editing ? initial.file : `${d.date}-${d.slug}.md`}`;
      const imageName = d.newImage ? `${d.slug}.jpg` : d.image;
      const changes: (Change | { path: string; text: string })[] = [
        { path, text: buildArticleFile({ title: d.title, description: d.description, image: imageName }, d.body) },
      ];
      if (d.newImage) {
        changes.push({ path: `${DIR}images/${imageName}`, base64: d.newImage.base64 });
        if (d.image && d.image !== imageName && existingFiles.includes(`${DIR}images/${d.image}`)) changes.push({ path: `${DIR}images/${d.image}`, delete: true });
      }
      await repo.commit(`Admin: ${editing ? 'update' : 'publish'} article (${d.slug})`, changes);
      await onSaved(editing ? 'Article updated.' : 'Article published.');
    } catch (e) {
      notify('error', friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const cover = d.newImage?.previewUrl ?? (d.image ? articleImageUrl(d.image) : '');

  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <button type="button" className="mac-btn !h-9" onClick={() => (window.confirm('Leave without publishing? Your changes will be lost.') ? onClose() : undefined)}>
          <X className="w-4 h-4" /> Close
        </button>
        <h2 className="text-[17px] font-semibold flex-1">{editing ? 'Edit article' : 'New article'}</h2>
        <button type="button" className="mac-btn !h-9" aria-pressed={preview} onClick={() => setPreview((v) => !v)}>
          <Eye className="w-4 h-4" /> {preview ? 'Edit' : 'Preview'}
        </button>
      </div>

      {preview ? (
        <div className="mac-panel p-5">
          <h1 className="text-[26px] font-bold leading-tight">{d.title || 'Title'}</h1>
          <p className="mt-2 text-ink-2 dark:text-[#aeaeb2]">{d.description}</p>
          {cover && <img src={cover} alt="" className="mt-4 w-full aspect-[16/9] object-cover rounded-xl" />}
          <div className="article-body mt-5" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <Label right={<span className={`text-[12px] ${d.title.length > 65 ? 'text-[#d70015]' : 'text-ink-3'}`}>{d.title.length}/65</span>}>Title</Label>
            <input
              className="mac-field"
              value={d.title}
              placeholder="e.g. How to choose a PG near Q-City"
              onChange={(e) => set({ title: e.target.value, ...(slugTouched ? {} : { slug: slugFromTitle(e.target.value) }) })}
            />
          </div>
          <div>
            <Label hint="shown under the title in Google" right={<span className={`text-[12px] ${d.description.length > 160 ? 'text-[#d70015]' : 'text-ink-3'}`}>{d.description.length}/160</span>}>Short description</Label>
            <textarea className="mac-field !h-auto py-2" rows={3} value={d.description} onChange={(e) => set({ description: e.target.value })} />
          </div>
          <div>
            <Label hint={editing ? 'cannot be changed' : 'made from the title'}>Web address</Label>
            <div className="mac-field flex items-center gap-1 text-ink-3 overflow-hidden">
              <span className="shrink-0">/articles/</span>
              {editing ? (
                <span className="text-ink dark:text-white truncate">{d.slug}</span>
              ) : (
                <input className="flex-1 min-w-0 bg-transparent outline-none text-ink dark:text-white" value={d.slug} onChange={(e) => { setSlugTouched(true); set({ slug: slugFromTitle(e.target.value) }); }} aria-label="Web address" />
              )}
            </div>
            {slugClash && <p className="text-[12px] text-[#d70015] mt-1">Another article already uses this web address.</p>}
          </div>
          <div>
            <Label hint="paste from ChatGPT" right={<span className="text-[12px] text-ink-3">{words} words</span>}>Article</Label>
            <textarea className="mac-field !h-auto py-2.5 font-mono text-[13.5px] leading-relaxed" rows={18} value={d.body} onChange={(e) => set({ body: e.target.value })} placeholder={'## A heading\n\nA paragraph of text.\n\n- A bullet\n- Another bullet'} />
            <p className="text-[12px] text-ink-3 mt-1">Start a line with ## for a heading. **bold**, bullets with “-”, links like [text](/gowlidoddi). Use Preview to see how it looks.</p>
          </div>
          <div>
            <Label hint="optional">Cover photo</Label>
            {cover ? (
              <div className="mac-panel p-2.5 flex items-center gap-3">
                <a href={cover} target="_blank" rel="noopener" aria-label="View the cover photo full size"><img src={cover} alt="" className="w-24 h-16 rounded-lg object-cover bg-black/5" /></a>
                <div className="flex-1 flex gap-2">
                  <button type="button" className="mac-btn !h-9" onClick={() => fileInput.current?.click()}><Camera className="w-4 h-4" /> Change</button>
                  <button type="button" className="mac-btn !h-9" onClick={() => set({ image: undefined, newImage: undefined })}>Remove</button>
                </div>
              </div>
            ) : (
              <button type="button" className="mac-btn w-full !h-11" onClick={() => fileInput.current?.click()}><Camera className="w-4 h-4" /> Add a cover photo</button>
            )}
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={(e) => { pickImage(e.target.files?.[0]); e.target.value = ''; }} />
            <p className="text-[12px] text-ink-3 mt-1">Articles rank fine without one. A wide photo (landscape) looks best.</p>
          </div>

          <div className="mac-panel p-4">
            <p className="text-[13px] font-semibold mb-2">Google checklist</p>
            <ul className="space-y-1.5">
              {checks.map((c) => (
                <li key={c.text} className="flex items-start gap-2 text-[13px]">
                  <span className={`mt-0.5 w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0 ${c.ok ? 'bg-brand text-white' : 'bg-[#ff9f0a] text-white'}`}>
                    {c.ok ? <Check className="w-3 h-3" strokeWidth={3} /> : <span className="text-[10px] font-bold">!</span>}
                  </span>
                  <span className={c.ok ? 'text-ink-2 dark:text-[#aeaeb2]' : ''}>{c.text}</span>
                </li>
              ))}
            </ul>
            <p className="text-[12px] text-ink-3 mt-2.5">These are guides, not rules. Add real local details (rent, distances, food) so it is useful and not generic.</p>
          </div>
        </div>
      )}

      <button type="button" className="mac-btn-primary !h-11 w-full mt-5" disabled={busy || !!problem} onClick={publish}>
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} {problem || (editing ? 'Save changes' : 'Publish article')}
      </button>
    </>
  );
}
