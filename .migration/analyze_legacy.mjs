
import fs from 'node:fs';
import * as acorn from 'acorn';
const src = fs.readFileSync('legacy-main.js','utf8');
const ast = acorn.parse(src, { ecmaVersion: 2022, sourceType: 'script', locations: true, ranges: true });
function patNames(p, out=[]) {
  if (!p) return out;
  if (p.type === 'Identifier') out.push(p.name);
  else if (p.type === 'ObjectPattern') for (const pr of p.properties) patNames(pr.type === 'RestElement' ? pr.argument : pr.value, out);
  else if (p.type === 'ArrayPattern') for (const el of p.elements) patNames(el, out);
  else if (p.type === 'AssignmentPattern') patNames(p.left, out);
  else if (p.type === 'RestElement') patNames(p.argument, out);
  return out;
}
const out = [];
for (const n of ast.body) {
  let names = [];
  if (n.type === 'VariableDeclaration') for (const d of n.declarations) patNames(d.id, names);
  else if (n.type === 'FunctionDeclaration') names = n.id ? [n.id.name] : [];
  else if (n.type === 'ClassDeclaration') names = n.id ? [n.id.name] : [];
  out.push({ type: n.type, start: n.loc.start.line, end: n.loc.end.line, names, head: src.split('\n')[n.loc.start.line-1].trim().slice(0,90) });
}
console.log(out.map(o => o.start + '-' + o.end + ' ' + o.type + ' ' + (o.names.join(',') || '') + ' | ' + o.head).join('\n'));
