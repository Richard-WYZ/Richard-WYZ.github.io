import { globSync } from 'node:fs';

export const bundlePattern = '*/index.{zh,en}.{md,mdx}';

export function postPattern(preview: boolean) {
  return `${preview ? '{post,drafts}' : 'post'}/${bundlePattern}`;
}

export function hasPostFiles(preview: boolean) {
  return globSync(`content/${postPattern(preview)}`).length > 0;
}
