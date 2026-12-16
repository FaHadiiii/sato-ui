#!/usr/bin/env node
import { readFile } from "node:fs/promises";

const usage = `Usage: sato <command>

  sato docs <component-or-recipe>   Print Markdown for the installed version
  sato search <query>              Find components and recipes by task
  sato check colors <file...>       Check literal Sato color utilities
  sato --version                    Print the installed version
  sato --help                       Show this help`;

const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

async function readPackageFile(path) {
  const file = new URL(`../${path}`, import.meta.url);
  return JSON.parse(await readFile(file, "utf8"));
}

function printDocs(catalog, query) {
  const name = normalize(query);
  const component = catalog.components.find((item) => normalize(item.name) === name)
    ?? catalog.components.find((item) => item.exports.some((symbol) => normalize(symbol) === name));
  if (component) {
    console.log(component.markdown);
    return 0;
  }

  const recipe = catalog.recipes.find((item) => normalize(item.id) === name || normalize(item.title) === name);
  if (recipe) {
    console.log(`# ${recipe.title}\n\n\x60\x60\x60tsx\n${recipe.code.trimEnd()}\n\x60\x60\x60`);
    return 0;
  }

  console.error(`No catalog entry for "${query}". Try sato search "${query}".`);
  return 1;
}

function search(catalog, query) {
  const phrase = normalize(query);
  const words = [...new Set(phrase.split(" ").filter(Boolean))];
  const entries = [
    ...catalog.components.map(({ name, description, exports }) => ({
      label: name,
      target: name,
      detail: description,
      keywords: exports.join(" "),
    })),
    ...catalog.recipes.map(({ title, id, tasks }) => ({
      label: title,
      target: id,
      detail: tasks.join("; "),
      keywords: id,
    })),
  ];

  const matches = entries.map((entry) => {
    const title = normalize(entry.label);
    const searchable = normalize(`${entry.label} ${entry.detail} ${entry.keywords}`);
    const terms = searchable.split(" ");
    const matchedWords = words.filter((word) => terms.some((term) => term.startsWith(word))).length;
    const score = matchedWords + (title === phrase ? 2 : 0);
    return { ...entry, score };
  }).filter(({ score }) => score > 0).sort((left, right) => right.score - left.score);

  if (!matches.length) {
    console.error(`No catalog results for "${query}".`);
    return 1;
  }

  for (const { label, target, detail } of matches) {
    console.log(`${label} — ${detail}\n  sato docs ${target}`);
  }
  return 0;
}

async function checkColors(catalog, files) {
  const knownUtilities = new Set(
    catalog.colorUtilities.flatMap(({ background, text, border }) => [background, text, border]),
  );
  let status = 0;

  for (const file of files) {
    let source;
    try {
      source = await readFile(file, "utf8");
    } catch (error) {
      console.error(`${file}: ${error.message}`);
      status = 2;
      continue;
    }

    const classes = new Set(
      [...source.matchAll(/(?<![\w-])(?:bg|text|border)-sato-[\w-]+(?=$|[\s"'\x60/!])/g)]
        .map(([utility]) => utility),
    );
    const undefinedUtilities = [...classes].filter((utility) => !knownUtilities.has(utility)).sort();

    console.log(`${file}: ${classes.size - undefinedUtilities.length} valid and ${undefinedUtilities.length} undefined Sato color utilities`);
    if (undefinedUtilities.length) {
      console.error(`  Undefined: ${undefinedUtilities.join(", ")}`);
      status = Math.max(status, 1);
    }
  }

  return status;
}

async function run(args) {
  const [command, ...rest] = args;
  if (!command || command === "--help" || command === "-h") {
    console.log(usage);
    return 0;
  }
  if (command === "--version" || command === "-v") {
    console.log((await readPackageFile("package.json")).version);
    return 0;
  }

  const query = rest.join(" ").trim();
  const hasQuery = (command === "docs" || command === "search") && normalize(query);
  const isColorCheck = command === "check" && rest[0] === "colors" && rest.length > 1;
  if (!hasQuery && !isColorCheck) {
    console.error(usage);
    return 2;
  }

  const catalog = await readPackageFile("dist/component-catalog.json");
  if (command === "docs") return printDocs(catalog, query);
  if (command === "search") return search(catalog, query);
  return checkColors(catalog, rest.slice(1));
}

try {
  process.exitCode = await run(process.argv.slice(2));
} catch (error) {
  console.error(`sato: ${error.message}`);
  process.exitCode = 2;
}
