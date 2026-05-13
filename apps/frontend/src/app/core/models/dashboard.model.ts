export interface LowStockProduct {
  id: number;
  name: string;
  stock_quantity: number;
}

export interface DashboardMetrics {
  total_sold_month: string;
  monthly_revenue: string;
  total_sales: number;
  total_clients: number;
  total_products: number;
  lowest_stock_product?: LowStockProduct | null;
}
