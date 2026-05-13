import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

import { Product, ProductPayload } from '../../core/models/product.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { ProductFormComponent } from './product-form.component';
import { ProductListComponent } from './product-list.component';
import { ProductsService } from './products.service';

@Component({
  standalone: true,
  imports: [PageHeaderComponent, ProductFormComponent, ProductListComponent],
  templateUrl: './products.component.html',
})
export class ProductsComponent implements OnInit {
  private readonly service = inject(ProductsService);

  products: Product[] = [];
  editing: Product | null = null;
  total = 0;
  page = 1;
  pageSize = 10;
  submitting = false;
  feedback: string | null = null;
  feedbackType: 'success' | 'error' | null = null;

  ngOnInit(): void {
    this.load();
  }

  save(payload: ProductPayload): void {
    if (this.submitting) return;
    this.submitting = true;
    this.feedback = null;
    this.feedbackType = null;
    const request$ = this.editing
      ? this.service.update(this.editing.id, payload)
      : this.service.create(payload);
    request$
      .subscribe({
        next: () => {
          this.feedback = this.editing ? 'Produto atualizado com sucesso.' : 'Produto cadastrado com sucesso.';
          this.feedbackType = 'success';
          this.clearEditing();
          this.load();
        },
        error: (err: HttpErrorResponse) => {
          const detail = (err.error && (err.error.detail || err.error.message)) || err.message;
          this.feedback = `Não foi possível salvar o produto: ${detail}`;
          this.feedbackType = 'error';
        },
      })
      .add(() => (this.submitting = false));
  }

  setEditing(product: Product): void {
    this.editing = product;
    this.feedback = null;
    this.feedbackType = null;
  }

  clearEditing(): void {
    this.editing = null;
  }

  remove(id: number): void {
    if (!confirm('Confirmar exclusão do produto?')) return;
    this.service.delete(id).subscribe({
      next: () => this.load(),
      error: (err: HttpErrorResponse) => {
        const detail = (err.error && (err.error.detail || err.error.message)) || err.message;
        this.feedback = `Não foi possível excluir: ${detail}`;
        this.feedbackType = 'error';
      },
    });
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.page = page;
    this.load();
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }

  private load(): void {
    this.service.list(this.page, this.pageSize).subscribe((data) => {
      this.products = data.items;
      this.total = data.total;
      this.page = data.page;
      this.pageSize = data.page_size;
    });
  }
}
