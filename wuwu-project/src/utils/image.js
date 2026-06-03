import loadFailedImg from '@/assets/load-failed.png';

/**
 * 图片加载失败时的兜底处理
 */
export function handleImageError(event) {
  event.target.src = loadFailedImg;
}
