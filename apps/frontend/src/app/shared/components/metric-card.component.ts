import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  template: `
    <article class="metric-card card-light">
      <span class="metric-label">{{ label }}</span>
      <strong class="metric-value">{{ value }}</strong>
      <span class="metric-hint">{{ hint }}</span>
    </article>
  `,
  styles: [
    `
      .metric-card {
        display: grid;
        gap: 0.45rem;
        padding: 1.2rem 1.25rem;
        border-radius: 20px;
        min-height: 132px;
        min-width: 0;
        overflow: hidden;
      }

      .metric-label {
        font-size: 0.78rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: rgba(15, 23, 42, 0.55);
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .metric-value {
        font-size: clamp(1.25rem, 2.2vw, 1.95rem);
        letter-spacing: -0.03em;
        font-weight: 800;
        line-height: 1.15;
        word-break: break-word;
        overflow-wrap: anywhere;
        font-variant-numeric: tabular-nums;
      }

      .metric-hint {
        color: rgba(15, 23, 42, 0.68);
        font-size: 0.88rem;
        line-height: 1.35;
      }
    `,
  ],
})
export class MetricCardComponent {
  @Input({ required: true }) label = '';
  @Input({ required: true }) value = '';
  @Input({ required: true }) hint = '';
}
