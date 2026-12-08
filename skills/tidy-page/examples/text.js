/* Text helpers for house-style pages whose script renders text from data.
   Paste this whole file, unchanged, into the page's script, before any code
   that calls it.

   esc(s)            escapes HTML.
   inline(s)         escapes s and renders each `code` span as <code>.
   blocks(s, fmt)    renders each line of s as a paragraph. A run of lines that
                     start with "- " becomes a bullet list, and a run that start
                     with "1. ", "2. " and so on becomes a numbered list. Each
                     line goes through fmt, which defaults to inline. */

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');

function blocks(text, fmt = inline) {
  let out = '', list = [], tag = '';
  const flush = () => {
    if (list.length) out += `<${tag}>` + list.map(x => `<li>${fmt(x)}</li>`).join('') + `</${tag}>`;
    list = []; tag = '';
  };
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim();
    const bullet = line.match(/^- (.*)$/), num = line.match(/^\d+\. (.*)$/);
    const want = bullet ? 'ul' : num ? 'ol' : '';
    if (want) { if (tag !== want) flush(); tag = want; list.push((bullet || num)[1]); }
    else if (line) { flush(); out += `<p>${fmt(line)}</p>`; }
  }
  flush();
  return out;
}
