#!/usr/bin/env node
/**
 * Integrity checks for the portfolio before committing / deploying.
 * Usage: node tools/check-site.mjs
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const warnings = [];
const add = (list, message) => list.push(message);

function read(relative) {
  return fs.readFileSync(path.join(ROOT, relative), "utf8");
}

function loadWindowScripts(files) {
  const context = { window: {} };
  vm.createContext(context);
  for (const file of files) vm.runInContext(read(file), context, { filename: file });
  return context.window;
}

const data = loadWindowScripts(["assets/js/works-data.js", "assets/js/content.js"]);
const works = data.WORKS || [];
const site = data.SITE || {};
const i18n = data.I18N || {};
const indexHtml = read("index.html");

if (works.length !== 35) warnings.push(`作品数为 ${works.length}（当前 README / OG 卡片按 35 件制作，如有增删请同步检查）。`);
if (!site.categories || !site.categories.length) add(errors, "SITE.categories 缺失");
if (!site.journey || !site.journey.length) add(errors, "SITE.journey 缺失");

const seenIds = new Set();
const seenSrc = new Set();
const categoryIds = new Set((site.categories || []).map((item) => item.id));
const tagIds = new Set(Object.keys(site.tags || {}));
const requiredWorkFields = ["id", "title", "desc", "category", "tags", "kind", "src", "duration", "format"];

for (const work of works) {
  for (const field of requiredWorkFields) {
    if (work[field] === undefined || work[field] === null || work[field] === "") add(errors, `${work.id || "(no id)"} 缺少字段 ${field}`);
  }
  if (seenIds.has(work.id)) add(errors, `作品 id 重复：${work.id}`);
  seenIds.add(work.id);
  if (seenSrc.has(work.src)) add(errors, `作品文件重复引用：${work.src}`);
  seenSrc.add(work.src);
  if (!fs.existsSync(path.join(ROOT, work.src))) add(errors, `作品文件不存在：${work.src}`);
  if (work.kind !== "audio" && work.kind !== "video") add(errors, `${work.id} 的 kind 无效：${work.kind}`);
  if (!categoryIds.has(work.category)) add(errors, `${work.id} 使用了未知分类：${work.category}`);
  for (const tag of work.tags || []) if (!tagIds.has(tag)) add(errors, `${work.id} 使用了未知 tag：${tag}`);
  if (work.aliases !== undefined && (!Array.isArray(work.aliases) || work.aliases.some((alias) => typeof alias !== "string"))) add(errors, `${work.id} 的 aliases 必须是字符串数组`);
  if (!Number.isFinite(Number(work.duration)) || Number(work.duration) <= 0) add(errors, `${work.id} 时长无效`);
  for (const language of ["zh", "en"]) {
    if (!work.title[language]) add(errors, `${work.id} 缺少 ${language} 标题`);
    if (!work.desc[language]) add(errors, `${work.id} 缺少 ${language} 描述`);
  }
  if (work.kind === "video") {
    if (!work.poster) add(errors, `${work.id} 缺少海报`);
    else if (!fs.existsSync(path.join(ROOT, work.poster))) add(errors, `海报不存在：${work.poster}`);
  }
  if (work.kind === "audio") {
    if (!Array.isArray(work.wave) || work.wave.length < 24) add(errors, `${work.id} 缺少音频波形数据`);
    else if (work.wave.some((value) => !Number.isFinite(Number(value)) || value < 0 || value > 100)) add(errors, `${work.id} 波形数据越界`);
  }
}

// Same-content duplicates (the portfolio should show each audio/video file once).
const mediaHashes = new Map();
for (const work of works) {
  const full = path.join(ROOT, work.src);
  if (!fs.existsSync(full)) continue;
  const digest = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex");
  if (mediaHashes.has(digest)) add(errors, `作品文件内容重复：${mediaHashes.get(digest)} 与 ${work.id}（${work.src}）`);
  else mediaHashes.set(digest, `${work.id}（${work.src}）`);
}

// Local references in HTML / CSS.
function checkLocalReference(reference, source, baseDir = ROOT) {
  if (!reference) return;
  const clean = reference.split("#")[0].split("?")[0];
  if (!clean || /^(https?:|mailto:|tel:|data:|javascript:)/i.test(clean)) return;
  const target = path.resolve(baseDir, clean.replace(/^\.\//, ""));
  if (!target.startsWith(ROOT)) add(errors, `${source} 引用了项目外的路径：${reference}`);
  else if (!fs.existsSync(target)) add(errors, `${source} 引用的文件不存在：${reference}`);
}

for (const match of indexHtml.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const value = match[1];
  if (value === "#" || value.startsWith("#")) continue;
  checkLocalReference(value, "index.html");
}
for (const file of ["assets/css/styles.css"]) {
  const css = read(file);
  const cssDir = path.dirname(path.join(ROOT, file));
  for (const match of css.matchAll(/url\(["']?(\.\.?\/[^"')]+\.woff2)["']?\)/g)) {
    checkLocalReference(match[1], file, cssDir);
  }
}

// Duplicate HTML ids.
const ids = [...indexHtml.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
for (const id of new Set(duplicates)) add(errors, `HTML id 重复：${id}`);

// i18n completeness.
const zhKeys = new Set(Object.keys(i18n.zh || {}));
const enKeys = new Set(Object.keys(i18n.en || {}));
for (const key of zhKeys) if (!enKeys.has(key)) add(errors, `英文缺少文案：${key}`);
for (const key of enKeys) if (!zhKeys.has(key)) add(errors, `中文缺少文案：${key}`);
for (const match of indexHtml.matchAll(/data-i18n(?:-aria|-title|-placeholder|-alt)?="([^"]+)"/g)) {
  if (!/^[a-z][A-Za-z0-9]*(\.[A-Za-z0-9_-]+)+$/.test(match[1])) continue;
  if (!(match[1] in (i18n.zh || {})) || !(match[1] in (i18n.en || {}))) add(errors, `页面使用但字典中不存在的文案：${match[1]}`);
}

// Optional but useful checks.
const audio = works.filter((work) => work.kind === "audio");
const video = works.filter((work) => work.kind === "video");
const wav = audio.filter((work) => work.format === "WAV");
if (!site.links || !site.links.netease) warnings.push("SITE.links.netease 为空，网易云链接可能无法使用。");
if (!site.links || !site.links.email) warnings.push("未填写联系邮箱；页面会自动隐藏邮箱按钮（在 SITE.links.email 中填写即可启用）。");
for (const work of works) {
  const stat = fs.statSync(path.join(ROOT, work.src));
  if (stat.size > 95 * 1024 * 1024) warnings.push(`${work.src} 约 ${(stat.size / 1024 / 1024).toFixed(1)} MiB，接近 GitHub 单文件限制。`);
}

const categoryCounts = {};
for (const work of works) categoryCounts[work.category] = (categoryCounts[work.category] || 0) + 1;

console.log("MlinzWine Portfolio · integrity check");
console.log(`works: ${works.length} (${audio.length} audio / ${video.length} video)`);
console.log(`audio formats: WAV ${wav.length} · MP3 ${audio.filter((work) => work.format === "MP3").length} · other ${audio.filter((work) => !["WAV", "MP3"].includes(work.format)).length}`);
console.log(`categories: ${JSON.stringify(categoryCounts)}`);
console.log(`journey sections: ${(site.journey || []).length} · albums: ${(site.albums || []).length} · palettes: ${(site.palettes || []).length}`);
console.log(`i18n keys: zh ${zhKeys.size} / en ${enKeys.size}`);
if (warnings.length) {
  console.log("\nWarnings");
  for (const warning of warnings) console.log(`  - ${warning}`);
}
if (errors.length) {
  console.error("\nErrors");
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log("\nAll checks passed.");
