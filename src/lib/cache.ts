import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  products: "products",
  product: (id: string) => `product:${id}`,
  testimonials: "testimonials",
} as const;

/**
 * Invalidate cached catalog listings, individual product pages, and storefront routes
 * immediately after product, review, or stock mutations.
 */
export function revalidateProductsCache(productIds: string[] = []): void {
  try {
    revalidateTag(CACHE_TAGS.products, { expire: 0 });
    revalidatePath("/");
    revalidatePath("/shop");

    const uniqueIds = new Set(productIds.filter(Boolean));
    for (const id of uniqueIds) {
      revalidateTag(CACHE_TAGS.product(id), { expire: 0 });
      revalidatePath(`/product/${id}`);
    }
  } catch (error) {
    console.error("Failed to revalidate product cache:", error);
  }
}

/**
 * Invalidate cached approved testimonials shown on the storefront home page.
 */
export function revalidateTestimonialsCache(): void {
  try {
    revalidateTag(CACHE_TAGS.testimonials, { expire: 0 });
    revalidatePath("/");
  } catch (error) {
    console.error("Failed to revalidate testimonials cache:", error);
  }
}

