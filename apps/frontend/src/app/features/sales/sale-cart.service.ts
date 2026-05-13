import { Injectable, computed, signal } from '@angular/core';

import { Product } from '../../core/models/product.model';
import { SaleItemPayload } from '../../core/models/sale.model';

export interface CartLine {
  product: Product;
  quantity: number;
}

const DISCOUNT_THRESHOLD = 100;
const DISCOUNT_RATE = 0.05;

@Injectable({ providedIn: 'root' })
export class SaleCartService {
  private readonly state = signal<CartLine[]>([]);

  readonly items = this.state.asReadonly();

  readonly subtotal = computed(() =>
    this.state().reduce((acc, line) => acc + Number(line.product.price) * line.quantity, 0),
  );

  readonly discount = computed(() => {
    const total = this.subtotal();
    return total > DISCOUNT_THRESHOLD ? round(total * DISCOUNT_RATE) : 0;
  });

  readonly final = computed(() => round(this.subtotal() - this.discount()));

  readonly count = computed(() => this.state().reduce((acc, line) => acc + line.quantity, 0));

  readonly hasDiscount = computed(() => this.discount() > 0);

  add(product: Product, quantity = 1): void {
    if (product.stock_quantity <= 0) return;
    const lines = [...this.state()];
    const idx = lines.findIndex((l) => l.product.id === product.id);
    if (idx >= 0) {
      const next = Math.min(lines[idx].quantity + quantity, product.stock_quantity);
      lines[idx] = { ...lines[idx], quantity: next };
    } else {
      lines.push({ product, quantity: Math.min(quantity, product.stock_quantity) });
    }
    this.state.set(lines);
  }

  setQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.remove(productId);
      return;
    }
    this.state.update((lines) =>
      lines.map((line) =>
        line.product.id === productId
          ? { ...line, quantity: Math.min(quantity, line.product.stock_quantity) }
          : line,
      ),
    );
  }

  remove(productId: number): void {
    this.state.update((lines) => lines.filter((l) => l.product.id !== productId));
  }

  clear(): void {
    this.state.set([]);
  }

  toPayload(): SaleItemPayload[] {
    return this.state().map((line) => ({
      product_id: line.product.id,
      quantity: line.quantity,
    }));
  }
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
