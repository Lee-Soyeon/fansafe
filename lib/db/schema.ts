import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';

// Listing status enum
export const ListingStatus = {
  ACTIVE: 'active',
  SOLD: 'sold',
  PENDING: 'pending',
  FLAGGED: 'flagged',
} as const;

// Listing category enum
export const ListingCategory = {
  PHOTOCARD: 'photocard',
  ALBUM: 'album',
  LIGHTSTICK: 'lightstick',
  MERCHANDISE: 'merchandise',
  TICKET: 'ticket',
  OTHER: 'other',
} as const;

// Currency enum
export const Currency = {
  USD: 'USD',
  KRW: 'KRW',
  JPY: 'JPY',
  CNY: 'CNY',
  EUR: 'EUR',
} as const;

// AI verification flags
export type AIFlag =
  | 'suspicious_price'
  | 'duplicate_image'
  | 'no_timestamp'
  | 'poor_quality'
  | 'suspicious_text'
  | 'urgent_language'
  | 'payment_terms'
  | 'fake_image';

export interface AIAnalysisResult {
  textAnalysis?: {
    isSuspicious: boolean;
    riskLevel: 'low' | 'medium' | 'high';
    flags: string[];
    translatedText?: string;
  };
  imageAnalysis?: {
    isLegit: boolean;
    score: number;
    flags: string[];
    reason: string;
  };
  timestamp: string;
}

export const listings = sqliteTable('listings', {
  id: integer('id').primaryKey({ autoIncrement: true }),

  // Basic Information
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull().default(ListingCategory.PHOTOCARD),

  // Artist/Group Information
  artist: text('artist'),
  member: text('member'),
  era: text('era'), // Album era or collection name

  // Pricing
  price: integer('price').notNull(), // Stored in cents to avoid decimal issues
  currency: text('currency').notNull().default(Currency.USD),

  // Media
  imageUrl: text('image_url'),
  additionalImages: text('additional_images', { mode: 'json' }).$type<string[]>(),

  // Condition & Details
  condition: text('condition'), // 'mint', 'good', 'used', etc.
  quantity: integer('quantity').notNull().default(1),

  // Contact (no auth, so we store contact info)
  contactMethod: text('contact_method'), // 'twitter', 'email', 'kakao', etc.
  contactHandle: text('contact_handle'),

  // Status
  status: text('status').notNull().default(ListingStatus.ACTIVE),

  // AI Analysis Results
  aiVerified: integer('ai_verified', { mode: 'boolean' }).default(false),
  aiScore: integer('ai_score'), // 0-100
  aiFlags: text('ai_flags', { mode: 'json' }).$type<AIFlag[]>(),
  aiAnalysis: text('ai_analysis', { mode: 'json' }).$type<AIAnalysisResult>(),
  aiLastChecked: integer('ai_last_checked', { mode: 'timestamp' }),

  // Metadata
  language: text('language').notNull().default('en'),
  viewCount: integer('view_count').notNull().default(0),
  reportCount: integer('report_count').notNull().default(0),

  // Timestamps
  createdAt: integer('created_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
}, (table) => ({
  // Indexes for better query performance
  categoryIdx: index('category_idx').on(table.category),
  statusIdx: index('status_idx').on(table.status),
  artistIdx: index('artist_idx').on(table.artist),
  aiScoreIdx: index('ai_score_idx').on(table.aiScore),
  createdAtIdx: index('created_at_idx').on(table.createdAt),
}));

export const imageHashes = sqliteTable('image_hashes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  listingId: integer('listing_id')
    .references(() => listings.id, { onDelete: 'cascade' })
    .notNull(),
  imageHash: text('image_hash').notNull(),
  imageUrl: text('image_url').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
}, (table) => ({
  hashIdx: index('hash_idx').on(table.imageHash),
  listingIdx: index('listing_idx').on(table.listingId),
}));

// Price history for detecting price manipulation
export const priceHistory = sqliteTable('price_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  category: text('category').notNull(),
  artist: text('artist'),
  member: text('member'),
  averagePrice: integer('average_price').notNull(),
  currency: text('currency').notNull(),
  sampleCount: integer('sample_count').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .$defaultFn(() => new Date()),
}, (table) => ({
  categoryIdx: index('ph_category_idx').on(table.category),
  artistIdx: index('ph_artist_idx').on(table.artist),
}));

// TypeScript types
export type Listing = typeof listings.$inferSelect;
export type NewListing = typeof listings.$inferInsert;
export type ImageHash = typeof imageHashes.$inferSelect;
export type NewImageHash = typeof imageHashes.$inferInsert;
export type PriceHistory = typeof priceHistory.$inferSelect;
export type NewPriceHistory = typeof priceHistory.$inferInsert;
