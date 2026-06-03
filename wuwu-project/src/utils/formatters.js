/**
 * 格式化数字（万/亿）
 */
export function formatNumber(num) {
  if (num === undefined || num === null || isNaN(num)) {
    return '0';
  }
  if (num >= 100000000) return (num / 100000000).toFixed(1) + '亿';
  if (num >= 10000) return (num / 10000).toFixed(1) + '万';
  return num.toString();
}

/**
 * 格式化日期（本地化短日期）
 */
export function formatDate(date) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('zh-CN');
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * 计算封面 padding-top 百分比
 * @param {string|number} ratio - '16:9' | '3:4' | 56.25 | '56.25%'
 * @returns {string} e.g. '56.250000%'
 */
export function coverPaddingTop(ratio) {
  const r = ratio;
  if (typeof r === 'number') return r + '%';
  if (typeof r === 'string') {
    if (r.endsWith('%')) return r;
    const parts = r.split(':').map(Number);
    if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
      const [w, h] = parts;
      return (h / w * 100).toFixed(6) + '%';
    }
  }
  return '56.25%'; // 兜底 16:9
}
