import g7a from './7a';
import g7b from './7b';
import g8a from './8a';
import g8b from './8b';
import g9a from './9a';
import g9b from './9b';
import type { VolumeStudy } from './types';

export const dossiers: Record<string, VolumeStudy> = {
  '7a': g7a, '7b': g7b, '8a': g8a, '8b': g8b, '9a': g9a, '9b': g9b,
};

const integrated = {
  title: '翟志峰、池夏冰《统编初中语文教材阅读综合实践的理解与实施》',
  url: 'https://www.pep.com.cn/bks/zxxjcjx/jcb/202506/W020250624371242522072.pdf',
};

export const references: Record<string, { title: string; url: string }> = {
  curriculum: {
    title: '教育部《义务教育语文课程标准（2022年版）》',
    url: 'https://www.moe.gov.cn/srcsite/A26/s8001/202204/W020220420582344386456.pdf',
  },
  catalog: {
    title: '育星资源网 · 五册修订版教材目录（七上至九上）',
    url: 'https://www.ht88.com/article/article_160_1.html',
  },
  pep7a: {
    title: '王本华《统编初中语文教材修订的变与不变——以七年级为例》',
    url: 'https://www.pep.com.cn/xw/zt/hd/12/zbtjc/202410/t20241015_1995856.html',
  },
  pep7b: {
    title: '王立军《关注修订重点 理解修订理念》',
    url: 'https://www.pep.com.cn/xw/zt/hd/12/zbtjc/202505/t20250507_1999894.html',
  },
  integrated,
  oldApproach: integrated,
  structure: {
    title: '魏吉《结构化思维：统编初中语文新教材“阅读综合实践”板块教学的关键》',
    url: 'https://m.fx361.com/news/2025/0814/29368947.html',
  },
  writing: {
    title: '荣维东、朱于国《统编初中语文教材写作板块的修订理路与教学进路》',
    url: 'https://xbgjxt.swu.edu.cn/data/article/preview-pdf?doi=10.13718%2Fj.cnki.jsjy.2025.01.008',
  },
  edu8a: {
    title: '教育部转载《中国教育报》新版八年级教材报道',
    url: 'https://www.moe.gov.cn/jyb_xwfb/s5147/202509/t20250908_1412412.html',
  },
  theme8b: {
    title: '《中国教育报》八下学习任务群设计案例（基于修订前教材）',
    url: 'https://rwxy.jsut.edu.cn/2023/0421/c6507a163119/page.htm',
  },
  bjd9a: {
    title: '《北京日报》九上选文、写作与整本书修订访谈',
    url: 'https://news.bjd.com.cn/2026/09/01/11941517.shtml',
  },
  catalog9b: {
    title: '国家智慧教育公共服务平台 · 人教社九年级下册（2018 年版）',
    url: 'https://v2.ykt.cbern.com.cn/65/document/4558cc2a9eac4098ac012f7778d23163/pdf.pdf#page=4',
  },
  edition9b: {
    title: '全国教育辟谣平台 · 九年级下册出版与配发通报',
    url: 'https://mzt.xizang.gov.cn/zxzx/xcbd/202611/t20261130_571161.html',
  },
};
