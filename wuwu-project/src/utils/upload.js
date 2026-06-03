/**
 * 通用的文件上传前验证
 * @param {File} file
 * @param {Object} options
 * @param {string} options.accept - MIME 前缀，如 'image/' 或 'video/'
 * @param {number} options.maxSizeMB - 最大文件大小（MB）
 * @param {string} options.typeError - 类型错误提示
 * @param {string} options.sizeError - 大小错误提示
 * @returns {boolean}
 */
export function validateFileBeforeUpload(file, { accept, maxSizeMB, typeError, sizeError }) {
  const typeOk = file.type.startsWith(accept);
  const sizeOk = file.size / 1024 / 1024 < maxSizeMB;

  if (!typeOk) {
    return { valid: false, message: typeError };
  }
  if (!sizeOk) {
    return { valid: false, message: sizeError };
  }
  return { valid: true, message: '' };
}
