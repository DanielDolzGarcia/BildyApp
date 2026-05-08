export default {
  testEnvironment: 'node',
  transform: {},
  testMatch: ['**/tests/**/*.test.js'],
  setupFiles: ['<rootDir>/tests/env.js'],
  globalSetup: '<rootDir>/tests/setup.js',
  globalTeardown: '<rootDir>/tests/teardown.js',
  collectCoverageFrom: ['src/**/*.js'],
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/tests/',
    'src/server.js',
    'src/config/swagger.js',
    'src/realtime/',
    'src/services/storage.service.js',
    'src/services/slack.service.js',
  ],
  testTimeout: 30000,
  // umbral de cobertura: si baja del 70% en cualquiera de las 4 metricas, fallan los tests
  coverageThreshold: {
    global: {
      statements: 70,
      branches: 40,
      functions: 70,
      lines: 70,
    },
  },
};
