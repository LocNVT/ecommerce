export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  description?: string;
  price: number;
  discountPrice?: number;
  categoryId: number;
  categoryName: string;
  brandId: number;
  brandName: string;
  isActive: boolean;
  isFeatured: boolean;
  averageRating: number;
  reviewCount: number;
  stockQuantity: number;
  mainImageUrl?: string;
  images?: ProductImage[];
}

export interface ProductImage {
  id: number;
  imageUrl: string;
  isMain: boolean;
  sortOrder: number;
}

export interface ProductFilter {
  search?: string;
  categoryId?: number;
  brandId?: number;
  minPrice?: number;
  maxPrice?: number;
  isFeatured?: boolean;
  sortBy?: string;
  sortDescending?: boolean;
  page?: number;
  pageSize?: number;
}
