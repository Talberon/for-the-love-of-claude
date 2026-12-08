#!/usr/bin/env node
/* Builds a self-contained house-style page from a source page.

   Usage: node ~/.claude/skills/tidy-page/scripts/build.mjs <name>.src.html [out.html]

   Each marker of the form  PASTE: <path>  inside a block comment, such as
   the one after this paragraph, is replaced by the whole file at <path>. A
   leading ~ means the home folder. Text after a comma in the marker is ignored.

     PASTE: ~/.claude/skills/tidy-page/examples/house-style.css

   The output goes to <name>.html next to the source, or to out.html. The
   script then checks that no marker is left and that every inline <script>
   parses. It exits non-zero and writes nothing if a file is missing or a
   script doesn't parse. */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';

const [src, outArg] = process.argv.slice(2);
if (!src) { console.error('Usage: build.mjs <name>.src.html [out.html]'); process.exit(2); }
const out = outArg || (src.endsWith('.src.html') ? src.replace(/\.src\.html$/, '.html') : null);
if (!out) { console.error('Give an output path, or name the source <name>.src.html.'); process.exit(2); }

const MARKER = /\/\* PASTE: (\S+?)(?:,[^*]*)? \*\//g;
const problems = [];
const pasted = [];

function expand(text, depth) {
  return text.replace(MARKER, (marker, p) => {
    const file = p.replace(/^~(?=\/)/, os.homedir());
    if (depth > 3) { problems.push(`Markers nest too deeply at ${p}`); return marker; }
    if (!fs.existsSync(file)) { problems.push(`Missing file: ${p}`); return marker; }
    pasted.push(p);
    return expand(fs.readFileSync(file, 'utf8'), depth + 1).trimEnd();
  });
}

const html = expand(fs.readFileSync(src, 'utf8'), 0);

const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)];
scripts.forEach((m, i) => {
  try { new vm.Script(m[1], { filename: `inline script ${i + 1}` }); }
  catch (e) {
    const line = (e.stack.match(/inline script \d+:(\d+)/) || [])[1];
    const before = html.slice(0, m.index).split('\n').length;
    problems.push(`Script ${i + 1} doesn't parse${line ? ` at line ${before + Number(line) - 1} of the output` : ''}: ${e.message}`);
  }
});

if (problems.length) {
  console.error(problems.map(p => '- ' + p).join('\n'));
  process.exit(1);
}
fs.writeFileSync(out, html);
const kb = (Buffer.byteLength(html) / 1024).toFixed(0);
console.log(`Wrote ${out} (${kb} KB). Pasted ${pasted.length} files; ${scripts.length} inline script(s) parse.`);
