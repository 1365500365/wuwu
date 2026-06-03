/**
 * 移除对象中值为空的键（空字符串 / null / undefined）
 * 常用于清理请求参数
 * @param {Object} params
 * @returns {Object} 同一个对象（原地修改）
 */
export function cleanEmptyParams(params) {
  Object.keys(params).forEach(key => {
    if (params[key] === '' || params[key] === null || params[key] === undefined) {
      delete params[key];
    }
  });
  return params;
}
