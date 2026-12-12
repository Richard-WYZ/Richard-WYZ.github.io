export const languages = ['zh', 'en'] as const;
export type Language = (typeof languages)[number];

export const names = {
  zh: {
    site: 'RIX 的个人博客',
    description: 'RIX 的技术笔记、游戏杂谈和可以动手玩的网页实验。',
    home: '首页', blog: '博客', projects: '项目', lab: '实验室', links: '链接', about: '关于',
    categories: '分类', tags: '标签云', archives: '文章归档', search: '搜索', draft: '草稿',
  },
  en: {
    site: "RIX’s Blog",
    description: 'Technical notes, thoughts on games and interactive experiments by RIX.',
    home: 'Home', blog: 'Blog', projects: 'Projects', lab: 'Lab', links: 'Links', about: 'About',
    categories: 'Categories', tags: 'Tags', archives: 'Archives', search: 'Search', draft: 'Draft',
  },
};

export const sections = ['home', 'blog', 'projects', 'lab', 'links', 'about'] as const;
export type Section = (typeof sections)[number];
export const categories = {
  zh: ['技术分享', '游戏杂谈', '资源分享', '动漫杂谈'],
  en: ['Tech Sharing', 'Gaming', 'Resources', 'Anime'],
} as const;

export const profile = {
  github: 'https://github.com/Richard-WYZ',
  email: 'mailto:wyzrichard@outlook.com',
};

export function languagePaths() {
  return languages.map(lang => ({
    params: { lang: lang === 'zh' ? undefined : lang },
    props: { lang },
  }));
}

export function local(lang: Language, path = '') {
  return `${lang === 'zh' ? '/' : '/en/'}${path}`;
}

export function sectionUrl(lang: Language, section: Section) {
  return local(lang, section === 'home' ? '' : `${section}/`);
}

export function termSlug(term: string) {
  return term.trim().toLowerCase().replaceAll('*', '-star').replaceAll('+', '-plus')
    .replaceAll('#', '-sharp').replace(/[^\p{Letter}\p{Number}]+/gu, '-').replace(/^-|-$/g, '');
}

export function termUrl(lang: Language, group: 'categories' | 'tags', term: string) {
  return local(lang, `${group}/${encodeURIComponent(termSlug(term))}/`);
}

export function isPublished(data: Record<string, unknown>, now: Date) {
  return data.draft === false && data.date instanceof Date && data.date <= now;
}

export function dateLabel(date: Date, lang: Language) {
  return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Hong_Kong',
  }).format(date);
}
