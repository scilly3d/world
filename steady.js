// Makes a build come out the same wherever its source is the same, so that an update is mostly pieces a device already has (src/store/page.js).
// A minifier names things by all that is in the bundle, and the bundler numbers those that clash (wall$1, wall$2), so that one new house gave half of the code other names. Here each file is
// minified by itself, and what stands at its top level gets the file's own tag (wall$f3a), which clashes with nothing. The bundle then only has its white space taken out.
import { createHash } from 'node:crypto';
import { relative } from 'node:path';
import { transformWithEsbuild } from 'vite';

const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
export const tagOf = (path) => { const h = createHash('sha256').update(path.replace(/\\/g, '/').replace(/^.*node_modules\//, '')).digest(); return [0, 1, 2].map((i) => LETTERS[h[i] % 62]).join(''); };

// The names that a pattern declares.
function* declared(p) {
  if (!p) return;
  if (p.type === 'Identifier') yield p.name; else if (p.type === 'ObjectPattern') for (const q of p.properties) yield* declared(q.value ?? q.argument);
  else if (p.type === 'ArrayPattern') for (const e of p.elements) yield* declared(e); else if (p.type === 'AssignmentPattern') yield* declared(p.left); else if (p.type === 'RestElement') yield* declared(p.argument);
}
const ofDeclaration = (d) => (d?.type === 'VariableDeclaration' ? d.declarations.flatMap((v) => [...declared(v.id)]) : d?.id ? [d.id.name] : []);

// Every use of a name becomes the tagged one, in inner scopes too: as all of them change alike, what hides what stays as it was. Names of properties, and what is imported and exported, are left.
export function tagged(code, tree, tag) {
  const spaces = (s) => (s.type === 'ImportDeclaration' ? s.specifiers.filter((i) => i.type === 'ImportNamespaceSpecifier').map((i) => i.local) : []); // import * as walls
  const top = new Set(tree.body.flatMap((s) => [...ofDeclaration(/^Export/.test(s.type) ? s.declaration : s), ...spaces(s).map((l) => l.name)])), edits = [], out = [];
  const as = (n) => `${n}$${tag}`, put = (from, to, text) => edits.push([from, to, text]);
  const walk = (n) => {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'Identifier') { if (top.has(n.name)) put(n.start, n.end, as(n.name)); return; }
    if (n.type === 'ExportNamedDeclaration') {
      if (n.declaration) { put(n.start, n.declaration.start, ''); out.push(...ofDeclaration(n.declaration).map((d) => [d, d])); walk(n.declaration); return; }
      if (!n.source) for (const s of n.specifiers) if (top.has(s.local.name)) put(s.start, s.end, `${as(s.local.name)} as ${code.slice(s.exported.start, s.exported.end)}`);
      return;
    }
    if (n.type === 'ImportDeclaration') { for (const l of spaces(n)) put(l.start, l.end, as(l.name)); return; }
    if (n.type === 'ExportDefaultDeclaration' && !/^(Function|Class)Declaration$/.test(n.declaration.type)) { // the bundler would name it after whoever asks for it
      put(n.start, n.start + /^export\s+default/.exec(code.slice(n.start, n.start + 99))[0].length, `const ${as('_given')}=`); walk(n.declaration); out.push(['_given', 'default']); return;
    }
    if (/^(ExportAllDeclaration|MetaProperty|BreakStatement|ContinueStatement)$/.test(n.type)) return;
    if (n.type === 'LabeledStatement') { walk(n.body); return; }
    if (n.type === 'Property' && n.shorthand) { // { wall } is { wall: wall$f3a }, and so is one with a default: { wall = 1 }
      const { name } = n.key; if (top.has(name)) put(n.start, n.key.end, `${name}:${as(name)}`);
      if (n.value.type === 'AssignmentPattern') walk(n.value.right); return;
    }
    for (const k in n) {
      if ((k === 'property' && n.type === 'MemberExpression' && !n.computed) || (k === 'key' && !n.computed)) continue;
      const v = n[k]; if (Array.isArray(v)) for (const x of v) walk(x); else if (v && typeof v === 'object') walk(v);
    }
  };
  // const a = 1, b = 2 is written as two: the bundler parts some of them, and not the same ones in a page and in its worker.
  for (const s of tree.body) for (const [i, d] of ((/^Export/.test(s.type) ? s.declaration : s)?.declarations ?? []).entries()) {
    const before = i && (s.declaration ?? s).declarations[i - 1].end, gap = code.slice(before, d.start); if (i && /^[)\s]*,\s*$/.test(gap)) put(before + gap.indexOf(','), d.start, `;${(s.declaration ?? s).kind} `);
  }
  for (const s of tree.body) walk(s);
  edits.sort((a, b) => a[0] - b[0]); let at = 0, text = ''; for (const [from, to, t] of edits) { if (from < at) throw new Error(`two changes at ${from}`); text += code.slice(at, from) + t; at = to; }
  return `${text}${code.slice(at)}${out.length ? `\nexport{${out.map(([n, called]) => `${as(n)} as ${called}`).join(',')}};` : ''}`;
}

// A file with an import() in it is only tagged, as vite puts marks of its own in those.
export const steady = (root) => ({
  name: 'steady', apply: 'build', enforce: 'post',
  async transform(code, id) {
    const file = id.split('?')[0]; if (id.startsWith('\0') || !/\.m?js$/.test(file)) return null;
    const small = /__VITE_PRELOAD__|\bimport\(/.test(code) ? code : (await transformWithEsbuild(code, file, { minify: true, target: 'es2022', sourcemap: false, treeShaking: false })).code;
    return { code: tagged(small, this.parse(small), tagOf(relative(root, file))), map: { mappings: '' } };
  },
});
export const WHITE = { minifyWhitespace: true, minifyIdentifiers: false, minifySyntax: false }; // for vite's own minifier
