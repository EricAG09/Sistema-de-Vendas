import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  computed,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Sale } from '../../core/models/sale.model';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

@Component({
  selector: 'app-sale-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, EmptyStateComponent],
  templateUrl: './sale-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SaleListComponent {
  private readonly salesSignal = signal<Sale[]>([]);
  readonly selectedDate = signal<string>(toISODate(new Date()));

  @Input()
  set sales(value: Sale[]) {
    this.salesSignal.set(value ?? []);
  }
  get sales(): Sale[] {
    return this.salesSignal();
  }

  @Output() remove = new EventEmitter<number>();

  readonly filteredSales = computed(() => {
    const target = this.selectedDate();
    if (!target) return this.salesSignal();
    return this.salesSignal().filter((sale) => {
      if (!sale.created_at) return false;
      return toISODate(new Date(sale.created_at)) === target;
    });
  });

  readonly dayCount = computed(() => this.filteredSales().length);

  readonly dayTotal = computed(() =>
    this.filteredSales().reduce((acc, sale) => acc + Number(sale.final_amount), 0),
  );

  readonly dayItems = computed(() =>
    this.filteredSales().reduce(
      (acc, sale) => acc + sale.items.reduce((sum, item) => sum + item.quantity, 0),
      0,
    ),
  );

  setToday(): void {
    this.selectedDate.set(toISODate(new Date()));
  }

  showAll(): void {
    this.selectedDate.set('');
  }
}
