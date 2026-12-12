import {
  lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, normalize, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createMarkdownProcessor, extractFrontmatter, parseFrontmatter } from '@astrojs/markdown-remark';
import { createProcessor } from '@mdx-js/mdx';
import { isScalar, parseDocument } from 'yaml';
import { postMetadata } from '../src/lib/post-schema.ts';
import { categories, languages } from '../src/lib/site.ts';

const content = resolve(import.meta.dirname, '../content');
const drafts = join(content, 'drafts');
const posts = join(content, 'post');

function filesIn(directory) {
  const files = new Set();
  for (const entry of readdirSync(directory, { recursive: true, withFileTypes: true })) {
    const name = relative(directory, join(entry.parentPath, entry.name));
    if (entry.isSymbolicLink()) throw new Error(`请先移除文章目录中的符号链接 ${name}`);
    if (entry.isFile()) files.add(name);
  }
  return files;
}

async function checkImages(markdown, path, body, cover, files) {
  const { code, metadata } = await markdown.render(body, { fileURL: pathToFileURL(path) });
  const images = new Set(metadata.localImagePaths);
  if (cover) images.add(cover);
  for (const [, src] of code.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/gi)) {
    if (!src.startsWith('{') && !src.startsWith('//') && !URL.canParse(src)) images.add(decodeURI(src));
  }
  if (path.endsWith('.mdx')) {
    for (const block of createProcessor().parse(body).children) {
      if (block.type !== 'mdxjsEsm') continue;
      for (const statement of block.data.estree.body) {
        const src = statement.source?.value;
        if (src?.startsWith('.') && /\.(?:png|jpe?g|webp|gif|svg|avif)(?:[?#]|$)/i.test(src)) images.add(src);
      }
    }
  }
  for (const image of images) {
    const name = normalize(image.split(/[?#]/, 1)[0]);
    const file = image.startsWith('/')
      ? join(content, '../static', name)
      : files.has(name) && join(dirname(path), name);
    const info = file ? lstatSync(file, { throwIfNoEntry: false }) : undefined;
    if (!info?.isFile() || !info.size) {
      throw new Error(`${basename(path)} 引用的图片缺失或为空，请检查 ${image}`);
    }
  }
}

async function readTranslation(directory, files, lang, markdown, releaseDate) {
  const matches = ['md', 'mdx'].map(ext => `index.${lang}.${ext}`).filter(name => files.has(name));
  if (matches.length !== 1) throw new Error(`需要且仅能有一份 index.${lang}.md 或 index.${lang}.mdx`);
  const [filename] = matches;
  const path = join(directory, filename);
  const source = readFileSync(path, 'utf8');
  const raw = extractFrontmatter(source);
  if (!raw || !source.trimStart().startsWith('---')) throw new Error(`${filename} 缺少 YAML 头部`);
  const document = parseDocument(raw, { customTags: ['timestamp'] });
  if (document.errors.length) throw new Error(`${filename} ${document.errors[0].message}`);
  const parsed = postMetadata.safeParse(document.toJS());
  if (!parsed.success) {
    const fields = parsed.error.issues.map(issue => issue.path.join('.')).join('、');
    throw new Error(`请检查 ${filename} 的元数据字段 ${fields}`);
  }
  const data = parsed.data;
  const offset = source.indexOf(raw);
  const body = source.slice(offset + raw.length + 3);
  if (!body.trim()) throw new Error(`${filename} 缺少正文`);
  if (document.get('draft') !== true) throw new Error(`${filename} 需要显式设置 draft: true`);

  await checkImages(markdown, path, body, data.image, files);

  const edits = Object.entries({ draft: 'false', date: releaseDate }).map(([key, value]) => {
    const node = document.get(key, true);
    if (!isScalar(node) || !node.range) throw new Error(`${filename} 需要明确的 ${key} 字段`);
    const [start, end] = node.range;
    return { start: offset + start, end: offset + end, value };
  });
  let updated = source;
  for (const { start, end, value } of edits.sort((first, second) => second.start - first.start)) {
    updated = updated.slice(0, start) + value + updated.slice(end);
  }
  const release = postMetadata.parse(parseFrontmatter(updated).frontmatter);
  if (release.draft || +release.date !== Date.parse(releaseDate)) throw new Error(`${filename} 发布信息校验失败`);
  return { data, path, source, updated };
}

function moveBundle(directory, destination, versions) {
  mkdirSync(posts, { recursive: true });
  const backup = mkdtempSync(join(tmpdir(), 'rix-publish-'));
  const changed = [];
  let keepBackup = false;
  try {
    for (const version of versions) {
      writeFileSync(join(backup, basename(version.path)), version.source, { flush: true });
    }
    for (const version of versions) {
      if (readFileSync(version.path, 'utf8') !== version.source) throw new Error('草稿已变化，请检查后重试');
      changed.push(version);
      writeFileSync(version.path, version.updated, { flush: true });
    }
    renameSync(directory, destination);
  } catch (error) {
    for (const { path, source } of changed) {
      try {
        if (readFileSync(path, 'utf8') !== source) writeFileSync(path, source, { flush: true });
      } catch {
        keepBackup = true;
      }
    }
    if (keepBackup) console.error(`自动恢复未完成，原稿备份位于 ${backup}`);
    throw error;
  } finally {
    if (!keepBackup) rmSync(backup, { recursive: true });
  }
}

async function publish(slug) {
  if (process.argv.length !== 3 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error('用法为 npm run publish-post -- <slug>，仅使用小写字母、数字和短横线');
  }
  const directory = join(drafts, slug);
  const destination = join(posts, slug);
  if ([content, drafts, posts].some(path => lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink())) {
    throw new Error('请检查内容目录，发布路径不可使用符号链接');
  }
  if (lstatSync(destination, { throwIfNoEntry: false })) throw new Error(`content/post/${slug}/ 已存在`);
  if (!lstatSync(directory, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`找不到草稿目录 content/drafts/${slug}/`);
  }
  const files = filesIn(directory);
  const now = new Date();
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(now);
  const releaseDate = Date.parse(today) > now.getTime() ? `${today}T00:00:00+08:00` : today;
  const markdown = await createMarkdownProcessor({ syntaxHighlight: false });
  const versions = await Promise.all(languages.map(lang => readTranslation(directory, files, lang, markdown, releaseDate)));
  const [zh, en] = versions.map(version => version.data);
  const category = categories.zh.indexOf(zh.categories[0]);
  if (category < 0 || categories.en[category] !== en.categories[0]) {
    throw new Error('请检查中英文主分类的对应关系');
  }
  if (+zh.date !== +en.date || zh.image !== en.image || zh.math !== en.math) {
    throw new Error('请对齐两种语言的 date、image 和 math 字段');
  }

  moveBundle(directory, destination, versions);
  console.log(`已移至 content/post/${slug}/，发布日期为 ${today}。请检查全部 ${files.size} 个文件后再提交和推送。`);
}

try {
  await publish(process.argv[2]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
