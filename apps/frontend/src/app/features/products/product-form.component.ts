import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Product, ProductPayload } from '../../core/models/product.model';
import { SpinnerComponent } from '../../shared/components/spinner.component';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [ReactiveFormsModule, SpinnerComponent],
  templateUrl: './product-form.component.html',
})
export class ProductFormComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() editing: Product | null = null;
  @Input() submitting = false;
  @Output() save = new EventEmitter<ProductPayload>();
  @Output() cancel = new EventEmitter<void>();

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(160)]],
    description: [''],
    price: [0, [Validators.required, Validators.min(0.01)]],
    weight: [null as number | null, [Validators.min(0)]],
    stock_quantity: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['editing']) return;
    if (this.editing) {
      this.form.setValue({
        name: this.editing.name,
        description: this.editing.description ?? '',
        price: Number(this.editing.price),
        weight: this.editing.weight != null ? Number(this.editing.weight) : null,
        stock_quantity: this.editing.stock_quantity,
      });
    } else {
      this.form.reset({ name: '', description: '', price: 0, weight: null, stock_quantity: 0 });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.save.emit({
      name: (v.name ?? '').trim(),
      description: v.description?.trim() || null,
      price: Number(v.price),
      weight: v.weight !== null && v.weight !== undefined && !Number.isNaN(Number(v.weight))
        ? Number(v.weight)
        : null,
      stock_quantity: Math.max(0, Math.floor(Number(v.stock_quantity ?? 0))),
    });
  }
}
