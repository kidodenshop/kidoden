import { cache } from "react";
import { unstable_cache } from "next/cache";
import prisma from "@/lib/db";
import { CACHE_TAGS } from "@/lib/cache";
import { Product as UIProduct, Category as UICategory, products as mockProducts } from "@/data/products";

// For mock mode in-memory persistence of reviews
declare global {
  var mockReviewsGlobal: Record<string, any[]> | undefined;
}

const initialMockReviews: Record<string, any[]> = {
  "c-1": [
    {
      id: "mock-rev-1",
      productId: "c-1",
      rating: 5,
      comment: "Super cute and comfy! My son loves the Mickey design.",
      authorName: "Sarah M.",
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "mock-rev-2",
      productId: "c-1",
      rating: 4,
      comment: "Good quality cotton, but the size runs slightly large. Highly recommend though!",
      authorName: "Amit K.",
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  "c-2": [
    {
      id: "mock-rev-3",
      productId: "c-2",
      rating: 5,
      comment: "Beautiful colors, perfect fit for my daughter! Fabric is super soft.",
      authorName: "Priya R.",
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ]
};

if (!globalThis.mockReviewsGlobal) {
  globalThis.mockReviewsGlobal = initialMockReviews;
}

export function getMockReviews(productId: string) {
  return globalThis.mockReviewsGlobal?.[productId] || [];
}

export function addMockReview(productId: string, review: { rating: number; comment: string | null; authorName: string }) {
  if (!globalThis.mockReviewsGlobal) {
    globalThis.mockReviewsGlobal = {};
  }
  if (!globalThis.mockReviewsGlobal[productId]) {
    globalThis.mockReviewsGlobal[productId] = [];
  }
  
  const newReview = {
    id: `mock-rev-${Date.now()}`,
    productId,
    rating: review.rating,
    comment: review.comment,
    authorName: review.authorName,
    createdAt: new Date().toISOString()
  };
  
  globalThis.mockReviewsGlobal[productId].unshift(newReview);
  
  // Recalculate average rating & reviewsCount for the mock product
  const product = mockProducts.find(p => p.id === productId);
  if (product) {
    const list = globalThis.mockReviewsGlobal[productId];
    product.reviewsCount = list.length;
    product.rating = parseFloat((list.reduce((sum, r) => sum + r.rating, 0) / list.length).toFixed(1));
  }
  
  return newReview;
}

export function sortInventory(items: any[]) {
  const getScore = (size: string): number => {
    const s = size.toLowerCase().trim();
    if (s === "newborn" || s === "nb") return 0.01;
    if (s === "standard") return 1000;
    
    const monthMatch = s.match(/(\d+)\s*(?:-\s*\d+)?\s*month/);
    if (monthMatch) {
      return parseInt(monthMatch[1]) / 12;
    }
    
    const yearMatch = s.match(/(\d+)\s*(?:-\s*\d+)?\s*year/);
    if (yearMatch) {
      return parseInt(yearMatch[1]);
    }
    
    const numMatch = s.match(/(\d+)/);
    if (numMatch) {
      return parseInt(numMatch[1]);
    }
    
    return 999;
  };

  return [...items].sort((a, b) => getScore(a.size) - getScore(b.size));
}

export function mapDbProductToUI(p: any): UIProduct {
  const dbReviews = p.reviews || [];
  // Use actual reviews array if populated, otherwise fallback to database column values
  const reviewsCount = dbReviews.length > 0 ? dbReviews.length : (p.reviewsCount || 0);
  const rating = dbReviews.length > 0
    ? parseFloat((dbReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / dbReviews.length).toFixed(1))
    : (p.rating || 0);

  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price / 100, // paise to rupees
    discount: p.discount || undefined,
    category: p.category.slug as UICategory,
    imageUrl: p.imageUrl,
    images: p.images || [],
    ageRange: p.ageRange || (p.category?.slug === "infants" ? "0–2 Years" : undefined),
    gender: p.gender as "boy" | "girl" | "unisex" | undefined,
    features: p.features || [],
    isFeatured: p.isFeatured,
    rating: rating !== undefined ? rating : undefined,
    reviewsCount: reviewsCount !== undefined ? reviewsCount : undefined,
    inventory: p.inventory ? sortInventory(p.inventory.map((inv: any) => ({
      size: inv.size,
      stockQuantity: inv.stockQuantity,
    }))) : undefined,
    reviews: p.reviews ? p.reviews.map((rev: any) => ({
      id: rev.id,
      productId: rev.productId,
      rating: rev.rating,
      comment: rev.comment,
      authorName: rev.authorName,
      createdAt: rev.createdAt.toISOString(),
    })) : undefined,
  };
}

function hasValidDbUrl(): boolean {
  return Boolean(
    process.env.DATABASE_URL &&
      !process.env.DATABASE_URL.includes("localhost:51213") &&
      !process.env.DATABASE_URL.includes("localhost:5432") &&
      process.env.DATABASE_URL !== ""
  );
}

function hydrateMockProduct(prod: UIProduct, includeReviews = false): UIProduct {
  const mockReviews = getMockReviews(prod.id);
  const reviewsCount = mockReviews.length || prod.reviewsCount;
  const rating = mockReviews.length
    ? parseFloat((mockReviews.reduce((sum, r) => sum + r.rating, 0) / mockReviews.length).toFixed(1))
    : prod.rating;

  return {
    ...prod,
    reviewsCount,
    rating,
    ...(includeReviews ? { reviews: mockReviews } : {}),
  };
}

const fetchAllProductsCached = unstable_cache(
  async (): Promise<UIProduct[]> => {
    const dbProducts = await prisma.product.findMany({
      include: {
        category: true,
        inventory: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return dbProducts.map(mapDbProductToUI);
  },
  ["catalog-products"],
  {
    tags: [CACHE_TAGS.products],
    revalidate: 3600,
  }
);

const fetchFeaturedProductsCached = unstable_cache(
  async (): Promise<UIProduct[]> => {
    const dbProducts = await prisma.product.findMany({
      where: {
        isFeatured: true,
      },
      include: {
        category: true,
        inventory: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return dbProducts.map(mapDbProductToUI);
  },
  ["featured-products"],
  {
    tags: [CACHE_TAGS.products],
    revalidate: 3600,
  }
);

function fetchProductByIdCached(id: string): Promise<UIProduct | null> {
  return unstable_cache(
    async (): Promise<UIProduct | null> => {
      const dbProduct = await prisma.product.findUnique({
        where: { id },
        include: {
          category: true,
          inventory: true,
          reviews: {
            where: {
              isApproved: true,
            },
            orderBy: {
              createdAt: "desc",
            },
          },
        },
      });
      return dbProduct ? mapDbProductToUI(dbProduct) : null;
    },
    ["product-by-id", id],
    {
      tags: [CACHE_TAGS.products, CACHE_TAGS.product(id)],
      revalidate: 3600,
    }
  )();
}

export async function getProducts(): Promise<UIProduct[]> {
  if (!hasValidDbUrl()) {
    return mockProducts.map((p) => hydrateMockProduct(p));
  }

  try {
    const cachedProducts = await fetchAllProductsCached();
    if (cachedProducts.length === 0) {
      return mockProducts;
    }
    return cachedProducts;
  } catch (error) {
    console.error("Database fetch failed, using static mock data fallback. Error details:", error);
    return mockProducts;
  }
}

export async function getFeaturedProducts(excludeId?: string): Promise<UIProduct[]> {
  if (!hasValidDbUrl()) {
    return mockProducts
      .filter((p) => p.isFeatured && p.id !== excludeId)
      .map((p) => hydrateMockProduct(p));
  }

  try {
    const featured = await fetchFeaturedProductsCached();
    return featured.filter((p) => p.id !== excludeId);
  } catch (error) {
    console.error("Featured products fetch failed, using static mock fallback. Error details:", error);
    return mockProducts.filter((p) => p.isFeatured && p.id !== excludeId);
  }
}

export const getProductById = cache(async (id: string): Promise<UIProduct | null> => {
  if (!hasValidDbUrl()) {
    const prod = mockProducts.find((p) => p.id === id) || null;
    return prod ? hydrateMockProduct(prod, true) : null;
  }

  try {
    const cachedProduct = await fetchProductByIdCached(id);
    if (!cachedProduct) {
      const prod = mockProducts.find((p) => p.id === id) || null;
      return prod ? hydrateMockProduct(prod, true) : null;
    }
    return cachedProduct;
  } catch (error) {
    console.error(`Database product lookup for ID "${id}" failed. Error details:`, error);
    throw error;
  }
});
