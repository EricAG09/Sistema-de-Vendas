import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  template: `
    <header class="page-header">
      <div>
        @if (eyebrow) {
          <p class="eyebrow" [class.dark]="eyebrowVariant === 'dark'">{{ eyebrow }}</p>
        }
        <h2 class="title">{{ title }}</h2>
        @if (subtitle) {
          <p class="subtitle">{{ subtitle }}</p>
        }
      </div>
      @if (badge) {
        <span class="badge">{{ badge }}</span>
      }
    </header>
  `,
  styles: [
    `
      .page-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 1rem;
        margin-bottom: 1rem;
      }
      .eyebrow {
        margin: 0 0 0.35rem;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        font-size: 0.72rem;
        font-weight: 800;
        color: #6ee7df;
      }
      .eyebrow.dark { color: #0f766e; }
      .title {
        margin: 0;
        font-size: clamp(1.35rem, 2.4vw, 1.7rem);
      }
      .subtitle {
        margin: 0.5rem 0 0;
        color: rgba(15, 23, 42, 0.7);
        max-width: 60ch;
      }
      .badge {
        padding: 0.55rem 0.85rem;
        border-radius: 999px;
        background: rgba(245, 158, 11, 0.12);
        color: #b45309;
        font-weight: 700;
        font-size: 0.85rem;
        white-space: nowrap;
      }
    `,
  ],
})
export class PageHeaderComponent {
  @Input({ required: true }) title = '';
  @Input() eyebrow = '';
  @Input() subtitle = '';
  @Input() badge = '';
  @Input() eyebrowVariant: 'light' | 'dark' = 'dark';
}
