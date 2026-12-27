#!/usr/bin/env node
// Adiciona uma versão do app ao histórico do site (JOR-348): changelog/ (pt) e en/changelog/ (en).
// Roda junto com o release local do app (bosun-app: npm run release -- <versão>).
//
//   node scripts/changelog.mjs <versão> --pt <texto | @arquivo> --en <texto | @arquivo> [--date AAAA-MM-DD]
//
// O texto entra como HTML (links permitidos). Linhas iniciadas por "- " viram lista; as demais, parágrafos.
// Sem --date, usa a data de hoje.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const die = (msg) => {
  console.error(`✗ ${msg}`);
  process.exit(1);
};

const args = process.argv.slice(2);
const opts = {};
let version;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "-h" || a === "--help") {
    console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 8).map((l) => l.replace(/^\/\/ ?/, "")).join("\n"));
    process.exit(0);
  }
  if (a.startsWith("--")) {
    if (args[i + 1] === undefined) die(`${a} sem valor`);
    opts[a.slice(2)] = args[++i];
  } else if (!version) version = a.replace(/^v/, "");
  else die(`argumento inesperado: ${a}`);
}
if (!version || !/^\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$/.test(version)) die("informe a versão (ex.: 0.5.9)");
for (const k of Object.keys(opts)) if (!["pt", "en", "date"].includes(k)) die(`opção desconhecida: --${k}`);

// "- item" abre um item de lista; linha em branco encerra o bloco; outra linha continua o bloco atual
const toHtml = (source) => {
  const blocks = [];
  let open = false;
  for (const line of source.split("\n").map((l) => l.trim())) {
    if (!line) { open = false; continue; }
    const last = blocks.at(-1);
    if (line.startsWith("- ")) {
      if (last?.items) last.items.push(line.slice(2).trim());
      else blocks.push({ items: [line.slice(2).trim()] });
    } else if (open && last.items) last.items.push(`${last.items.pop()} ${line}`);
    else if (open) last.p += ` ${line}`;
    else blocks.push({ p: line });
    open = true;
  }
  return blocks.map((b) => (b.items ? `<ul>${b.items.map((i) => `<li>${i}</li>`).join("")}</ul>` : `<p>${b.p}</p>`)).join("");
};

const text = (lang) => {
  const v = opts[lang];
  if (!v) die(`--${lang} é obrigatório`);
  const t = (v.startsWith("@") ? fs.readFileSync(v.slice(1), "utf8") : v).trim();
  if (!t) die(`--${lang} vazio`);
  return toHtml(t);
};
const pt = text("pt");
const en = text("en");

const today = new Date();
const iso = opts.date ?? `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
if (!m) die(`data inválida: ${iso} (use AAAA-MM-DD)`);
const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
if (month < 1 || month > 12 || day < 1 || day > 31) die(`data inválida: ${iso}`);
const PT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const datePt = `${day} ${PT[month - 1]} ${year}`;
const dateEn = `${EN[month - 1]} ${day}, ${year}`;

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SECTION = /<section><span>\d+<\/span>/g;

function addEntry(file, date, body) {
  const p = path.join(root, file);
  let html = fs.readFileSync(p, "utf8");
  if (new RegExp(`<h2>${escapeRe(version)} · `).test(html)) die(`${file} já tem a versão ${version}`);
  const at = html.search(SECTION);
  if (at < 0) die(`${file}: nenhuma <section> de versão encontrada`);
  const entry = `<section><span>01</span><div id="v${version.replace(/[^0-9A-Za-z]+/g, "-")}"><h2>${version} · ${date}</h2>${body}</div></section>\n`;
  html = html.slice(0, at) + entry + html.slice(at);
  let n = 0;
  html = html.replace(SECTION, () => `<section><span>${String(++n).padStart(2, "0")}</span>`);
  fs.writeFileSync(p, html);
  console.log(`✓ ${file}: ${version} · ${date} (${n} versões)`);
}

addEntry("changelog/index.html", datePt, pt);
addEntry("en/changelog/index.html", dateEn, en);

console.log("\nConfira com `python3 -m http.server 8080` e faça commit e push na main: o deploy publica o site.");
