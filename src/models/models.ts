/**
 * TypeScript models for Home Depot API responses
 */

// Search parameters interface
export interface SearchParameters {
  q: string;
  api_key: string;
  nao: string;
  ps: number;
  delivery_zip: string;
  store_id: string;
  country: CountryOptions;
  engine: string;
  hd_sort: HdSortOptions;
}

// Search information interface
export interface SearchInformation {
  results_state: string;
  total_results: number;
  store_id: string;
  store_name: string;
  spelling_fix?: string;
}

// Delivery information interface
export interface DeliveryInfo {
  free: boolean;
  free_delivery_threshold: boolean;
}

// Pickup information interface
export interface PickupInfo {
  free_ship_to_store: boolean;
}

// Product interface
export interface Product {
  position: number;
  product_id: string;
  title: string;
  thumbnails: string[][];
  link: string;
  serpapi_link: string;
  model_number: string;
  brand: string;
  collection: string;
  favorite: number;
  rating: number;
  reviews: number;
  price: number;
  delivery: DeliveryInfo;
  pickup: PickupInfo;
}

// Main API response interface
export interface HomeDepotSearchResponse {
  search_parameters: SearchParameters;
  search_information: SearchInformation;
  products: Product[];
}

// Product availability response interface
export interface ProductAvailability {
  sku: string;
  store_id: string;
  store_name: string;
  availability: 'in_stock' | 'out_of_stock' | 'limited_stock';
  quantity?: number;
  last_updated: string;
}

// Store information interface
export interface StoreInfo {
  store_id: string;
  store_name: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip_code: string;
  };
  phone: string;
  hours: {
    [day: string]: string;
  };
  services: string[];
  distance?: number;
}

// Product details interface (extended product information)
export interface ProductDetails extends Product {
  description: string;
  specifications: {
    [key: string]: string;
  };
  warranty?: string;
  installation_services?: boolean;
  related_products?: string[];
  category: string;
  subcategory?: string;
  in_stock: boolean;
  inventory_count?: number;
}

// API error response interface
export interface ApiError {
  error: string;
  message: string;
  status_code: number;
}

export enum HdSortOptions {
    BestSeller = 'best_seller',
    TopRated = 'top_rated',
    NewArrival = 'new_arrival',
    PriceLowToHigh = 'price_low_to_high',
    PriceHighToLow = 'price_high_to_low'
}

export enum CountryOptions {
    US = 'us',
    CA = 'ca'
}