import { z } from 'zod';
import { ListingCategory, ListingStatus, Currency } from '@/lib/db/schema';

// Enums for validation
export const listingCategorySchema = z.enum([
  ListingCategory.PHOTOCARD,
  ListingCategory.ALBUM,
  ListingCategory.LIGHTSTICK,
  ListingCategory.MERCHANDISE,
  ListingCategory.TICKET,
  ListingCategory.OTHER,
]);

export const listingStatusSchema = z.enum([
  ListingStatus.ACTIVE,
  ListingStatus.SOLD,
  ListingStatus.PENDING,
  ListingStatus.FLAGGED,
]);

export const currencySchema = z.enum([
  Currency.USD,
  Currency.KRW,
  Currency.JPY,
  Currency.CNY,
  Currency.EUR,
]);

export const languageSchema = z.enum(['en', 'ko', 'ja', 'zh', 'es']);

export const conditionSchema = z.enum(['mint', 'near_mint', 'good', 'used', 'damaged']);

export const contactMethodSchema = z.enum(['twitter', 'email', 'kakao', 'instagram', 'discord', 'other']);

// Create listing schema
export const createListingSchema = z.object({
  // Basic Information
  title: z.string()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must not exceed 200 characters')
    .trim(),

  description: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description must not exceed 2000 characters')
    .trim(),

  category: listingCategorySchema,

  // Artist/Group Information
  artist: z.string()
    .min(1, 'Artist name is required')
    .max(100)
    .trim()
    .optional(),

  member: z.string()
    .max(100)
    .trim()
    .optional(),

  era: z.string()
    .max(100)
    .trim()
    .optional(),

  // Pricing - stored in cents
  price: z.number()
    .int('Price must be an integer')
    .positive('Price must be positive')
    .min(1, 'Price must be at least $0.01')
    .max(1000000, 'Price must not exceed $10,000'), // 10,000 USD in cents

  currency: currencySchema.default(Currency.USD),

  // Media
  imageUrl: z.string()
    .url('Must be a valid URL')
    .optional(),

  additionalImages: z.array(z.string().url())
    .max(5, 'Maximum 5 additional images allowed')
    .optional(),

  // Condition & Details
  condition: conditionSchema.optional(),

  quantity: z.number()
    .int()
    .positive()
    .min(1)
    .max(100)
    .default(1),

  // Contact Information
  contactMethod: contactMethodSchema.optional(),

  contactHandle: z.string()
    .min(1)
    .max(100)
    .trim()
    .optional(),

  // Language
  language: languageSchema.default('en'),
});

// Update listing schema (all fields optional except id)
export const updateListingSchema = z.object({
  title: z.string()
    .min(3)
    .max(200)
    .trim()
    .optional(),

  description: z.string()
    .min(10)
    .max(2000)
    .trim()
    .optional(),

  category: listingCategorySchema.optional(),
  artist: z.string().max(100).trim().optional(),
  member: z.string().max(100).trim().optional(),
  era: z.string().max(100).trim().optional(),

  price: z.number()
    .int()
    .positive()
    .min(1)
    .max(1000000)
    .optional(),

  currency: currencySchema.optional(),
  imageUrl: z.string().url().optional(),
  additionalImages: z.array(z.string().url()).max(5).optional(),
  condition: conditionSchema.optional(),
  quantity: z.number().int().positive().min(1).max(100).optional(),
  contactMethod: contactMethodSchema.optional(),
  contactHandle: z.string().max(100).trim().optional(),
  status: listingStatusSchema.optional(),
});

// Query params for listing filters
export const listingQuerySchema = z.object({
  category: listingCategorySchema.optional(),
  artist: z.string().max(100).optional(),
  member: z.string().max(100).optional(),
  status: listingStatusSchema.optional(),
  minPrice: z.number().int().positive().optional(),
  maxPrice: z.number().int().positive().optional(),
  currency: currencySchema.optional(),
  language: languageSchema.optional(),
  aiVerifiedOnly: z.boolean().optional(),
  minAiScore: z.number().int().min(0).max(100).optional(),
  sortBy: z.enum(['createdAt', 'price', 'aiScore', 'viewCount']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  limit: z.number().int().positive().max(100).default(20),
  offset: z.number().int().min(0).default(0),
});

// AI verification request - supports both URL and base64 file upload
export const verifyImageSchema = z.object({
  imageUrl: z.string().url('Must be a valid image URL').optional(),
  imageData: z.string().optional(), // Base64 encoded image data
  listingId: z.number().int().positive().optional(),
}).refine(
  (data) => data.imageUrl || data.imageData,
  { message: 'Either imageUrl or imageData must be provided' }
);

export const verifyTextSchema = z.object({
  text: z.string().min(10).max(2000),
  language: languageSchema,
});

// Price check request
export const priceCheckSchema = z.object({
  category: listingCategorySchema,
  artist: z.string().max(100).optional(),
  member: z.string().max(100).optional(),
  price: z.number().int().positive(),
  currency: currencySchema,
});

// TypeScript types inferred from schemas
export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type ListingQueryInput = z.infer<typeof listingQuerySchema>;
export type VerifyImageInput = z.infer<typeof verifyImageSchema>;
export type VerifyTextInput = z.infer<typeof verifyTextSchema>;
export type PriceCheckInput = z.infer<typeof priceCheckSchema>;
