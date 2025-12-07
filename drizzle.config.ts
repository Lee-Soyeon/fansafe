import type { Config } from 'drizzle-kit';

export default {
  schema: './lib/db/schema.ts',
  out: './drizzle/migrations',
  driver: 'turso',
  dbCredentials: {
    url: process.env.NODE_ENV === 'production'
      ? process.env.TURSO_DATABASE_URL!
      : 'file:local.db',
    authToken: process.env.NODE_ENV === 'production'
      ? process.env.TURSO_AUTH_TOKEN
      : undefined,
  },
} satisfies Config;
