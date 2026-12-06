/**
 * Turns an article's markdown (what ChatGPT produces) into safe HTML.
 * Shared by the build (public pages) and the admin preview, so both look the same.
 *
 * - Raw HTML in the text is shown as plain text, never run.
 * - "#" becomes a second-level heading (the page title is the only H1).
 * - Pictures inside the text are not supported (only the optional cover image).
 */
import { Marked } from 'marked';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const md = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    html: ({ text }) => esc(text),
    image: () => '',
    heading({ tokens, depth }) {
      const level = Math.min(4, Math.max(2, depth));
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      const url = String(href ?? '');
      if (!/^(https?:\/\/|\/|#|mailto:|tel:)/i.test(url)) return text; // drops javascript: and other odd links
      const external = /^https?:\/\//i.test(url);
      return `<a href="${esc(url)}"${external ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
    },
  },
});

export function renderMarkdown(source: string): string {
  return md.parse(source.replace(/\r\n/g, '\n'), { async: false }) as string;
}

export const plainText = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
export const countWords = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);
