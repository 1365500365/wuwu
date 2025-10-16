export default parseJwt;
// 解码 JWT token 获取 payload 部分
function parseJwt(token) {
  // 检查token是否有效
  if (!token || typeof token !== 'string') {
    console.warn('无效的token');
    return null;
  }
  
  try {
    const parts = token.split('.');
    // 检查JWT是否包含3个部分
    if (parts.length !== 3) {
      throw new Error('JWT格式不正确');
    }
    
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('解析 JWT 失败:', error);
    return null;
  }
}



  // 使用示例
/* const token = localStorage.getItem('token');
if (token) {
  const decoded = parseJwt(token);
  console.log('用户 ID:', decoded.userId);
  console.log('用户名:', decoded.username);
  console.log('过期时间:', new Date(decoded.exp * 1000));
} */