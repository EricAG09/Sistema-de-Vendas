import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { LoadingService } from '../../core/services/loading.service';

interface MenuItem {
  path: string;
  label: string;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
})
export class AppShellComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly loading = inject(LoadingService);

  readonly menu: MenuItem[] = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/clients', label: 'Clientes' },
    { path: '/products', label: 'Produtos' },
    { path: '/sales', label: 'Vendas' },
  ];

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/auth/login']);
  }
}
