import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createConfig = nextJest({ dir: './' });

const config: Config = {
  // jsdom that keeps Node's fetch, Request and Response available.
  testEnvironment: 'jest-fixed-jsdom',
  setupFilesAfterEnv: ['<rootDir>/__tests__/setup.ts'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  testMatch: ['<rootDir>/__tests__/**/*.test.{ts,tsx}'],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/app/**/{page,layout}.tsx', '!src/types/**'],
  coverageThreshold: { global: { statements: 80, branches: 70, functions: 75, lines: 80 } },
};

export default createConfig(config);
