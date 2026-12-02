const buildDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());

export const SITE = {
  name: '三晋语研',
  fullTitle: '三晋语研 · 山西初中语文教研档案',
  tagline: '山西中考实证 · 统编教材深研 · 逐课教学设计',
  description:
    '统编初中语文六册研究、山西历年中考真题、题型讲评与备课资料。',
  origin: 'https://qbjsdsb.github.io',
  base: '/shanxi-yuwen',
  githubRepo: 'https://github.com/qbjsdsb/shanxi-yuwen',
  driveRootUrl: 'https://drive.google.com/drive/folders/1u6TfBYlwx1Q4T81d8mx5_Q0jzJ6SKzep',
  author: '三晋语研',
  updatedAt: buildDate,
};

export const NAV_ITEMS = [
  { label: '备课', href: SITE.base + '/textbooks/' },
  { label: '真题', href: SITE.base + '/exams/' },
  { label: '考情', href: SITE.base + '/research/' },
  { label: '汇报与原件', href: SITE.base + '/briefings/' },
];

export const BRIEFING_LINKS = [
  { label: '教研汇报与一页摘要', href: SITE.base + '/briefings/' },
  { label: '原卷与文件下载', href: SITE.base + '/downloads/' },
];
