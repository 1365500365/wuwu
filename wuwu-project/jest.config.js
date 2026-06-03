module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.vue$': 'vue-jest',
    '^.+\\.js$': 'babel-jest',
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: ['<rootDir>/tests/**/*.spec.js'],
  transformIgnorePatterns: ['/node_modules/(?!axios)'],
  setupFiles: ['<rootDir>/tests/setup.js'],
}
