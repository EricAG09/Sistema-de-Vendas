import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Client } from '../../core/models/client.model';
import { Product } from '../../core/models/product.model';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { SpinnerComponent } from '../../shared/components/spinner.component';
import { SaleCartService } from './sale-cart.service';

@Component({
  selector: 'app-sale-pos',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, EmptyStateComponent, SpinnerComponent],
  templateUrl: './sale-pos.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SalePosComponent {
  readonly cart = inject(SaleCartService);

  @Input() clients: Client[] = [];
  @Input() products: Product[] = [];
  @Input() submitting = false;
  @Output() confirm = new EventEmitter<{ client_id: number }>();

  readonly clientId = signal<number | null>(null);
  readonly search = signal('');

  readonly filteredProducts = computed(() => {
    const term = this.search().trim().toLowerCase();
    const list = this.products.filter((p) => p.stock_quantity > 0);
    if (!term) return list.slice(0, 24);
    return list.filter((p) => p.name.toLowerCase().includes(term)).slice(0, 24);
  });

  readonly hasCart = computed(
    () => this.clientId() !== null && this.cart.items().length > 0,
  );

  inCartQty(productId: number): number {
    return this.cart.items().find((l) => l.product.id === productId)?.quantity ?? 0;
  }

  canAdd(product: Product): boolean {
    return this.inCartQty(product.id) < product.stock_quantity;
  }

  addProduct(product: Product): void {
    if (!this.canAdd(product)) return;
    this.cart.add(product, 1);
  }

  setClient(value: string | number | null): void {
    if (value === null || value === '' || value === undefined) {
      this.clientId.set(null);
      return;
    }
    this.clientId.set(Number(value));
  }

  updateQuantity(productId: number, value: string | number): void {
    const next = Number(value);
    if (Number.isFinite(next)) {
      this.cart.setQuantity(productId, Math.max(0, Math.floor(next)));
    }
  }

  checkout(): void {
    const id = this.clientId();
    if (id === null || this.cart.items().length === 0 || this.submitting) return;
    this.confirm.emit({ client_id: id });
  }

  reset(): void {
    this.cart.clear();
    this.clientId.set(null);
    this.search.set('');
  }
}
