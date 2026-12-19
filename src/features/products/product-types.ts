export interface ProductCategory {
  _id: string;
  name: string;
  slug: string;
}

export interface ProductStore {
  _id: string;
  name: string;
  address?: string;
  contactNumber?: string;
}

export interface ApiProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  unit: string;
  stock: number;
  sku?: string;
  categoryId: ProductCategory;
  storeId: ProductStore;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsResult {
  products: ApiProduct[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}