/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  setupFiles: ['<rootDir>/tests/setup.ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/server.ts',
    '!src/db/**',
    '!src/repositories/product.prisma.repository.ts',
    '!src/config/logger.ts'
  ],
  coverageThreshold: {
    global: { branches: 60, functions: 70, lines: 70, statements: 70 }
  },
  clearMocks: true
};
