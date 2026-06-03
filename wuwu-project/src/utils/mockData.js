/**
 * 共用的动画风格/标签列表
 */
export const ANIME_STYLES = [
  '原创', '漫画改', '小说改', '热血', '穿越', '奇幻', '战斗', '搞笑',
  '日常', '科幻', '萌系', '治愈', '校园', '少儿', '恋爱', '少女',
  '魔法', '冒险', '历史', '机战', '运动', '励志', '音乐', '推理',
  '美食', '偶像', '职场'
];

/**
 * 从标签池中随机取若干标签
 */
export function getRandomTags(allTags, min = 2, max = 5) {
  const tagCount = Math.floor(Math.random() * (max - min + 1)) + min;
  const shuffled = [...allTags].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, tagCount);
}

/**
 * 生成通用的 mock 动画列表
 * @param {number} count
 * @param {Object} [options]
 * @param {string} [options.coverSeedPrefix] - picsum seed 前缀
 * @returns {Array}
 */
export function generateMockAnimeList(count = 24, options = {}) {
  const { coverSeedPrefix = 'anime' } = options;

  return Array.from({ length: count }, (_, i) => {
    const id = i + 1;
    return {
      id,
      title: `精彩动画作品 ${id}`,
      cover: `https://picsum.photos/seed/${coverSeedPrefix}-${i}/640/360`,
      desc: `这是关于精彩动画作品 ${id} 的详细介绍，讲述了一个充满冒险和友情的精彩故事。`,
      year: 2015 + (i % 10),
      rating: (7 + Math.random() * 3).toFixed(1),
      status: i % 3 === 0 ? 'completed' : 'ongoing',
      tags: ANIME_STYLES.slice(i % 3, (i % 3) + 2),
      popularity: Math.floor(Math.random() * 50000),
      createTime: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      badge: i % 3 === 0 ? '完结' : `第${i % 50 + 1}话`,
      updateText: `播放量 · ${(100 + i * 7)}万`
    };
  });
}
