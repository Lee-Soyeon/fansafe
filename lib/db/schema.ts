import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const listings = sqliteTable('listings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description').notNull(),
  price: integer('price').notNull(),
  currency: text('currency').default('USD'),
  imageUrl: text('image_url'),

  // AI Analysis Results
  aiVerified: integer('ai_verified', { mode: 'boolean' }).default(false),
  aiScore: integer('ai_score'), // 0-100
  aiFlags: text('ai_flags', { mode: 'json' }).$type<string[]>(),
  aiAnalysis: text('ai_analysis'),

  // Metadata
  language: text('language').default('en'),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
});

export const imageHashes = sqliteTable('image_hashes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  listingId: integer('listing_id').references(() => listings.id),
  imageHash: text('image_hash').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
});

export type Listing = typeof listings.$inferSelect;
export type NewListing = typeof listings.$inferInsert;
