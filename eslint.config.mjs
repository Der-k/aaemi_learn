import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

/**
 * Rule that keeps content behind the data layer:
 * only lib/data/** may import from content/**.
 */
const contentImportBan = {
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          group: ['@/content', '@/content/*', '**/content/*'],
          message: 'Import content through lib/data (e.g. getCourses()), never directly.',
        },
      ],
    },
  ],
};

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: ['.next/**', 'out/**', 'node_modules/**', 'next-env.d.ts'],
  },
  {
    files: ['**/*.{ts,tsx}'],
    ignores: ['lib/data/**', 'content/**'],
    rules: contentImportBan,
  },
];

export default config;
