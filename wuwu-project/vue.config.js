const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    host: '0.0.0.0',
    port: 7000,
    client: {
      webSocketURL: 'ws://0.0.0.0:7000/ws',
    },
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
    // 添加代理配置
    proxy: {
      '/api/admin': {
        target: 'http://localhost:7070',
        changeOrigin: true,
        pathRewrite: {
          '^/api/admin': ''
        }
      },
      '/api/user': {
        target: 'http://localhost:7071',
        changeOrigin: true,
        pathRewrite: {
          '^/api/user': ''
        }
      }
    }
  }
})