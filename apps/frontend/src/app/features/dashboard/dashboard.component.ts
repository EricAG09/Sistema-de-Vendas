import { AfterViewInit, Component, ElementRef, ViewChild, inject } from '@angular/core';
import { Chart, ChartConfiguration, ChartData, registerables } from 'chart.js';

import { DashboardMetrics } from '../../core/models/dashboard.model';
import { MetricCardComponent } from '../../shared/components/metric-card.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { formatBRL } from '../../shared/utils/currency.util';
import { DashboardService } from './dashboard.service';

Chart.register(...registerables);

@Component({
  standalone: true,
  imports: [MetricCardComponent, PageHeaderComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements AfterViewInit {
  private readonly service = inject(DashboardService);

  @ViewChild('chartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;

  metrics: DashboardMetrics | null = null;
  private chart?: Chart;

  get monthlyRevenueFormatted(): string {
    return formatBRL(this.metrics?.monthly_revenue ?? this.metrics?.total_sold_month ?? 0);
  }

  ngAfterViewInit(): void {
    this.service.getMetrics().subscribe((metrics) => {
      this.metrics = metrics;
      this.renderChart();
    });
  }

  private renderChart(): void {
    if (!this.chartCanvas) return;

    this.chart?.destroy();

    const data: ChartData<'bar'> = {
      labels: ['Receita do mês', 'Vendas', 'Clientes', 'Produtos'],
      datasets: [
        {
          label: 'Loja AG',
          data: [
            Number(this.metrics?.monthly_revenue ?? this.metrics?.total_sold_month ?? 0),
            this.metrics?.total_sales ?? 0,
            this.metrics?.total_clients ?? 0,
            this.metrics?.total_products ?? 0,
          ],
          backgroundColor: ['#14b8a6', '#f59e0b', '#60a5fa', '#a855f7'],
          borderRadius: 16,
        },
      ],
    };

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(15, 23, 42, 0.08)' } },
          x: { grid: { display: false } },
        },
      },
    };

    this.chart = new Chart(this.chartCanvas.nativeElement, config);
  }
}
