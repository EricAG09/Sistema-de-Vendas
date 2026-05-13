import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { DashboardMetrics } from '../../core/models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private readonly api: ApiService) {}

  getMetrics(): Observable<DashboardMetrics> {
    return this.api.get<DashboardMetrics>('/dashboard/metrics');
  }
}
