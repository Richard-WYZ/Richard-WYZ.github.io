import { local, names, profile, type Language } from '../lib/site';

export interface Work {
  section: 'projects' | 'lab';
  title: string;
  description: string;
  tags: string[];
  href: string;
  icon?: string;
}

export function showcase(lang: Language): Work[] {
  const zh = lang === 'zh';
  return [
    {
      section: 'lab',
      title: zh ? '像素森林里的 A* 寻路' : 'A* pathfinding in a pixel forest',
      description: zh
        ? '在地图上种几棵树，看看小狐狸怎么回家。'
        : 'Plant a few trees and watch a little fox find a new route home.',
      tags: [zh ? '算法' : 'Algorithms', 'A*', 'TypeScript'],
      href: local(lang, 'lab/'),
    },
    {
      section: 'projects',
      title: names[lang].site,
      description: zh
        ? '用 Astro 和 Markdown 搭建的双语网站，收录文章、项目和网页实验。'
        : 'A bilingual space for articles, projects and browser experiments, built with Astro and Markdown.',
      tags: ['Astro', 'Markdown', 'GitHub Pages'],
      href: `${profile.github}/Richard-WYZ.github.io`,
      icon: '/favicon.svg',
    },
  ];
}

export function allTags(lang: Language, articles: string[][]) {
  return [...new Set([...articles.flat(), ...showcase(lang).flatMap(work => work.tags)])];
}
