import { db } from './client';
import { listings, imageHashes, priceHistory, ListingStatus } from './schema';
import type { NewListing, NewImageHash, NewPriceHistory, Listing } from './schema';
import { eq, and, gte, lte, desc, asc, sql, like } from 'drizzle-orm';
import type { ListingQueryInput } from '@/lib/validations/listing';

// ==================== Listing Queries ====================

/**
 * Get all listings with optional filters
 */
export async function getListings(query: Partial<ListingQueryInput> = {}) {
  const {
    category,
    artist,
    member,
    status = ListingStatus.ACTIVE,
    minPrice,
    maxPrice,
    currency,
    language,
    aiVerifiedOnly,
    minAiScore,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    limit = 20,
    offset = 0,
  } = query;

  let conditions = [];

  // Apply filters
  if (status) {
    conditions.push(eq(listings.status, status));
  }
  if (category) {
    conditions.push(eq(listings.category, category));
  }
  if (artist) {
    conditions.push(like(listings.artist, `%${artist}%`));
  }
  if (member) {
    conditions.push(like(listings.member, `%${member}%`));
  }
  if (minPrice !== undefined) {
    conditions.push(gte(listings.price, minPrice));
  }
  if (maxPrice !== undefined) {
    conditions.push(lte(listings.price, maxPrice));
  }
  if (currency) {
    conditions.push(eq(listings.currency, currency));
  }
  if (language) {
    conditions.push(eq(listings.language, language));
  }
  if (aiVerifiedOnly) {
    conditions.push(eq(listings.aiVerified, true));
  }
  if (minAiScore !== undefined) {
    conditions.push(gte(listings.aiScore, minAiScore));
  }

  // Build order by clause
  let orderByClause;
  switch (sortBy) {
    case 'price':
      orderByClause = sortOrder === 'asc' ? asc(listings.price) : desc(listings.price);
      break;
    case 'aiScore':
      orderByClause = sortOrder === 'asc' ? asc(listings.aiScore) : desc(listings.aiScore);
      break;
    case 'viewCount':
      orderByClause = sortOrder === 'asc' ? asc(listings.viewCount) : desc(listings.viewCount);
      break;
    case 'createdAt':
    default:
      orderByClause = sortOrder === 'asc' ? asc(listings.createdAt) : desc(listings.createdAt);
      break;
  }

  // Execute query
  const results = await db
    .select()
    .from(listings)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(orderByClause)
    .limit(limit)
    .offset(offset);

  return results;
}

/**
 * Get listing by ID
 */
export async function getListingById(id: number) {
  const result = await db
    .select()
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  return result[0] || null;
}

/**
 * Create a new listing
 */
export async function createListing(data: NewListing) {
  const result = await db
    .insert(listings)
    .values({
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .returning();

  return result[0];
}

/**
 * Update a listing
 */
export async function updateListing(id: number, data: Partial<NewListing>) {
  const result = await db
    .update(listings)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(listings.id, id))
    .returning();

  return result[0] || null;
}

/**
 * Delete a listing
 */
export async function deleteListing(id: number) {
  const result = await db
    .delete(listings)
    .where(eq(listings.id, id))
    .returning();

  return result[0] || null;
}

/**
 * Increment view count
 */
export async function incrementViewCount(id: number) {
  await db
    .update(listings)
    .set({
      viewCount: sql`${listings.viewCount} + 1`,
    })
    .where(eq(listings.id, id));
}

/**
 * Increment report count
 */
export async function incrementReportCount(id: number) {
  const result = await db
    .update(listings)
    .set({
      reportCount: sql`${listings.reportCount} + 1`,
    })
    .where(eq(listings.id, id))
    .returning();

  // Auto-flag if report count exceeds threshold
  if (result[0] && result[0].reportCount >= 5) {
    await updateListing(id, { status: ListingStatus.FLAGGED });
  }

  return result[0];
}

// ==================== Image Hash Queries ====================

/**
 * Store image hash
 */
export async function createImageHash(data: NewImageHash) {
  const result = await db
    .insert(imageHashes)
    .values(data)
    .returning();

  return result[0];
}

/**
 * Find duplicate images by hash
 */
export async function findDuplicateImages(imageHash: string) {
  const results = await db
    .select()
    .from(imageHashes)
    .where(eq(imageHashes.imageHash, imageHash));

  return results;
}

/**
 * Get image hashes for a listing
 */
export async function getImageHashesByListingId(listingId: number) {
  const results = await db
    .select()
    .from(imageHashes)
    .where(eq(imageHashes.listingId, listingId));

  return results;
}

// ==================== Price History Queries ====================

/**
 * Add price history entry
 */
export async function addPriceHistory(data: NewPriceHistory) {
  const result = await db
    .insert(priceHistory)
    .values(data)
    .returning();

  return result[0];
}

/**
 * Get average price for a category/artist/member combination
 */
export async function getAveragePrice(
  category: string,
  artist?: string,
  member?: string,
  currency: string = 'USD'
) {
  let conditions = [
    eq(priceHistory.category, category),
    eq(priceHistory.currency, currency),
  ];

  if (artist) {
    conditions.push(eq(priceHistory.artist, artist));
  }
  if (member) {
    conditions.push(eq(priceHistory.member, member));
  }

  const results = await db
    .select()
    .from(priceHistory)
    .where(and(...conditions))
    .orderBy(desc(priceHistory.createdAt))
    .limit(10); // Get last 10 entries for more recent average

  if (results.length === 0) {
    return null;
  }

  const totalPrice = results.reduce((sum, record) => sum + record.averagePrice, 0);
  const averagePrice = Math.round(totalPrice / results.length);

  return {
    averagePrice,
    sampleCount: results.reduce((sum, record) => sum + record.sampleCount, 0),
  };
}

/**
 * Update price history (called periodically to recalculate averages)
 */
export async function updatePriceHistory(
  category: string,
  artist?: string,
  member?: string,
  currency: string = 'USD'
) {
  let conditions = [
    eq(listings.category, category),
    eq(listings.currency, currency),
    eq(listings.status, ListingStatus.SOLD),
  ];

  if (artist) {
    conditions.push(eq(listings.artist, artist));
  }
  if (member) {
    conditions.push(eq(listings.member, member));
  }

  const soldListings = await db
    .select()
    .from(listings)
    .where(and(...conditions));

  if (soldListings.length === 0) {
    return null;
  }

  const totalPrice = soldListings.reduce((sum, listing) => sum + listing.price, 0);
  const averagePrice = Math.round(totalPrice / soldListings.length);

  return await addPriceHistory({
    category,
    artist,
    member,
    averagePrice,
    currency,
    sampleCount: soldListings.length,
  });
}

// ==================== Stats Queries ====================

/**
 * Get listing statistics
 */
export async function getListingStats() {
  const totalListings = await db
    .select({ count: sql<number>`count(*)` })
    .from(listings);

  const activeListings = await db
    .select({ count: sql<number>`count(*)` })
    .from(listings)
    .where(eq(listings.status, ListingStatus.ACTIVE));

  const verifiedListings = await db
    .select({ count: sql<number>`count(*)` })
    .from(listings)
    .where(eq(listings.aiVerified, true));

  const flaggedListings = await db
    .select({ count: sql<number>`count(*)` })
    .from(listings)
    .where(eq(listings.status, ListingStatus.FLAGGED));

  return {
    total: totalListings[0]?.count || 0,
    active: activeListings[0]?.count || 0,
    verified: verifiedListings[0]?.count || 0,
    flagged: flaggedListings[0]?.count || 0,
  };
}
