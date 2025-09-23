/**
 * Zod validation schemas for Home Depot API types
 */

import { z } from "zod";

// Search parameters schema
export const SearchParametersSchema = z.object({
  q: z.string().nonempty(),
  api_key: z.string().nonempty(),
  nao: z.string(),
  ps: z.number(),
  delivery_zip: z.string(),
  store_id: z.string(),
  country: z.string(),
  engine: z.string(),
    hd_sort: z.string(),
});

// Search information schema
export const SearchInformationSchema = z.object({
  results_state: z.string(),
  total_results: z.number(),
  store_id: z.string(),
  store_name: z.string(),
  spelling_fix: z.string().optional(),
});

// Delivery info schema
export const DeliveryInfoSchema = z.object({
  free: z.boolean(),
  free_delivery_threshold: z.boolean(),
});

// Pickup info schema
export const PickupInfoSchema = z.object({
  free_ship_to_store: z.boolean(),
});

// Product schema
export const ProductSchema = z.object({
  position: z.number(),
  product_id: z.string(),
  title: z.string(),
  thumbnails: z.array(z.array(z.string())),
  link: z.string().url(),
  serpapi_link: z.string().url(),
  model_number: z.string(),
  brand: z.string(),
  collection: z.string(),
  favorite: z.number(),
  rating: z.number(),
  reviews: z.number(),
  price: z.number(),
  delivery: DeliveryInfoSchema,
  pickup: PickupInfoSchema,
});

// Main API response schema
export const HomeDepotSearchResponseSchema = z.object({
  search_parameters: SearchParametersSchema,
  search_information: SearchInformationSchema,
  products: z.array(ProductSchema),
});

// Product availability schema
export const ProductAvailabilitySchema = z.object({
  sku: z.string(),
  store_id: z.string(),
  store_name: z.string(),
  availability: z.enum(['in_stock', 'out_of_stock', 'limited_stock']),
  quantity: z.number().optional(),
  last_updated: z.string(),
});

// Store info schema
export const StoreInfoSchema = z.object({
  store_id: z.string(),
  store_name: z.string(),
  address: z.object({
    street: z.string(),
    city: z.string(),
    state: z.string(),
    zip_code: z.string(),
  }),
  phone: z.string(),
  hours: z.record(z.string()),
  services: z.array(z.string()),
  distance: z.number().optional(),
});

// Product details schema
export const ProductDetailsSchema = ProductSchema.extend({
  description: z.string(),
  specifications: z.record(z.string()),
  warranty: z.string().optional(),
  installation_services: z.boolean().optional(),
  related_products: z.array(z.string()).optional(),
  category: z.string(),
  subcategory: z.string().optional(),
  in_stock: z.boolean(),
  inventory_count: z.number().optional(),
});

// API error schema
export const ApiErrorSchema = z.object({
  error: z.string(),
  message: z.string(),
  status_code: z.number(),
});

// Export all schemas as a namespace for easy importing
export const Schemas = {
  SearchParameters: SearchParametersSchema,
  SearchInformation: SearchInformationSchema,
  DeliveryInfo: DeliveryInfoSchema,
  PickupInfo: PickupInfoSchema,
  Product: ProductSchema,
  HomeDepotSearchResponse: HomeDepotSearchResponseSchema,
  ProductAvailability: ProductAvailabilitySchema,
  StoreInfo: StoreInfoSchema,
  ProductDetails: ProductDetailsSchema,
  ApiError: ApiErrorSchema,
} as const;
