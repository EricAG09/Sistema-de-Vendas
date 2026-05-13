export interface Product {
  id: number;
  user_id: number;
  name: string;
  description?: string | null;
  price: string;
  weight?: string | null;
  stock_quantity: number;
  created_at?: string;
}

export interface ProductPayload {
  name: string;
  description?: string | null;
  price: number;
  weight?: number | null;
  stock_quantity: number;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
}
