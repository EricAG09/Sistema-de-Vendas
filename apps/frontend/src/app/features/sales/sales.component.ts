import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

import { Client } from '../../core/models/client.model';
import { Product } from '../../core/models/product.model';
import { Sale } from '../../core/models/sale.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { ClientsService } from '../clients/clients.service';
import { ProductsService } from '../products/products.service';
import { SaleCartService } from './sale-cart.service';
import { SaleListComponent } from './sale-list.component';
import { SalePosComponent } from './sale-pos.component';
import { SalesService } from './sales.service';

@Component({
  standalone: true,
  imports: [PageHeaderComponent, SalePosComponent, SaleListComponent],
  templateUrl: './sales.component.html',
})
export class SalesComponent implements OnInit {
  private readonly salesService = inject(SalesService);
  private readonly clientsService = inject(ClientsService);
  private readonly productsService = inject(ProductsService);
  private readonly cart = inject(SaleCartService);

  sales: Sale[] = [];
  clients: Client[] = [];
  products: Product[] = [];
  submitting = false;
  feedback: string | null = null;
  feedbackType: 'success' | 'error' | null = null;

  ngOnInit(): void {
    this.cart.clear();
    this.loadClients();
    this.loadProducts();
    this.loadSales();
  }

  finalize(event: { client_id: number }): void {
    if (this.submitting) return;
    if (this.cart.items().length === 0) {
      this.feedback = 'Adicione produtos ao carrinho antes de finalizar.';
      this.feedbackType = 'error';
      return;
    }
    this.submitting = true;
    this.feedback = null;
    this.feedbackType = null;
    this.salesService
      .create({ client_id: event.client_id, items: this.cart.toPayload() })
      .subscribe({
        next: () => {
          this.cart.clear();
          this.feedback = 'Venda registrada com sucesso.';
          this.feedbackType = 'success';
          this.loadSales();
          this.loadProducts();
        },
        error: (err: HttpErrorResponse) => {
          const detail = (err.error && (err.error.detail || err.error.message)) || err.message;
          this.feedback = `Não foi possível registrar a venda: ${detail}`;
          this.feedbackType = 'error';
          console.error('Erro ao finalizar venda', err);
        },
      })
      .add(() => (this.submitting = false));
  }

  remove(id: number): void {
    if (!confirm('Excluir esta venda? O estoque será restaurado.')) return;
    this.salesService.delete(id).subscribe(() => {
      this.loadSales();
      this.loadProducts();
    });
  }

  private loadSales(): void {
    this.salesService.list().subscribe((data) => (this.sales = data));
  }

  private loadClients(): void {
    this.clientsService.list().subscribe((data) => (this.clients = data));
  }

  private loadProducts(): void {
    this.productsService.listAll().subscribe((data) => (this.products = data));
  }
}
