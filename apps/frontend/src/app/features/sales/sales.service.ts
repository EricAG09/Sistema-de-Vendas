import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { Sale, SalePayload } from '../../core/models/sale.model';

@Injectable({ providedIn: 'root' })
export class SalesService {
  constructor(private readonly api: ApiService) {}

  list(): Observable<Sale[]> {
    return this.api.get<Sale[]>('/sales');
  }

  create(payload: SalePayload): Observable<Sale> {
    return this.api.post<Sale>('/sales', payload);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/sales/${id}`);
  }
}
