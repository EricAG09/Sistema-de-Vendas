import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  template: `
    <section class="auth-screen">
      <div class="hero card" [class.alt]="variant === 'alt'">
        <p class="eyebrow">Loja AG</p>
        <h1 class="page-title">{{ heroTitle }}</h1>
        <p>{{ heroDescription }}</p>
      </div>
      <ng-content />
    </section>
  `,
  styleUrl: './auth-layout.component.scss',
})
export class AuthLayoutComponent {
  @Input({ required: true }) heroTitle = '';
  @Input({ required: true }) heroDescription = '';
  @Input() variant: 'default' | 'alt' = 'default';
}
