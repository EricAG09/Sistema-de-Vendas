export interface SaleItem {
  id: number;
  product_id: number;
  product_name?: string | null;
  quantity: number;
  unit_price: string;
  subtotal: string;
}

export interface Sale {
  id: number;
  user_id: number;
  client_id: number;
  client_name?: string | null;
  total_amount: string;
  discount: string;
  final_amount: string;
  created_at?: string;
  items: SaleItem[];
}

export interface SaleItemPayload {
  product_id: number;
  quantity: number;
}

export interface SalePayload {
  client_id: number;
  items: SaleItemPayload[];
}
