import config from '@timeflow/config/eslint'

export default [
  ...config,
  {
    ignores: ['dist/**', 'src/routeTree.gen.ts', 'coverage/**', 'playwright-report/**', 'test-results/**']
  }
]