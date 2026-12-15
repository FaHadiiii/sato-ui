import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const directory = resolve("dist");
const declarations = new Set(
  (await readdir(directory, { recursive: true }))
    .filter((file) => file.endsWith(".d.ts"))
    .map((file) => resolve(directory, file)),
);
const specifiers = /(\bfrom\s+|\bimport\s*(?:\(\s*)?)(["'])(\.\.?\/[^"'\r\n]+)\2/g;

await Promise.all([...declarations].map(async (file) => {
  const source = await readFile(file, "utf8");
  const output = source.replace(specifiers, (match, prefix, quote, specifier) => {
    if (/\.(?:js|mjs|cjs)$/.test(specifier)) return match;
    const target = resolve(dirname(file), specifier);
    if (declarations.has(target + ".d.ts")) return `${prefix}${quote}${specifier}.js${quote}`;
    if (declarations.has(resolve(target, "index.d.ts"))) return `${prefix}${quote}${specifier}/index.js${quote}`;
    throw new Error(`Cannot resolve declaration import "${specifier}" in ${file}`);
  });
  if (output !== source) await writeFile(file, output);
}));
