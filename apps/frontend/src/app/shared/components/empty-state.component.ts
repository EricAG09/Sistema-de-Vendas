import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `<div class="empty">{{ message }}</div>`,
  styles: [
    `
      .empty {
        padding: 2rem 1rem;
        text-align: center;
        color: rgba(15, 23, 42, 0.6);
        background: rgba(15, 23, 42, 0.04);
        border-radius: 14px;
        border: 1px dashed rgba(15, 23, 42, 0.14);
      }
    `,
  ],
})
export class EmptyStateComponent {
  @Input() message = 'Nenhum registro encontrado.';
}
